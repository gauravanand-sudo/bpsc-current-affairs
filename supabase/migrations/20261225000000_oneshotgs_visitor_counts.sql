-- Anonymous aggregate visitor counters. No personal information or quiz data.
-- Idempotent; does not touch legacy tables. Production and preview are isolated.
begin;
create table if not exists public.oneshotgs_visit_sessions (
  scope text not null check (scope in ('production','preview')),
  visit_id uuid not null,
  last_seen timestamptz not null default now(),
  primary key(scope,visit_id)
);
create index if not exists oneshotgs_visit_sessions_activity_idx
  on public.oneshotgs_visit_sessions(scope,last_seen);
create table if not exists public.oneshotgs_visit_totals (
  scope text primary key check(scope in ('production','preview')),
  total_count bigint not null default 0 check(total_count>=0)
);
alter table public.oneshotgs_visit_sessions enable row level security;
alter table public.oneshotgs_visit_totals enable row level security;
revoke all on public.oneshotgs_visit_sessions, public.oneshotgs_visit_totals from public, anon, authenticated;
insert into public.oneshotgs_visit_totals(scope) values ('production'),('preview') on conflict do nothing;

create or replace function public.oneshotgs_record_visit(p_scope text,p_visit_id uuid)
returns table(online_count bigint,total_count bigint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.now();
begin
  if p_scope is null or p_scope not in ('production','preview') or p_visit_id is null then
    raise exception 'Invalid visit';
  end if;
  insert into public.oneshotgs_visit_sessions(scope,visit_id,last_seen)
    values(p_scope,p_visit_id,v_now) on conflict(scope,visit_id) do nothing;
  if found then
    update public.oneshotgs_visit_totals t set total_count=t.total_count+1 where t.scope=p_scope;
    -- Retain anonymous session records only briefly. Aggregate totals are kept.
    delete from public.oneshotgs_visit_sessions s
      where s.scope=p_scope and s.last_seen<v_now-interval '2 days';
  else
    update public.oneshotgs_visit_sessions s set last_seen=v_now
      where s.scope=p_scope and s.visit_id=p_visit_id and s.last_seen<v_now-interval '20 seconds';
  end if;
  return query select
    (select count(*) from public.oneshotgs_visit_sessions s where s.scope=p_scope and s.last_seen>=v_now-interval '2 minutes'),
    t.total_count from public.oneshotgs_visit_totals t where t.scope=p_scope;
end;
$$;
revoke all on function public.oneshotgs_record_visit(text,uuid) from public, authenticated;
grant execute on function public.oneshotgs_record_visit(text,uuid) to anon;
commit;
