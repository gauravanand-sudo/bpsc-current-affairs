-- Community quiz aggregates. No names, accounts, or individual score records.
-- The server-only secret hash is provisioned separately; never commit the secret.
begin;
create schema if not exists oneshotgs_quiz_private;
revoke all on schema oneshotgs_quiz_private from public, anon, authenticated;
grant usage on schema oneshotgs_quiz_private to anon;
create table if not exists oneshotgs_quiz_private.config (
 key text primary key check(key='server_secret_sha256'),
 value text not null check(length(value)=64)
);
create table if not exists oneshotgs_quiz_private.answer_seen (
 scope text not null check(scope in ('preview','production')),
 question_id text not null,
 seen_key text not null check(length(seen_key)=64),
 primary key(scope,question_id,seen_key)
);
create table if not exists oneshotgs_quiz_private.question_counts (
 scope text not null check(scope in ('preview','production')),
 question_id text not null,
 correct_count bigint not null default 0 check(correct_count>=0),
 wrong_count bigint not null default 0 check(wrong_count>=0),
 primary key(scope,question_id)
);
create table if not exists oneshotgs_quiz_private.test_best (
 scope text not null check(scope in ('preview','production')),
 test_key text not null check(length(test_key)=64),
 best_units integer not null,
 primary key(scope,test_key)
);
alter table oneshotgs_quiz_private.config enable row level security;
alter table oneshotgs_quiz_private.answer_seen enable row level security;
alter table oneshotgs_quiz_private.question_counts enable row level security;
alter table oneshotgs_quiz_private.test_best enable row level security;
revoke all on all tables in schema oneshotgs_quiz_private from public, anon, authenticated;

create or replace function oneshotgs_quiz_private.record_stats(p_scope text,p_secret text,p_responses jsonb,p_test_key text,p_score_units integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 v_row record;
 v_highest integer;
 v_counts jsonb;
begin
 if p_scope is null or p_scope not in ('production','preview') or p_secret is null or length(p_secret)>128 or not exists(
  select 1 from oneshotgs_quiz_private.config c where c.key='server_secret_sha256' and c.value=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8')),'hex')
 ) then raise exception 'Unauthorized'; end if;
 if p_responses is null or jsonb_typeof(p_responses)<>'array' or jsonb_array_length(p_responses)<1 or jsonb_array_length(p_responses)>2000 then raise exception 'Invalid responses'; end if;
 if (p_test_key is null)<>(p_score_units is null) or (p_test_key is not null and (p_test_key !~ '^[0-9a-f]{64}$' or abs(p_score_units::bigint)>12000)) then raise exception 'Invalid test'; end if;
 for v_row in select x.question_id,x.seen_key,x.correct from jsonb_to_recordset(p_responses) as x(question_id text,seen_key text,correct boolean) order by x.question_id loop
  if v_row.question_id is null or length(v_row.question_id)>120 or (v_row.correct is not null and (v_row.seen_key is null or v_row.seen_key !~ '^[0-9a-f]{64}$')) then raise exception 'Invalid response'; end if;
  if v_row.correct is not null then
   insert into oneshotgs_quiz_private.answer_seen(scope,question_id,seen_key) values(p_scope,v_row.question_id,v_row.seen_key) on conflict do nothing;
   if found then
    insert into oneshotgs_quiz_private.question_counts(scope,question_id,correct_count,wrong_count)
     values(p_scope,v_row.question_id,case when v_row.correct then 1 else 0 end,case when v_row.correct then 0 else 1 end)
     on conflict(scope,question_id) do update set
       correct_count=oneshotgs_quiz_private.question_counts.correct_count+excluded.correct_count,
       wrong_count=oneshotgs_quiz_private.question_counts.wrong_count+excluded.wrong_count;
   end if;
  end if;
 end loop;
 if p_test_key is not null then
  insert into oneshotgs_quiz_private.test_best(scope,test_key,best_units) values(p_scope,p_test_key,p_score_units)
   on conflict(scope,test_key) do update set best_units=greatest(oneshotgs_quiz_private.test_best.best_units,excluded.best_units)
   returning best_units into v_highest;
 end if;
 select coalesce(jsonb_object_agg(q.id,jsonb_build_object('correct',coalesce(c.correct_count,0),'wrong',coalesce(c.wrong_count,0))),'{}'::jsonb)
 into v_counts
 from (select distinct x.question_id as id from jsonb_to_recordset(p_responses) as x(question_id text)) q
 left join oneshotgs_quiz_private.question_counts c on c.scope=p_scope and c.question_id=q.id;
 return jsonb_build_object('counts',v_counts,'highestUnits',v_highest);
end;
$$;
revoke all on function oneshotgs_quiz_private.record_stats(text,text,jsonb,text,integer) from public, anon, authenticated;
grant execute on function oneshotgs_quiz_private.record_stats(text,text,jsonb,text,integer) to anon;
create or replace function public.oneshotgs_record_quiz_stats(p_scope text,p_secret text,p_responses jsonb,p_test_key text,p_score_units integer)
returns jsonb language sql security invoker set search_path='' as $$
 select oneshotgs_quiz_private.record_stats(p_scope,p_secret,p_responses,p_test_key,p_score_units);
$$;
revoke all on function public.oneshotgs_record_quiz_stats(text,text,jsonb,text,integer) from public, anon, authenticated;
grant execute on function public.oneshotgs_record_quiz_stats(text,text,jsonb,text,integer) to anon;
commit;
