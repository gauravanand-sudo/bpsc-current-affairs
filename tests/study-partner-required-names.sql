-- Roll-back only: all fixtures are preview accounts, never real students.
begin;
update oneshotgs_quiz_private.config set value=encode(sha256(convert_to('required-name-test-only','UTF8')),'hex') where key='server_secret_sha256';
do $$
declare
 s text:='required-name-test-only'; sc text:='preview-account';
 p jsonb:='{"adult":true,"exam":"bpsc","focus":"current-affairs","slot":"flexible","goal":25}';
 oa text:=encode(sha256(convert_to(gen_random_uuid()::text,'UTF8')),'hex'); ob text:=encode(sha256(convert_to(gen_random_uuid()::text,'UTF8')),'hex');
 ua uuid:=gen_random_uuid(); ub uuid:=gen_random_uuid(); a jsonb; b jsonb; aid text; bid text; pid text;
begin
 a:=public.oneshotgs_study_partner_board_named(sc,s,oa,ua,'join',p);if a->>'error' is null then raise exception 'Nameless join permitted';end if;
 a:=public.oneshotgs_study_partner_board_named(sc,s,oa,ua,'join',p||'{"displayName":"   "}');if a->>'error' is null then raise exception 'Blank name permitted';end if;
 a:=public.oneshotgs_study_partner_board_named(sc,s,oa,ua,'join',p||'{"displayName":"Ananya Singh"}');aid:=a->'me'->>'id';if aid is null then raise exception 'Valid name rejected';end if;
 b:=public.oneshotgs_study_partner_board_live(sc,s,ob,ub,'join',p);bid:=b->'me'->>'id';
 a:=public.oneshotgs_study_partner_board_named(sc,s,oa,ua,'list','{}');if exists(select 1 from jsonb_array_elements(a->'candidates') c where c->>'id'=bid) then raise exception 'Legacy unnamed listed';end if;
 a:=public.oneshotgs_study_partner_board_named(sc,s,oa,ua,'request',jsonb_build_object('target',bid));if a->>'error' is null then raise exception 'Request to unnamed allowed';end if;
 b:=public.oneshotgs_study_partner_board_named(sc,s,ob,ub,'request',jsonb_build_object('target',aid));if b->>'error' is null then raise exception 'Nameless outgoing request allowed';end if;
 b:=public.oneshotgs_study_partner_board_named(sc,s,ob,ub,'name','{"displayName":"कविता शर्मा"}');if b->'me'->>'id' is distinct from bid or b->'me'->>'displayName' is distinct from 'कविता शर्मा' then raise exception 'Existing profile or Hindi name not retained';end if;
 a:=public.oneshotgs_study_partner_board_named(sc,s,oa,ua,'list','{}');if not exists(select 1 from jsonb_array_elements(a->'candidates') c where c->>'id'=bid and c->>'displayName'='कविता शर्मा') then raise exception 'Named aspirant not listed';end if;
 a:=public.oneshotgs_study_partner_board_named(sc,s,oa,ua,'request',jsonb_build_object('target',bid));pid:=a->'pair'->>'id';
 b:=public.oneshotgs_study_partner_board_named(sc,s,ob,ub,'accept',jsonb_build_object('pairId',pid));if b->'pair'->>'status' is distinct from 'accepted' then raise exception 'Named pairing failed';end if;
 b:=public.oneshotgs_study_partner_board_named(sc,s,ob,ub,'name','{"displayName":null}');if b->>'error' is null then raise exception 'Empty rename allowed';end if;
 -- An existing relationship never gets deleted simply because name is missing.
 perform public.oneshotgs_study_partner_board_live(sc,s,ob,ub,'name','{"displayName":null}');
 a:=public.oneshotgs_study_partner_chat_live(sc,s,oa,ua,'list','{}');if a->'room'->>'id' is distinct from pid then raise exception 'Legacy chat was lost';end if;
 b:=public.oneshotgs_study_partner_board_named(sc,s,ob,ub,'name','{"displayName":"Kavita Sharma"}');if b->'pair'->>'id' is distinct from pid or b->'me'->>'id' is distinct from bid then raise exception 'Name confirmation changed relationship';end if;
 begin perform public.oneshotgs_study_partner_board_named(sc,'bad',oa,ua,'list','{}');raise exception 'Invalid secret accepted';exception when others then if sqlerrm<>'Unauthorized' then raise;end if;end;
end $$;
rollback;
select 'PASS: name required, Hindi names, unnamed profiles excluded, existing partnership retained, invalid secret rejected' as result;
