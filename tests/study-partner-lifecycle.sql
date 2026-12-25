-- Run from the Supabase SQL editor as an admin. All fixtures and the temporary
-- test secret are transactional; nothing is committed or exposed to users.
begin;
update oneshotgs_quiz_private.config
set value=encode(sha256(convert_to('oneshotgs-lifecycle-test-only','UTF8')),'hex')
where key='server_secret_sha256';
do $$
declare 
 s text:='oneshotgs-lifecycle-test-only'; sc text:='preview-account';
 p jsonb:='{"adult":true,"exam":"bpsc","focus":"current-affairs","slot":"morning","goal":25}';
 owners text[]:=array(select encode(sha256(convert_to(gen_random_uuid()::text,'UTF8')),'hex') from generate_series(1,10));
 ids text[]:=array[]::text[]; a jsonb; b jsonb; c jsonb; pid text; i integer;
begin
 -- Unregistered, invalid consent, invalid options, isolated cohort.
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'list','{}');
 if a->>'me' is not null then raise exception 'Unregistered has a profile';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'join',p||'{"adult":false}');
 if a->>'error' is null then raise exception 'Invalid consent allowed';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'join',p||'{"exam":"unknown"}');
 if a->>'error' is null then raise exception 'Invalid exam allowed';end if;
 for i in 1..10 loop
  a:=public.oneshotgs_study_partner_board(sc,s,owners[i],'join',case when i=10 then p||'{"exam":"upsc"}' when i=9 then p||'{"goal":100,"slot":"night","focus":"static-gs"}' else p end);
  ids:=array_append(ids,a->'me'->>'id');
  if ids[i] is null then raise exception 'Join failed';end if;
 end loop;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'list','{}');
 if a->'candidates' @> jsonb_build_array(jsonb_build_object('id',ids[1])) or a->'candidates' @> jsonb_build_array(jsonb_build_object('id',ids[10])) or not(a->'candidates' @> jsonb_build_array(jsonb_build_object('id',ids[2]))) or position('owner_key' in a::text)>0 then raise exception 'Candidate isolation error';end if;
 if (a->'candidates'->0->>'goal')::int<>25 then raise exception 'Ranking error';end if;
 update oneshotgs_partner_private.profiles set last_seen=now()-interval '15 days' where scope=sc and id=ids[9]::uuid;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'list','{}');
 if a->'candidates' @> jsonb_build_array(jsonb_build_object('id',ids[9])) then raise exception 'Inactive profile visible';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[9],'list','{}');
 if a->'me'->>'id' is distinct from ids[9] then raise exception 'Returning identity changed';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[1]));
 if a->>'error' is null then raise exception 'Self-request allowed';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[10]));
 if a->>'error' is null then raise exception 'Cross-exam request allowed';end if;
 -- Request, duplicate and unauthorized actions, busy match, cancel.
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[2]));pid:=a->'pair'->>'id';
 if a->'pair'->>'direction' is distinct from 'outgoing' or pid is null then raise exception 'Outgoing request missing';end if;
 b:=public.oneshotgs_study_partner_board(sc,s,owners[2],'list','{}');
 if b->'pair'->>'direction' is distinct from 'incoming' then raise exception 'Incoming request missing';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[3]));
 if a->>'error' is null then raise exception 'Second request allowed';end if;
 c:=public.oneshotgs_study_partner_board(sc,s,owners[3],'request',jsonb_build_object('target',ids[2]));
 if c->>'error' is null then raise exception 'Busy peer matched';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'accept',jsonb_build_object('pairId',pid));
 if a->>'error' is null then raise exception 'Self-acceptance allowed';end if;
 b:=public.oneshotgs_study_partner_board(sc,s,owners[2],'cancel',jsonb_build_object('pairId',pid));
 if b->>'error' is null then raise exception 'Recipient cancelled sender request';end if;
 c:=public.oneshotgs_study_partner_board(sc,s,owners[3],'accept',jsonb_build_object('pairId',pid));
 if c->>'error' is null then raise exception 'Third party accepted request';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'checkin',jsonb_build_object('pairId',pid,'status','done'));
 if a->>'error' is null then raise exception 'Pending check-in allowed';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'join',p||'{"goal":50}');
 if a->>'error' is null then raise exception 'Edited while pending';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'cancel',jsonb_build_object('pairId',pid));
 if a->>'pair' is not null then raise exception 'Cancel failed';end if;
 -- Decline, block rematching in both directions.
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[2]));pid:=a->'pair'->>'id';
 b:=public.oneshotgs_study_partner_board(sc,s,owners[2],'decline',jsonb_build_object('pairId',pid));
 if b->>'pair' is not null then raise exception 'Decline failed';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[2]));
 b:=public.oneshotgs_study_partner_board(sc,s,owners[2],'request',jsonb_build_object('target',ids[1]));
 if a->>'error' is null or b->>'error' is null then raise exception 'Declined peer rematched';end if;
 -- Accept, check-in both directions, yesterday's status suppressed, stable pair.
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[3]));pid:=a->'pair'->>'id';
 c:=public.oneshotgs_study_partner_board(sc,s,owners[3],'accept',jsonb_build_object('pairId',pid));
 if c->'pair'->>'status' is distinct from 'accepted' then raise exception 'Acceptance failed';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'checkin',jsonb_build_object('pairId',pid,'status','done'));
 c:=public.oneshotgs_study_partner_board(sc,s,owners[3],'checkin',jsonb_build_object('pairId',pid,'status','revision'));
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'list','{}');
 if a->'pair'->>'peerCheckin' is distinct from 'revision' or a->'pair'->>'myCheckin' is distinct from 'done' or a->'pair'->>'id' is distinct from pid then raise exception 'Check-in or continuity error';end if;
 update oneshotgs_partner_private.profiles set checkin_day=(now() at time zone 'Asia/Kolkata')::date-1 where scope=sc and id=ids[3]::uuid;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'list','{}');
 if a->'pair'->>'peerCheckin' is not null then raise exception 'Old check-in visible';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'end',jsonb_build_object('pairId',pid));
 c:=public.oneshotgs_study_partner_board(sc,s,owners[3],'list','{}');
 if a->>'pair' is not null or c->>'pair' is not null or c->'candidates' @> jsonb_build_array(jsonb_build_object('id',ids[1])) then raise exception 'End/block failed';end if;
 -- Pending expiry and request limit; activity day reset.
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[4]));pid:=a->'pair'->>'id';
 update oneshotgs_partner_private.pairs set expires_at=now()-interval '1 minute' where scope=sc and id=pid::uuid;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'list','{}');
 if a->>'pair' is not null then raise exception 'Expired request not cleared';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[5]));pid:=a->'pair'->>'id';
 if pid is null then raise exception 'Fifth request did not work';end if;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'cancel',jsonb_build_object('pairId',pid));
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[6]));
 if a->>'error' is null or a->>'pair' is not null then raise exception 'Daily limit bypassed';end if;
 update oneshotgs_partner_private.profiles set request_day=(now() at time zone 'Asia/Kolkata')::date-1 where scope=sc and id=ids[1]::uuid;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[6]));pid:=a->'pair'->>'id';
 if pid is null then raise exception 'Daily request reset failed';end if;
 b:=public.oneshotgs_study_partner_board(sc,s,owners[6],'accept',jsonb_build_object('pairId',pid));
 update oneshotgs_partner_private.pairs set expires_at=now()-interval '1 minute' where scope=sc and id=pid::uuid;
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'list','{}');
 if a->>'pair' is not null then raise exception 'Expired partnership not cleared';end if;
 -- Account reactivation, departure cascade, private and cross-scope grants.
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'request',jsonb_build_object('target',ids[7]));pid:=a->'pair'->>'id';
 b:=public.oneshotgs_study_partner_board(sc,s,owners[7],'accept',jsonb_build_object('pairId',pid));
 a:=public.oneshotgs_study_partner_board(sc,s,owners[1],'leave','{}');
 b:=public.oneshotgs_study_partner_board(sc,s,owners[7],'list','{}');
 if a->>'me' is not null or b->>'pair' is not null then raise exception 'Leave cascade failed';end if;
 a:=public.oneshotgs_study_partner_board('production-account',s,owners[7],'list','{}');
 b:=public.oneshotgs_study_partner_board('preview',s,owners[7],'list','{}');
 if a->>'me' is not null or b->>'me' is not null then raise exception 'Cross-cohort access';end if;
 if has_table_privilege('anon','oneshotgs_partner_private.profiles','SELECT') or has_table_privilege('authenticated','oneshotgs_partner_private.profiles','SELECT') then raise exception 'Raw profile access';end if;
 begin
  perform public.oneshotgs_study_partner_board(sc,'incorrect',owners[7],'list','{}');raise exception 'Invalid secret accepted';
 exception when others then if sqlerrm<>'Unauthorized' then raise;end if;end;
end $$;
rollback;
select 'PASS: join, validation, ranking, inactivity, request, cancel, decline, accept, authorization, check-in, expiry, limit, end, leave, scope isolation and grants' as result;
