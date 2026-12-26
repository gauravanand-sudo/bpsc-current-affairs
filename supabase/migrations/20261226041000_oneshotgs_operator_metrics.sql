-- Add a weekly meaningful practice and Telegram-attributed browser metric.
create or replace function oneshotgs_learning_private.operator_action(p_scope text,p_secret text,p_user uuid,p_action text,p_id text,p_status text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare feedback jsonb; moderation jsonb; stats jsonb; engaged integer; telegram integer;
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
 select count(*) into engaged from (
 select owner_key from (
  select owner_key,day from oneshotgs_learning_private.events where scope=p_scope and day>=(now() at time zone 'Asia/Kolkata')::date-6 and event='question_submitted' group by owner_key,day having count(*)>=10
 ) active_days group by owner_key having count(*)>=2
 ) weekly;
 select count(distinct owner_key) into telegram from oneshotgs_learning_private.events where scope=p_scope and day>=(now() at time zone 'Asia/Kolkata')::date-6 and campaign='telegram';
 return jsonb_build_object('feedback',feedback,'moderation',moderation,'stats',stats,'engaged',engaged,'telegram',telegram);
end $$;
