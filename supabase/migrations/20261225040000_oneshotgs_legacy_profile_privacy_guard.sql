begin;
-- Preserve all existing grants and policies. Only new accounts are restricted
-- from reading other people's retired named profiles; previous users retain
-- precisely the legacy permissions they had before this release.
create table oneshotgs_partner_private.legacy_account_access (
 user_id uuid primary key
);
alter table oneshotgs_partner_private.legacy_account_access enable row level security;
revoke all on table oneshotgs_partner_private.legacy_account_access from public,anon,authenticated;
insert into oneshotgs_partner_private.legacy_account_access(user_id) select id from auth.users;
create function oneshotgs_partner_private.is_legacy_account()
returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from oneshotgs_partner_private.legacy_account_access x where x.user_id=auth.uid());
$$;
revoke all on function oneshotgs_partner_private.is_legacy_account() from public,anon,authenticated;
grant usage on schema oneshotgs_partner_private to authenticated;
grant execute on function oneshotgs_partner_private.is_legacy_account() to authenticated;
create policy oneshotgs_legacy_partner_read_guard on public.study_partner_profiles as restrictive for select to authenticated using(auth.uid()=user_id or oneshotgs_partner_private.is_legacy_account());
create policy oneshotgs_legacy_ss_read_guard on public.ss_profiles as restrictive for select to authenticated using(auth.uid()=id or oneshotgs_partner_private.is_legacy_account());
commit;
