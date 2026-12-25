-- Execute as admin. All test profile changes roll back; no account creation.
begin;
select set_config('oneshotgs.test_owner',(select id::text from auth.users order by id limit 1),true);
select set_config('oneshotgs.test_other',(select id::text from auth.users order by id offset 1 limit 1),true);
do $$ begin
 if not exists(select 1 from auth.users) or current_setting('oneshotgs.test_owner')=current_setting('oneshotgs.test_other') then raise exception 'Two distinct accounts required';end if;
 if has_table_privilege('anon','public.oneshotgs_account_profiles','SELECT') or has_table_privilege('anon','public.oneshotgs_account_profiles','INSERT') or has_table_privilege('anon','public.oneshotgs_account_profiles','UPDATE') or has_table_privilege('anon','public.oneshotgs_account_profiles','DELETE') then raise exception 'Anonymous privileges';end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('oneshotgs.test_owner'),true);
select set_config('request.jwt.claims','{"is_anonymous":false}',true);
do $$
declare me uuid:=current_setting('oneshotgs.test_owner')::uuid; other uuid:=current_setting('oneshotgs.test_other')::uuid; n integer;
begin
 insert into public.oneshotgs_account_profiles values('preview',me,'Test profile','bpsc','current-affairs','flexible',25,2027,'bilingual','foundation')
 on conflict(scope,user_id) do update set display_name=excluded.display_name,goal=excluded.goal;
 update public.oneshotgs_account_profiles set goal=50 where scope='preview' and user_id=me;
 if (select goal from public.oneshotgs_account_profiles where scope='preview' and user_id=me)<>50 then raise exception 'Profile save/read/update failed';end if;
 begin
  update public.oneshotgs_account_profiles set goal=11 where scope='preview' and user_id=me;
  raise exception 'Invalid goal allowed';
 exception when check_violation then null;end;
 begin
  insert into public.oneshotgs_account_profiles values('preview',other,'Forbidden','bpsc','current-affairs','flexible',25,2027,'english','foundation');
  raise exception 'Other user profile creation allowed';
 exception when insufficient_privilege then null;end;
 if exists(select 1 from public.oneshotgs_account_profiles where user_id=other) then raise exception 'Other user visible';end if;
 update public.oneshotgs_account_profiles set display_name='Forbidden' where user_id=other;get diagnostics n=row_count;
 if n<>0 then raise exception 'Other user edit allowed';end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('oneshotgs.test_other'),true);
do $$
declare me uuid:=current_setting('oneshotgs.test_other')::uuid; other uuid:=current_setting('oneshotgs.test_owner')::uuid; n integer;
begin
 insert into public.oneshotgs_account_profiles values('preview',me,'Second test','upsc','static-gs','morning',10,2028,'hindi','revision')
 on conflict(scope,user_id) do update set display_name=excluded.display_name;
 if exists(select 1 from public.oneshotgs_account_profiles where user_id=other) then raise exception 'Cross-account read';end if;
 delete from public.oneshotgs_account_profiles where user_id=other;get diagnostics n=row_count;if n<>0 then raise exception 'Cross-account deletion';end if;
 begin
  update public.oneshotgs_account_profiles set user_id=other,scope='production' where user_id=me and scope='preview';
  raise exception 'Cross-account reassignment allowed';
 exception when insufficient_privilege then null;end;
 delete from public.oneshotgs_account_profiles where user_id=me and scope='preview';get diagnostics n=row_count;if n<>1 then raise exception 'Own delete failed';end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('oneshotgs.test_owner'),true);
select set_config('request.jwt.claims','{"is_anonymous":true}',true);
do $$ begin
 if exists(select 1 from public.oneshotgs_account_profiles) then raise exception 'Anonymous account access';end if;
end $$;
rollback;
select 'PASS: private profile create, read, edit, validation, cross-account isolation, reassignment denial, deletion and anonymous denial' as result;
