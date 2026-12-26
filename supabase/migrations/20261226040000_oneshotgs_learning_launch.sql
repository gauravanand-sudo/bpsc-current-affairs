-- Additive migration; no existing user, quiz, partner, or chat records are altered.
create table public.oneshotgs_learning_devices (
 scope text not null check(scope in ('production','preview')),
 user_id uuid not null references auth.users(id) on delete cascade,
 device_id uuid not null,
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=1500000),
 updated_at timestamptz not null default now(),
 primary key(scope,user_id,device_id)
);
alter table public.oneshotgs_learning_devices enable row level security;
revoke all on public.oneshotgs_learning_devices from public,anon,authenticated;
grant select,insert,update,delete on public.oneshotgs_learning_devices to authenticated;
create policy learning_device_select on public.oneshotgs_learning_devices for select to authenticated using ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy learning_device_insert on public.oneshotgs_learning_devices for insert to authenticated with check ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy learning_device_update on public.oneshotgs_learning_devices for update to authenticated using ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false') with check ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy learning_device_delete on public.oneshotgs_learning_devices for delete to authenticated using ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');

create schema oneshotgs_learning_private;
revoke all on schema oneshotgs_learning_private from public,anon,authenticated;
create table oneshotgs_learning_private.feedback(
 id bigint generated always as identity primary key,
 scope text not null check(scope in ('preview','production')),
 owner_key text not null check(owner_key ~ '^[0-9a-f]{64}$'),
 question_id text check(length(question_id)<=120),
 reason text not null check(reason in ('wrong_answer','unclear','outdated','other','general','technical','account')),
 detail text not null check(length(detail)<=800),
 created_at timestamptz not null default now(),
 status text not null default 'open' check(status in ('open','resolved','dismissed')),
 resolved_at timestamptz
);
create index learning_feedback_inbox on oneshotgs_learning_private.feedback(scope,status,created_at desc);
create index learning_feedback_owner on oneshotgs_learning_private.feedback(scope,owner_key,created_at desc);
alter table oneshotgs_learning_private.feedback enable row level security;
revoke all on oneshotgs_learning_private.feedback from public,anon,authenticated;

create table oneshotgs_learning_private.events(
 scope text not null check(scope in ('production','preview')),
 day date not null,
 owner_key text not null check(owner_key ~ '^[0-9a-f]{64}$'),
 event text not null check(event in ('desk_view','bank_view','quiz_start','question_submitted','quiz_completed','quiz_paused','resume_succeeded','mistakes_retried','share','report_question')),
 bank text not null check(length(bank)<=120),
 nonce text not null check(length(nonce)<=150),
 campaign text not null check(campaign in ('telegram','direct')),
 primary key(scope,day,owner_key,event,bank,nonce)
);
alter table oneshotgs_learning_private.events enable row level security;
revoke all on oneshotgs_learning_private.events from public,anon,authenticated;

create function oneshotgs_learning_private.authorized(p_scope text,p_secret text,p_owner text) returns boolean
language sql stable security invoker set search_path='' as $$
 select p_scope in ('production','preview') and length(p_secret)<=128 and p_owner ~ '^[0-9a-f]{64}$' and exists(
 select 1 from oneshotgs_quiz_private.config c where c.key='server_secret_sha256' and c.value=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8')),'hex'));
$$;
revoke all on function oneshotgs_learning_private.authorized(text,text,text) from public,anon,authenticated;

create function oneshotgs_learning_private.submit_feedback(p_scope text,p_secret text,p_owner text,p_question text,p_reason text,p_detail text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(oneshotgs_learning_private.authorized(p_scope,p_secret,p_owner),false) then raise exception 'Unauthorized'; end if;
 if p_reason is null or p_detail is null or length(p_detail)>800 or (p_question is null and (p_reason not in ('general','technical','account') or length(btrim(p_detail))=0)) or (p_question is not null and (p_reason not in ('wrong_answer','unclear','outdated','other') or length(p_question)>120)) then raise exception 'Invalid feedback'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_scope||p_owner,0));
 if (select count(*) from oneshotgs_learning_private.feedback where scope=p_scope and owner_key=p_owner and created_at>now()-interval '1 day')>=10 then raise exception 'Rate limit'; end if;
 insert into oneshotgs_learning_private.feedback(scope,owner_key,question_id,reason,detail) values(p_scope,p_owner,p_question,p_reason,btrim(p_detail));
 return true;
end $$;
revoke all on function oneshotgs_learning_private.submit_feedback(text,text,text,text,text,text) from public,anon,authenticated;
grant usage on schema oneshotgs_learning_private to anon,authenticated;
grant execute on function oneshotgs_learning_private.submit_feedback(text,text,text,text,text,text) to anon,authenticated;
create function public.oneshotgs_submit_feedback(p_scope text,p_secret text,p_owner text,p_question text,p_reason text,p_detail text) returns boolean
language sql security invoker set search_path='' as $$ select oneshotgs_learning_private.submit_feedback(p_scope,p_secret,p_owner,p_question,p_reason,p_detail) $$;
revoke all on function public.oneshotgs_submit_feedback(text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.oneshotgs_submit_feedback(text,text,text,text,text,text) to anon,authenticated;

create function oneshotgs_learning_private.record_event(p_scope text,p_secret text,p_owner text,p_event text,p_bank text,p_nonce text,p_campaign text) returns boolean
language plpgsql security definer set search_path='' as $$
declare today date=(now() at time zone 'Asia/Kolkata')::date;
begin
 if not coalesce(oneshotgs_learning_private.authorized(p_scope,p_secret,p_owner),false) then raise exception 'Unauthorized'; end if;
 if p_event not in ('desk_view','bank_view','quiz_start','question_submitted','quiz_completed','quiz_paused','resume_succeeded','mistakes_retried','share','report_question') or p_bank is null or length(p_bank)>120 or p_nonce is null or length(p_nonce)>150 or p_campaign not in ('telegram','direct') then raise exception 'Invalid event'; end if;
 if (select count(*) from oneshotgs_learning_private.events where scope=p_scope and day=today and owner_key=p_owner)>=1500 then return false; end if;
 insert into oneshotgs_learning_private.events(scope,day,owner_key,event,bank,nonce,campaign) values(p_scope,today,p_owner,p_event,p_bank,p_nonce,p_campaign) on conflict do nothing;
 return true;
end $$;
revoke all on function oneshotgs_learning_private.record_event(text,text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function oneshotgs_learning_private.record_event(text,text,text,text,text,text,text) to anon,authenticated;
create function public.oneshotgs_record_learning_event(p_scope text,p_secret text,p_owner text,p_event text,p_bank text,p_nonce text,p_campaign text) returns boolean
language sql security invoker set search_path='' as $$ select oneshotgs_learning_private.record_event(p_scope,p_secret,p_owner,p_event,p_bank,p_nonce,p_campaign) $$;
revoke all on function public.oneshotgs_record_learning_event(text,text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.oneshotgs_record_learning_event(text,text,text,text,text,text,text) to anon,authenticated;

-- Operator inbox: the server validates the account with Supabase Auth and also
-- verifies the current (not browser-editable) operator flag before using this RPC.
create table oneshotgs_learning_private.moderation_reviews (
 report_id uuid primary key references oneshotgs_partner_private.chat_reports(id) on delete cascade,
 outcome text not null check(outcome in ('resolved','dismissed')),
 resolved_at timestamptz not null default now()
);
alter table oneshotgs_learning_private.moderation_reviews enable row level security;
revoke all on oneshotgs_learning_private.moderation_reviews from public,anon,authenticated;
create function oneshotgs_learning_private.operator_action(p_scope text,p_secret text,p_user uuid,p_action text,p_id text,p_status text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare feedback jsonb; moderation jsonb; stats jsonb;
begin
 if not coalesce(oneshotgs_learning_private.authorized(p_scope,p_secret,repeat('0',64)),false) or not exists(select 1 from auth.users u where u.id=p_user and u.raw_app_meta_data->>'oneshotgs_admin'='true' and u.email_confirmed_at is not null) then raise exception 'Unauthorized';end if;
 if p_action='feedback' and p_status in ('resolved','dismissed') then
  update oneshotgs_learning_private.feedback set status=p_status,resolved_at=now() where scope=p_scope and id=p_id::bigint;
 elsif p_action='moderation' and p_status in ('resolved','dismissed') then
  insert into oneshotgs_learning_private.moderation_reviews(report_id,outcome)
   select id,p_status from oneshotgs_partner_private.chat_reports where id=p_id::uuid and scope=p_scope||'-account'
   on conflict(report_id) do update set outcome=excluded.outcome,resolved_at=now();
 elsif p_action<>'list' then raise exception 'Invalid action';end if;
 select coalesce(jsonb_agg(to_jsonb(f)),'[]'::jsonb) into feedback from (select id,question_id,reason,detail,created_at,status from oneshotgs_learning_private.feedback where scope=p_scope order by (status='open') desc,created_at desc limit 100) f;
 select coalesce(jsonb_agg(to_jsonb(m)),'[]'::jsonb) into moderation from (select r.id,r.reason,r.evidence,r.created_at,coalesce(v.outcome,'open') as status from oneshotgs_partner_private.chat_reports r left join oneshotgs_learning_private.moderation_reviews v on v.report_id=r.id where r.scope=p_scope||'-account' order by (v.outcome is null) desc,r.created_at desc limit 100) m;
 select coalesce(jsonb_agg(to_jsonb(s)),'[]'::jsonb) into stats from (select event,count(*) as events,count(distinct owner_key) as browsers from oneshotgs_learning_private.events where scope=p_scope and day>=(now() at time zone 'Asia/Kolkata')::date-6 group by event order by event) s;
 return jsonb_build_object('feedback',feedback,'moderation',moderation,'stats',stats);
end $$;
revoke all on function oneshotgs_learning_private.operator_action(text,text,uuid,text,text,text) from public,anon,authenticated;
grant execute on function oneshotgs_learning_private.operator_action(text,text,uuid,text,text,text) to anon,authenticated;
create function public.oneshotgs_operator_action(p_scope text,p_secret text,p_user uuid,p_action text,p_id text,p_status text) returns jsonb
language sql security invoker set search_path='' as $$ select oneshotgs_learning_private.operator_action(p_scope,p_secret,p_user,p_action,p_id,p_status) $$;
revoke all on function public.oneshotgs_operator_action(text,text,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.oneshotgs_operator_action(text,text,uuid,text,text,text) to anon,authenticated;
