-- Additive: new table only. Account plan is independent of optional matching.
begin;
create table public.oneshotgs_account_profiles (
 scope text not null check (scope in ('preview','production')),
 user_id uuid not null references auth.users(id) on delete cascade,
 display_name text not null check (char_length(display_name)<=60 and display_name !~ '[[:cntrl:]]' and display_name=btrim(display_name)),
 exam text not null check (exam in ('bpsc','upsc','state-pcs','aedo','bssc-cgl')),
 focus text not null check (focus in ('current-affairs','static-gs','bihar','mock-tests','mixed')),
 slot text not null check (slot in ('morning','afternoon','evening','night','flexible')),
 goal integer not null check (goal in (10,25,50,100)),
 target_year integer not null check (target_year between 2027 and 2035),
 language text not null check (language in ('english','hindi','bilingual')),
 stage text not null check (stage in ('foundation','revision','test')),
 primary key(scope,user_id)
);
create index oneshotgs_account_profiles_user_idx on public.oneshotgs_account_profiles(user_id);
alter table public.oneshotgs_account_profiles enable row level security;
revoke all on public.oneshotgs_account_profiles from public,anon,authenticated;
grant select,insert,update,delete on public.oneshotgs_account_profiles to authenticated;
create policy "Account owner reads profile" on public.oneshotgs_account_profiles for select to authenticated
 using((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy "Account owner creates profile" on public.oneshotgs_account_profiles for insert to authenticated
 with check((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy "Account owner edits profile" on public.oneshotgs_account_profiles for update to authenticated
 using((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false')
 with check((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy "Account owner deletes profile" on public.oneshotgs_account_profiles for delete to authenticated
 using((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
commit;
