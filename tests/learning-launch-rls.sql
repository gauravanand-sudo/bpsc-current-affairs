-- Rollback-only tests: use existing account UUIDs, never access actual study records or names.
begin;
select set_config('oneshotgs.test_owner',(select id::text from auth.users order by id limit 1),true);
select set_config('oneshotgs.test_other',(select id::text from auth.users order by id offset 1 limit 1),true);
do $$ begin
 if current_setting('oneshotgs.test_owner')=current_setting('oneshotgs.test_other') then raise exception 'Two accounts required'; end if;
 if has_table_privilege('anon','public.oneshotgs_learning_devices','select') or has_table_privilege('authenticated','oneshotgs_learning_private.feedback','select') or has_table_privilege('anon','oneshotgs_learning_private.events','select') then raise exception 'Unexpected grants';end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('oneshotgs.test_owner'),true);
select set_config('request.jwt.claims','{"is_anonymous":false}',true);
do $$ declare me uuid:=current_setting('oneshotgs.test_owner')::uuid;other uuid:=current_setting('oneshotgs.test_other')::uuid;dev uuid:='00000000-0000-4000-8000-000000000002';begin
 insert into public.oneshotgs_learning_devices(scope,user_id,device_id,snapshot) values('preview',me,dev,'{"results":{},"bookmarks":[]}') on conflict do nothing;
 update public.oneshotgs_learning_devices set snapshot='{"results":{},"bookmarks":["test"]}' where scope='preview' and user_id=me and device_id=dev;
 if not exists(select 1 from public.oneshotgs_learning_devices where scope='preview' and user_id=me and device_id=dev and snapshot->'bookmarks'='["test"]') then raise exception 'Owner write/read failed';end if;
 begin insert into public.oneshotgs_learning_devices(scope,user_id,device_id,snapshot) values('preview',other,dev,'{}');raise exception 'Cross-owner insert';exception when insufficient_privilege then null;end;
 begin update public.oneshotgs_learning_devices set user_id=other where scope='preview' and user_id=me and device_id=dev;raise exception 'Owner reassignment';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub',current_setting('oneshotgs.test_other'),true);
do $$ begin if exists(select 1 from public.oneshotgs_learning_devices where user_id=current_setting('oneshotgs.test_owner')::uuid) then raise exception 'Cross-owner read';end if;
 delete from public.oneshotgs_learning_devices where user_id=current_setting('oneshotgs.test_owner')::uuid;if found then raise exception 'Cross-owner delete';end if;end $$;
select set_config('request.jwt.claim.sub',current_setting('oneshotgs.test_owner'),true);
select set_config('request.jwt.claims','{"is_anonymous":true}',true);
do $$ begin if exists(select 1 from public.oneshotgs_learning_devices) then raise exception 'Anonymous identity read';end if;end $$;
reset role;
-- Temporarily substitute a test-only server hash inside this transaction. No credentials are read.
update oneshotgs_quiz_private.config set value=encode(sha256(convert_to('rollback-learning-fixture','UTF8')),'hex') where key='server_secret_sha256';
do $$ declare owner text:=repeat('f',64);begin
 begin perform public.oneshotgs_submit_feedback('preview','wrong',owner,'POL-CIT-001','wrong_answer','fixture');raise exception 'Missing auth rejection';exception when others then if sqlerrm='Missing auth rejection' then raise;end if;end;
 perform public.oneshotgs_submit_feedback('preview','rollback-learning-fixture',owner,'POL-CIT-001','wrong_answer','fixture');
 if not exists(select 1 from oneshotgs_learning_private.feedback where owner_key=owner and detail='fixture' and scope='preview') then raise exception 'Feedback missing';end if;
 perform public.oneshotgs_record_learning_event('preview','rollback-learning-fixture',owner,'quiz_start','learning:bpsc:daily:2026-12-26','fixture','telegram');
 perform public.oneshotgs_record_learning_event('preview','rollback-learning-fixture',owner,'quiz_start','learning:bpsc:daily:2026-12-26','fixture','telegram');
 if (select count(*) from oneshotgs_learning_private.events where owner_key=owner and nonce='fixture')<>1 then raise exception 'Event dedupe failed';end if;
 begin perform public.oneshotgs_operator_action('preview','rollback-learning-fixture','00000000-0000-4000-8000-000000000009','list','','');raise exception 'Missing admin rejection';exception when others then if sqlerrm='Missing admin rejection' then raise;end if;end;
end $$;
rollback;
select 'PASS: own-device CRUD, cross-account isolation, anonymous denial, secret checks, feedback and event dedupe, unauthorized admin denied' as result;
