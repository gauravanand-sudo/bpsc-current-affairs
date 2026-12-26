-- Private, text-only rooms tied to mutually accepted study partnerships.
begin;
create table oneshotgs_partner_private.chat_messages (
 scope text not null,
 pair_id uuid not null,
 id bigint generated always as identity,
 sender uuid not null,
 client_id uuid not null,
 body text not null check (char_length(body) between 1 and 500 and body ~ '[^[:space:]]'),
 created_at timestamptz not null default now(),
 primary key(scope,pair_id,id),
 unique(scope,pair_id,sender,client_id),
 foreign key(scope,pair_id) references oneshotgs_partner_private.pairs(scope,id) on delete cascade,
 foreign key(scope,sender) references oneshotgs_partner_private.profiles(scope,id) on delete cascade
);
create index chat_sender_recent_idx on oneshotgs_partner_private.chat_messages(scope,pair_id,sender,created_at desc);
create table oneshotgs_partner_private.chat_reports (
 id uuid primary key default gen_random_uuid(),
 scope text not null check(scope in ('preview-account','production-account')),
 pair_id uuid not null,
 reporter uuid not null,
 reported uuid not null,
 reason text not null check(reason in ('spam','harassment','unsafe','other')),
 evidence text check(evidence is null or char_length(evidence)<=500),
 created_at timestamptz not null default now()
);
alter table oneshotgs_partner_private.chat_messages enable row level security;
alter table oneshotgs_partner_private.chat_reports enable row level security;
revoke all on oneshotgs_partner_private.chat_messages,oneshotgs_partner_private.chat_reports from public,anon,authenticated;
revoke all on sequence oneshotgs_partner_private.chat_messages_id_seq from public,anon,authenticated;

create function oneshotgs_partner_private.chat(p_scope text,p_secret text,p_owner text,p_action text,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me oneshotgs_partner_private.profiles%rowtype; peer oneshotgs_partner_private.profiles%rowtype; pair oneshotgs_partner_private.pairs%rowtype;
 before_id bigint; client_id_value uuid; body_value text; reason_value text; evidence_value text;
 messages jsonb:='[]'; more boolean:=false;
 empty_room jsonb:='{"room":null,"messages":[],"hasMore":false}';
begin
 if p_scope is null or p_scope not in ('preview-account','production-account') or p_secret is null or length(p_secret)>128 or p_owner is null or p_owner !~ '^[0-9a-f]{64}$' or not exists(
 select 1 from oneshotgs_quiz_private.config c where c.key='server_secret_sha256' and c.value=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8')),'hex')
 ) then raise exception 'Unauthorized';end if;
 if p_action is null or p_action not in ('list','older','send','report') or p_payload is null or jsonb_typeof(p_payload)<>'object' then raise exception 'Invalid request';end if;
 select * into me from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.owner_key=p_owner;
 if me.id is null then return empty_room;end if;
 -- Only an active, mutually accepted relationship can access a room. Lock
 -- the pair for sends/reports to serialize limits and simultaneous endings.
 if p_action in ('send','report') then
  select * into pair from oneshotgs_partner_private.pairs x where x.scope=p_scope and x.status='accepted' and x.expires_at>now() and (x.requester=me.id or x.recipient=me.id) limit 1 for update;
 else
  select * into pair from oneshotgs_partner_private.pairs x where x.scope=p_scope and x.status='accepted' and x.expires_at>now() and (x.requester=me.id or x.recipient=me.id) limit 1;
 end if;
 if pair.id is null then return empty_room;end if;
 if p_action<>'list' and p_payload->>'roomId' is distinct from pair.id::text then return empty_room||jsonb_build_object('error','This room is no longer available.');end if;
 select * into peer from oneshotgs_partner_private.profiles x where x.scope=p_scope and x.id=case when pair.requester=me.id then pair.recipient else pair.requester end;
 if peer.id is null then return empty_room;end if;
 if p_action='send' then
  body_value:=btrim(coalesce(p_payload->>'body',''));
  if char_length(body_value) not between 1 and 500 or body_value !~ '[^[:space:]]' or coalesce(p_payload->>'clientId','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then return jsonb_build_object('error','Write a message of up to 500 characters.');end if;
  client_id_value:=(p_payload->>'clientId')::uuid;
  if not exists(select 1 from oneshotgs_partner_private.chat_messages m where m.scope=p_scope and m.pair_id=pair.id and m.sender=me.id and m.client_id=client_id_value) then
   if (select count(*) from oneshotgs_partner_private.chat_messages m where m.scope=p_scope and m.pair_id=pair.id and m.sender=me.id and m.created_at>now()-interval '1 minute')>=12 or
      (select count(*) from oneshotgs_partner_private.chat_messages m where m.scope=p_scope and m.pair_id=pair.id and m.sender=me.id and m.created_at>now()-interval '1 day')>=200 then
     return jsonb_build_object('error','Message limit reached. Please wait before sending again.');
   end if;
   insert into oneshotgs_partner_private.chat_messages(scope,pair_id,sender,client_id,body) values(p_scope,pair.id,me.id,client_id_value,body_value);
  end if;
 elsif p_action='older' then
  if coalesce(p_payload->>'before','') !~ '^[0-9]{1,18}$' then return jsonb_build_object('error','Invalid message cursor.');end if;
  before_id:=(p_payload->>'before')::bigint;
 elsif p_action='report' then
  reason_value:=p_payload->>'reason';
  if reason_value is null or reason_value not in ('spam','harassment','unsafe','other') then return jsonb_build_object('error','Choose a report reason.');end if;
  if p_payload->>'messageId' is not null then
   if (p_payload->>'messageId') !~ '^[0-9]{1,18}$' then return jsonb_build_object('error','Invalid reported message.');end if;
   select m.body into evidence_value from oneshotgs_partner_private.chat_messages m where m.scope=p_scope and m.pair_id=pair.id and m.sender=peer.id and m.id=(p_payload->>'messageId')::bigint;
   if evidence_value is null then return jsonb_build_object('error','The selected message cannot be reported.');end if;
  end if;
  insert into oneshotgs_partner_private.chat_reports(scope,pair_id,reporter,reported,reason,evidence) values(p_scope,pair.id,me.id,peer.id,reason_value,evidence_value);
  insert into oneshotgs_partner_private.blocks(scope,first_id,second_id) values(p_scope,least(me.id,peer.id),greatest(me.id,peer.id)) on conflict do nothing;
  delete from oneshotgs_partner_private.pairs x where x.scope=p_scope and x.id=pair.id;
  return empty_room||jsonb_build_object('reported',true);
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id::text,'body',q.body,'from',case when q.sender=me.id then 'me' else 'peer' end,'createdAt',q.created_at) order by q.id),'[]'::jsonb) into messages from (
  select m.id,m.body,m.sender,m.created_at from oneshotgs_partner_private.chat_messages m
  where m.scope=p_scope and m.pair_id=pair.id and (before_id is null or m.id<before_id)
  order by m.id desc limit 50
 ) q;
 if jsonb_array_length(messages)>0 then
  select exists(select 1 from oneshotgs_partner_private.chat_messages m where m.scope=p_scope and m.pair_id=pair.id and m.id<(messages->0->>'id')::bigint) into more;
 end if;
 return jsonb_build_object('room',jsonb_build_object('id',pair.id,'peer',oneshotgs_partner_private.public_card(peer)),'messages',messages,'hasMore',more);
end;
$$;
revoke all on function oneshotgs_partner_private.chat(text,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function oneshotgs_partner_private.chat(text,text,text,text,jsonb) to anon;
create function public.oneshotgs_study_partner_chat(p_scope text,p_secret text,p_owner text,p_action text,p_payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$ select oneshotgs_partner_private.chat(p_scope,p_secret,p_owner,p_action,p_payload); $$;
revoke all on function public.oneshotgs_study_partner_chat(text,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.oneshotgs_study_partner_chat(text,text,text,text,jsonb) to anon;
commit;
