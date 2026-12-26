-- Names are opt-in, never backfilled from private account information.
-- Realtime broadcasts carry only an invalidation signal; actual board/chat data
-- remains behind the verified-account API and existing room authorization.
begin;
alter table oneshotgs_partner_private.profiles add column display_name text check (display_name is null or (char_length(display_name) between 1 and 60 and display_name !~ '[[:cntrl:]@<>0-9]' and btrim(display_name)=display_name));
alter table oneshotgs_partner_private.profiles add column auth_user_id uuid;
create unique index partner_auth_user_id_idx on oneshotgs_partner_private.profiles(scope,auth_user_id) where auth_user_id is not null;
create or replace function oneshotgs_partner_private.public_card(p oneshotgs_partner_private.profiles)
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('id',(p).id,'alias','Aspirant '||upper(substr(replace((p).id::text,'-',''),1,6)),'displayName',(p).display_name,'exam',(p).exam,'focus',(p).focus,'slot',(p).slot,'goal',(p).goal);
$$;
-- No browser may publish partner events. Only read own authenticated topic.
create policy oneshotgs_receive_own_partner_signal on realtime.messages for select to authenticated using (
 extension='broadcast' and topic=(select realtime.topic()) and (select auth.uid()) is not null
 and topic in ('oneshotgs:partner:production:'||(select auth.uid())::text||':board','oneshotgs:partner:preview:'||(select auth.uid())::text||':board','oneshotgs:partner:production:'||(select auth.uid())::text||':chat','oneshotgs:partner:preview:'||(select auth.uid())::text||':chat')
);
create function oneshotgs_partner_private.signal(p_scope text,p_ids uuid[],p_event text) returns void
language plpgsql security definer set search_path='' as $$
declare account_id uuid; env text;
begin
 if p_scope not in ('preview-account','production-account') or p_event not in ('board','chat') then return;end if;
 env:=split_part(p_scope,'-',1);
 for account_id in select distinct x.auth_user_id from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.id=any(p_ids) and x.auth_user_id is not null loop
  -- Keep messaging functional if Realtime is temporarily unavailable.
  begin
   if p_event='board' then perform realtime.send('{}'::jsonb,p_event,'oneshotgs:partner:'||env||':'||account_id::text||':board',true);end if;
   perform realtime.send('{}'::jsonb,p_event,'oneshotgs:partner:'||env||':'||account_id::text||':chat',true);
  exception when others then raise warning 'Partner realtime signal unavailable';end;
 end loop;
end;$$;
revoke all on function oneshotgs_partner_private.signal(text,uuid[],text) from public,anon,authenticated;
create function oneshotgs_partner_private.pair_signal() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='DELETE' then perform oneshotgs_partner_private.signal(old.scope,array[old.requester,old.recipient],'board');return old;end if;
 if tg_op='INSERT' or new.status is distinct from old.status then perform oneshotgs_partner_private.signal(new.scope,array[new.requester,new.recipient],'board');end if;
 return new;
end;$$;
create trigger partner_pair_signal after insert or update of status or delete on oneshotgs_partner_private.pairs for each row execute function oneshotgs_partner_private.pair_signal();
create function oneshotgs_partner_private.message_signal() returns trigger language plpgsql security definer set search_path='' as $$
declare p oneshotgs_partner_private.pairs%rowtype;
begin
 select * into p from oneshotgs_partner_private.pairs where scope=new.scope and id=new.pair_id;
 if p.id is not null then
  -- Chat activity replaces the old daily check-in as the expiry heartbeat.
  update oneshotgs_partner_private.pairs set expires_at=greatest(expires_at,now()+interval '14 days') where scope=new.scope and id=new.pair_id and status='accepted';
  perform oneshotgs_partner_private.signal(p.scope,array[p.requester,p.recipient],'chat');
 end if;
 return new;
end;$$;
create trigger partner_message_signal after insert on oneshotgs_partner_private.chat_messages for each row execute function oneshotgs_partner_private.message_signal();
create function oneshotgs_partner_private.name_signal() returns trigger language plpgsql security definer set search_path='' as $$
declare p oneshotgs_partner_private.pairs%rowtype;
begin
 if new.display_name is distinct from old.display_name then
  select * into p from oneshotgs_partner_private.pairs where scope=new.scope and (requester=new.id or recipient=new.id) limit 1;
  if p.id is not null then perform oneshotgs_partner_private.signal(p.scope,array[p.requester,p.recipient],'board');end if;
 end if;
 return new;
end;$$;
create trigger partner_name_signal after update of display_name on oneshotgs_partner_private.profiles for each row execute function oneshotgs_partner_private.name_signal();
revoke all on function oneshotgs_partner_private.pair_signal(),oneshotgs_partner_private.message_signal(),oneshotgs_partner_private.name_signal() from public,anon,authenticated;
-- A trusted server passes the authenticated account UUID with the same existing
-- secret-protected HMAC owner. No raw account UUID is returned in public cards.
create function oneshotgs_partner_private.bind_live_account(p_scope text,p_secret text,p_owner text,p_user uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_scope is null or p_scope not in ('preview-account','production-account') or p_user is null or p_secret is null or length(p_secret)>128 or p_owner is null or p_owner !~ '^[0-9a-f]{64}$' or not exists(select 1 from oneshotgs_quiz_private.config c where c.key='server_secret_sha256' and c.value=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8')),'hex')) then raise exception 'Unauthorized';end if;
 if exists(select 1 from oneshotgs_partner_private.profiles where scope=p_scope and owner_key=p_owner and auth_user_id is null) then
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('oneshotgs-partners:'||p_scope,0));
  update oneshotgs_partner_private.profiles set auth_user_id=p_user where scope=p_scope and owner_key=p_owner and auth_user_id is null;
 end if;
 if exists(select 1 from oneshotgs_partner_private.profiles where scope=p_scope and owner_key=p_owner and auth_user_id is distinct from p_user) then raise exception 'Unauthorized';end if;
end;$$;
revoke all on function oneshotgs_partner_private.bind_live_account(text,text,text,uuid) from public,anon,authenticated;
create function oneshotgs_partner_private.live_board(p_scope text,p_secret text,p_owner text,p_user uuid,p_action text,p_payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb; chosen_name text;
begin
 perform oneshotgs_partner_private.bind_live_account(p_scope,p_secret,p_owner,p_user);
 if p_action not in ('list','join','leave','request','accept','decline','cancel','end','name') then raise exception 'Invalid request';end if;
 if p_action in ('name','join') and p_payload ? 'displayName' then
  if jsonb_typeof(p_payload->'displayName') not in ('null','string') then return jsonb_build_object('error','Enter a valid name.');end if;
  chosen_name:=nullif(btrim(p_payload->>'displayName'),'');
  if chosen_name is not null and (char_length(chosen_name)>60 or chosen_name ~ '[[:cntrl:]@<>0-9]') then return jsonb_build_object('error','Enter a valid name, not contact information.');end if;
 end if;
 result:=oneshotgs_partner_private.board(p_scope,p_secret,p_owner,case when p_action='name' then 'list' else p_action end,p_payload);
 if p_action='join' then perform oneshotgs_partner_private.bind_live_account(p_scope,p_secret,p_owner,p_user);end if;
 if p_action in ('join','name') and p_payload ? 'displayName' and result->>'error' is null and result->>'me' is not null then
  update oneshotgs_partner_private.profiles set display_name=chosen_name where scope=p_scope and owner_key=p_owner and display_name is distinct from chosen_name;
  result:=oneshotgs_partner_private.board(p_scope,p_secret,p_owner,'list','{}'::jsonb);
 end if;
 return result;
end;$$;
create function oneshotgs_partner_private.live_chat(p_scope text,p_secret text,p_owner text,p_user uuid,p_action text,p_payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform oneshotgs_partner_private.bind_live_account(p_scope,p_secret,p_owner,p_user);
 return oneshotgs_partner_private.chat(p_scope,p_secret,p_owner,p_action,p_payload);
end;$$;
revoke all on function oneshotgs_partner_private.live_board(text,text,text,uuid,text,jsonb),oneshotgs_partner_private.live_chat(text,text,text,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function oneshotgs_partner_private.live_board(text,text,text,uuid,text,jsonb),oneshotgs_partner_private.live_chat(text,text,text,uuid,text,jsonb) to anon;
create function public.oneshotgs_study_partner_board_live(p_scope text,p_secret text,p_owner text,p_user uuid,p_action text,p_payload jsonb) returns jsonb
language sql security invoker set search_path='' as $$select oneshotgs_partner_private.live_board(p_scope,p_secret,p_owner,p_user,p_action,p_payload)$$;
create function public.oneshotgs_study_partner_chat_live(p_scope text,p_secret text,p_owner text,p_user uuid,p_action text,p_payload jsonb) returns jsonb
language sql security invoker set search_path='' as $$select oneshotgs_partner_private.live_chat(p_scope,p_secret,p_owner,p_user,p_action,p_payload)$$;
revoke all on function public.oneshotgs_study_partner_board_live(text,text,text,uuid,text,jsonb),public.oneshotgs_study_partner_chat_live(text,text,text,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.oneshotgs_study_partner_board_live(text,text,text,uuid,text,jsonb),public.oneshotgs_study_partner_chat_live(text,text,text,uuid,text,jsonb) to anon;
commit;
