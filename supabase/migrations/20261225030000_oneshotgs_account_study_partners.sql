-- Keep authenticated and legacy anonymous cohorts separate. No deletion of legacy records.
begin;
alter table oneshotgs_partner_private.profiles drop constraint profiles_scope_check;
alter table oneshotgs_partner_private.profiles add constraint profiles_scope_check check(scope in ('preview','production','preview-account','production-account'));
create or replace function oneshotgs_partner_private.board(p_scope text,p_secret text,p_owner text,p_action text,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me oneshotgs_partner_private.profiles%rowtype;
 peer oneshotgs_partner_private.profiles%rowtype;
 pair oneshotgs_partner_private.pairs%rowtype;
 target uuid;
 today date := (now() at time zone 'Asia/Kolkata')::date;
 cards jsonb := '[]'::jsonb;
 pair_json jsonb := null;
 err text := null;
 empty_board jsonb := jsonb_build_object('me',null,'pair',null,'candidates','[]'::jsonb);
begin
 if p_scope is null or p_scope not in ('preview','production','preview-account','production-account') or p_secret is null or length(p_secret)>128 or p_owner is null or p_owner !~ '^[0-9a-f]{64}$' or not exists(
  select 1 from oneshotgs_quiz_private.config c where c.key='server_secret_sha256' and c.value=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8')),'hex')
 ) then raise exception 'Unauthorized'; end if;
 if p_action is null or p_action not in ('list','join','leave','request','accept','decline','cancel','end','checkin') or p_payload is null or jsonb_typeof(p_payload)<>'object' then raise exception 'Invalid request'; end if;
 -- Serialise board mutations per environment to enforce one active relationship per profile.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('oneshotgs-partners:'||p_scope,0));
 delete from oneshotgs_partner_private.pairs x where x.scope=p_scope and x.expires_at<=now();
 if p_scope in ('preview','production') then
  delete from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.last_seen<now()-interval '14 days';
 end if;
 select * into me from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.owner_key=p_owner;
 if p_action='join' then
  if p_payload->>'adult' is distinct from 'true' or coalesce(p_payload->>'exam','') not in ('bpsc','upsc','state-pcs','aedo','bssc-cgl') or coalesce(p_payload->>'focus','') not in ('current-affairs','static-gs','bihar','mock-tests','mixed') or coalesce(p_payload->>'slot','') not in ('morning','afternoon','evening','night','flexible') or coalesce(p_payload->>'goal','') not in ('10','25','50','100') then return empty_board||jsonb_build_object('error','Choose valid study preferences and confirm you are 18 or older.'); end if;
  if me.id is not null and exists(select 1 from oneshotgs_partner_private.pairs x where x.scope=p_scope and (x.requester=me.id or x.recipient=me.id)) then return empty_board||jsonb_build_object('error','End or cancel the current connection before editing your preferences.'); end if;
  insert into oneshotgs_partner_private.profiles(scope,owner_key,exam,focus,slot,goal) values(p_scope,p_owner,p_payload->>'exam',p_payload->>'focus',p_payload->>'slot',(p_payload->>'goal')::int)
  on conflict(scope,owner_key) do update set exam=excluded.exam,focus=excluded.focus,slot=excluded.slot,goal=excluded.goal,last_seen=now() returning * into me;
 elsif me.id is null then return empty_board;
 elsif p_action='leave' then
  delete from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.id=me.id;return empty_board;
 end if;
 update oneshotgs_partner_private.profiles x set last_seen=now() where x.scope=p_scope and x.id=me.id returning * into me;
 select * into pair from oneshotgs_partner_private.pairs x where x.scope=p_scope and (x.requester=me.id or x.recipient=me.id) limit 1;
 if p_action='request' then
  if coalesce(p_payload->>'target','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then err:='Invalid partner.';
  else target:=(p_payload->>'target')::uuid;
   select * into peer from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.id=target and x.exam=me.exam and x.last_seen>=now()-interval '14 days';
   if pair.id is not null then err:='You already have a pending request or partner.';
   elsif peer.id is null or peer.id=me.id or exists(select 1 from oneshotgs_partner_private.pairs x where x.scope=p_scope and (x.requester=peer.id or x.recipient=peer.id)) or exists(select 1 from oneshotgs_partner_private.blocks x where x.scope=p_scope and x.first_id=least(me.id,peer.id) and x.second_id=greatest(me.id,peer.id)) then err:='This aspirant is no longer available. Refresh to see matches.';
   elsif me.request_day=today and me.requests_today>=5 then err:='Daily request limit reached. Try tomorrow.';
   else
    insert into oneshotgs_partner_private.pairs(scope,requester,recipient,status,expires_at) values(p_scope,me.id,peer.id,'pending',now()+interval '24 hours') returning * into pair;
    update oneshotgs_partner_private.profiles x set requests_today=case when request_day=today then requests_today+1 else 1 end,request_day=today where x.scope=p_scope and x.id=me.id;
   end if;
  end if;
 elsif p_action in ('accept','decline','cancel','end','checkin') then
  if pair.id is null or p_payload->>'pairId' is distinct from pair.id::text then err:='This connection is no longer active.';
  elsif p_action='accept' and pair.status='pending' and pair.recipient=me.id then
   update oneshotgs_partner_private.pairs x set status='accepted',expires_at=now()+interval '14 days' where x.scope=p_scope and x.id=pair.id returning * into pair;
   update oneshotgs_partner_private.profiles x set checkin=null,checkin_day=null where x.scope=p_scope and x.id in (pair.requester,pair.recipient);
   select * into me from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.owner_key=p_owner;
  elsif (p_action='decline' and pair.status='pending' and pair.recipient=me.id) or (p_action='cancel' and pair.status='pending' and pair.requester=me.id) or (p_action='end' and pair.status='accepted') then
   if p_action in ('decline','end') then insert into oneshotgs_partner_private.blocks(scope,first_id,second_id) values(p_scope,least(pair.requester,pair.recipient),greatest(pair.requester,pair.recipient)) on conflict do nothing; end if;
   delete from oneshotgs_partner_private.pairs x where x.scope=p_scope and x.id=pair.id;pair:=null;
  elsif p_action='checkin' and pair.status='accepted' and coalesce(p_payload->>'status','') in ('ready','studying','done','revision') then
   update oneshotgs_partner_private.profiles x set checkin=p_payload->>'status',checkin_day=today where x.scope=p_scope and x.id=me.id returning * into me;
   update oneshotgs_partner_private.pairs x set expires_at=now()+interval '14 days' where x.scope=p_scope and x.id=pair.id returning * into pair;
  else err:='This action is not available for your connection.';
  end if;
 end if;
 if pair.id is not null then
  select * into peer from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.id=case when pair.requester=me.id then pair.recipient else pair.requester end;
  pair_json:=jsonb_build_object('id',pair.id,'status',pair.status,'direction',case when pair.requester=me.id then 'outgoing' else 'incoming' end,'peer',oneshotgs_partner_private.public_card(peer), 'myCheckin',case when pair.status='accepted' and me.checkin_day=today then me.checkin end,'peerCheckin',case when pair.status='accepted' and peer.checkin_day=today then peer.checkin end);
 else
  select coalesce(jsonb_agg(t.card),'[]'::jsonb) into cards from (
   select oneshotgs_partner_private.public_card(x) card from oneshotgs_partner_private.profiles x
   where x.scope=p_scope and x.exam=me.exam and x.last_seen>=now()-interval '14 days' and x.id<>me.id and not exists(select 1 from oneshotgs_partner_private.pairs y where y.scope=p_scope and (y.requester=x.id or y.recipient=x.id)) and not exists(select 1 from oneshotgs_partner_private.blocks y where y.scope=p_scope and y.first_id=least(me.id,x.id) and y.second_id=greatest(me.id,x.id))
   order by (x.focus=me.focus) desc,(x.slot=me.slot or x.slot='flexible' or me.slot='flexible') desc,abs(x.goal-me.goal),x.last_seen desc limit 24
  ) t;
 end if;
 return jsonb_build_object('me',oneshotgs_partner_private.public_card(me),'pair',pair_json,'candidates',cards,'error',err);
end;
$$;
commit;
