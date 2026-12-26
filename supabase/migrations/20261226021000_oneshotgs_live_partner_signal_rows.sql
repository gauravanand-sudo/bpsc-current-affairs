-- Hosted Realtime broadcast's date partitions are not current on this project.
-- Publish only isolated, content-free revision counters via Postgres Changes.
begin;
create table public.oneshotgs_partner_live_signals (
 scope text not null check(scope in ('preview','production')),
 user_id uuid not null,
 board_revision bigint not null default 0,
 chat_revision bigint not null default 0,
 primary key(scope,user_id)
);
alter table public.oneshotgs_partner_live_signals enable row level security;
revoke all on public.oneshotgs_partner_live_signals from public,anon,authenticated;
grant select on public.oneshotgs_partner_live_signals to authenticated;
create policy oneshotgs_own_partner_signal on public.oneshotgs_partner_live_signals for select to authenticated using (user_id=(select auth.uid()));
alter publication supabase_realtime add table public.oneshotgs_partner_live_signals;
create or replace function oneshotgs_partner_private.signal(p_scope text,p_ids uuid[],p_event text) returns void
language plpgsql security definer set search_path='' as $$
declare account_id uuid; env text;
begin
 if p_scope not in ('preview-account','production-account') or p_event not in ('board','chat') then return;end if;
 env:=split_part(p_scope,'-',1);
 for account_id in select distinct x.auth_user_id from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.id=any(p_ids) and x.auth_user_id is not null order by x.auth_user_id loop
  insert into public.oneshotgs_partner_live_signals as l(scope,user_id,board_revision,chat_revision)
   values(env,account_id,case when p_event='board' then 1 else 0 end,case when p_event='chat' then 1 else 0 end)
   on conflict(scope,user_id) do update set board_revision=l.board_revision+excluded.board_revision,chat_revision=l.chat_revision+excluded.chat_revision;
 end loop;
end;$$;
drop policy oneshotgs_receive_own_partner_signal on realtime.messages;
commit;
