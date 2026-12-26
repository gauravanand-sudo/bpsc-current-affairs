-- Keep legacy profile/room records and their original privacy. Require a
-- confirmed name for all new matching, without breaking an existing chat.
begin;
create function oneshotgs_partner_private.named_board(p_scope text,p_secret text,p_owner text,p_user uuid,p_action text,p_payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb; chosen_name text; own_id uuid; own_name text; peer_name text;
begin
 -- Existing secret and verified account binding are checked before any reads.
 perform oneshotgs_partner_private.bind_live_account(p_scope,p_secret,p_owner,p_user);
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('oneshotgs-partners:'||p_scope,0));
 if p_action in ('join','name') then
  chosen_name:=nullif(btrim(p_payload->>'displayName'),'');
  if jsonb_typeof(p_payload->'displayName') is distinct from 'string' or chosen_name is null or char_length(chosen_name)>60 or chosen_name ~ '[[:cntrl:]@<>0-9]' or chosen_name !~ '[[:alpha:]]' then
   return jsonb_build_object('error','Enter your real name or Google profile name.');
  end if;
 elsif p_action in ('request','accept') then
  select x.id,x.display_name into own_id,own_name from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.owner_key=p_owner;
  if own_name is null then return jsonb_build_object('error','Confirm your name before matching.');end if;
  if p_action='request' then
   select x.display_name into peer_name from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.id::text=p_payload->>'target';
  else
   select x.display_name into peer_name from oneshotgs_partner_private.pairs p join oneshotgs_partner_private.profiles x on x.scope=p.scope and x.id=p.requester where p.scope=p_scope and p.id::text=p_payload->>'pairId' and p.recipient=own_id and p.status='pending';
  end if;
  if peer_name is null then return jsonb_build_object('error','This aspirant has not confirmed their name yet.');end if;
 end if;
 result:=oneshotgs_partner_private.live_board(p_scope,p_secret,p_owner,p_user,p_action,p_payload);
 if jsonb_typeof(result->'candidates')='array' then
  result:=jsonb_set(result,'{candidates}',case when result->'me'->>'displayName' is null then '[]'::jsonb else (select coalesce(jsonb_agg(c.value order by c.ordinality),'[]'::jsonb) from jsonb_array_elements(result->'candidates') with ordinality c(value,ordinality) where c.value->>'displayName' is not null) end);
 end if;
 return result;
end;$$;
revoke all on function oneshotgs_partner_private.named_board(text,text,text,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function oneshotgs_partner_private.named_board(text,text,text,uuid,text,jsonb) to anon;
create function public.oneshotgs_study_partner_board_named(p_scope text,p_secret text,p_owner text,p_user uuid,p_action text,p_payload jsonb) returns jsonb
language sql security invoker set search_path='' as $$select oneshotgs_partner_private.named_board(p_scope,p_secret,p_owner,p_user,p_action,p_payload)$$;
revoke all on function public.oneshotgs_study_partner_board_named(text,text,text,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.oneshotgs_study_partner_board_named(text,text,text,uuid,text,jsonb) to anon;
commit;
