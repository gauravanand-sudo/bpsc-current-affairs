-- Rollback-only fixtures, never involving real students or production scope.
begin;
update oneshotgs_quiz_private.config set value=encode(sha256(convert_to('partner-live-test-only','UTF8')),'hex') where key='server_secret_sha256';
do $$
declare
 sc text:='preview-account'; s text:='partner-live-test-only';
 oa text:=encode(sha256(convert_to(gen_random_uuid()::text,'UTF8')),'hex'); ob text:=encode(sha256(convert_to(gen_random_uuid()::text,'UTF8')),'hex');
 ua uuid:=gen_random_uuid(); ub uuid:=gen_random_uuid();
 plan jsonb:='{"adult":true,"exam":"bpsc","focus":"current-affairs","slot":"flexible","goal":25}'; a jsonb; b jsonb; aid text; bid text; pid text; messages_before int; 
begin
 perform set_config('oneshotgs.test_uid',ua::text,true);perform set_config('oneshotgs.test_other_uid',ub::text,true);
 a:=public.oneshotgs_study_partner_board_live(sc,s,oa,ua,'join',plan||'{"displayName":"Test Aspirant"}'::jsonb);aid:=a->'me'->>'id';
 b:=public.oneshotgs_study_partner_board_live(sc,s,ob,ub,'join',plan);bid:=b->'me'->>'id';
 if a->'me'->>'displayName' is distinct from 'Test Aspirant' or b->'me'->>'displayName' is not null or not exists(select 1 from jsonb_array_elements(b->'candidates') c where c->>'id'=aid and c->>'displayName'='Test Aspirant') then raise exception 'Name consent/visibility failed';end if;
 if a::text like '%auth_user_id%' or a::text like '%owner_key%' then raise exception 'Private identifiers leaked';end if;
 a:=public.oneshotgs_study_partner_board_live(sc,s,oa,ua,'name','{"displayName":"bad@example.com"}');if a->>'error' is null then raise exception 'Email accepted as name';end if;
 a:=public.oneshotgs_study_partner_board_live(sc,s,oa,ua,'request',jsonb_build_object('target',bid));pid:=a->'pair'->>'id';
 if pid is null or not exists(select 1 from public.oneshotgs_partner_live_signals where scope='preview' and user_id=ub and board_revision=1) then raise exception 'Missing request signal';end if;
 b:=public.oneshotgs_study_partner_board_live(sc,s,ob,ub,'accept',jsonb_build_object('pairId',pid));
 if b->'pair'->>'status' is distinct from 'accepted' or (select board_revision from public.oneshotgs_partner_live_signals where scope='preview' and user_id=ua)<>2 then raise exception 'Missing acceptance signal';end if;
 select chat_revision into messages_before from public.oneshotgs_partner_live_signals where scope='preview' and user_id=ub;
 a:=public.oneshotgs_study_partner_chat_live(sc,s,oa,ua,'send',jsonb_build_object('roomId',pid,'body','Test private chat','clientId',gen_random_uuid()));
 if a->'messages'->0->>'body' is distinct from 'Test private chat' or (select chat_revision from public.oneshotgs_partner_live_signals where scope='preview' and user_id=ub)<>messages_before+1 then raise exception 'Missing message signal';end if;
 if (select count(*) from information_schema.columns where table_schema='public' and table_name='oneshotgs_partner_live_signals')<>4 then raise exception 'Signal schema unexpectedly changed';end if;
 b:=public.oneshotgs_study_partner_chat_live(sc,s,ob,ub,'list','{}');if b->'room'->'peer'->>'displayName' is distinct from 'Test Aspirant' then raise exception 'Name absent from chat';end if;
 a:=public.oneshotgs_study_partner_board_live(sc,s,oa,ua,'name','{"displayName":null}');
 b:=public.oneshotgs_study_partner_chat_live(sc,s,ob,ub,'list','{}');if b->'room'->'peer'->>'displayName' is not null then raise exception 'Name opt-out failed';end if;
 a:=public.oneshotgs_study_partner_board_live(sc,s,oa,ua,'end',jsonb_build_object('pairId',pid));
 b:=public.oneshotgs_study_partner_chat_live(sc,s,ob,ub,'list','{}');if b->>'room' is not null then raise exception 'Ended chat accessible';end if;
 begin perform public.oneshotgs_study_partner_board_live(sc,'bad',oa,ua,'list','{}');raise exception 'Invalid secret accepted';exception when others then if sqlerrm<>'Unauthorized' then raise;end if;end;
 begin perform public.oneshotgs_study_partner_board_live(sc,s,oa,ub,'list','{}');raise exception 'Identity binding reassigned';exception when others then if sqlerrm<>'Unauthorized' then raise;end if;end;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('oneshotgs.test_uid'),true),set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('oneshotgs.test_uid'),'role','authenticated')::text,true);
do $$begin
 if not exists(select 1 from public.oneshotgs_partner_live_signals where user_id=current_setting('oneshotgs.test_uid')::uuid) then raise exception 'Own signal denied';end if;
 if exists(select 1 from public.oneshotgs_partner_live_signals where user_id=current_setting('oneshotgs.test_other_uid')::uuid) then raise exception 'Other account signal leaked';end if;
 begin insert into public.oneshotgs_partner_live_signals(scope,user_id,board_revision) values ('production',current_setting('oneshotgs.test_uid')::uuid,99);raise exception 'Client event spoofed';exception when insufficient_privilege then null;end;
end $$;
reset role;
rollback;
select 'PASS: opt-in names, rename/hide, pair updates, content-free private chat notifications, own-channel RLS, no client spoofing, and identity binding' as result;
