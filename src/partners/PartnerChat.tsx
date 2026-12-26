"use client";
import Link from "next/link";
import {useCallback,useEffect,useRef,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import type {Scope} from "./profile";
import {usePartnerLive} from "./live";
import {EXAMS,partnerName,partnerInitials,type Exam,type Profile} from "./options";
type Message={id:string;body:string;from:"me"|"peer";createdAt:string};
type Room={id:string;peer:Profile};
type Result={room?:Room|null;messages?:Message[];hasMore?:boolean;error?:string;reported?:boolean};
const reasons={spam:"Spam or solicitation",harassment:"Harassment",unsafe:"Unsafe behaviour",other:"Other"} as const;
const order=(a:Message,b:Message)=>a.id.length-b.id.length||a.id.localeCompare(b.id);
function time(iso:string){return new Date(iso).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}
export default function PartnerChat({exam,getAccessToken,onExpired,client,userId,scope}:{exam:Exam;getAccessToken:()=>Promise<string>;onExpired:()=>Promise<void>;client:SupabaseClient;userId:string;scope:Scope}){
 const [room,setRoom]=useState<Room|null>(null),[messages,setMessages]=useState<Message[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[failed,setFailed]=useState(false),[draft,setDraft]=useState(""),[hasMore,setHasMore]=useState(false),[report,setReport]=useState<{messageId?:string}|null>(null),[reason,setReason]=useState<keyof typeof reasons>("spam"),[reported,setReported]=useState(false);
 const roomRef=useRef<string|null>(null),inFlight=useRef(false),mutation=useRef(false),olderLoaded=useRef(false),bottom=useRef(true),scroller=useRef<HTMLDivElement>(null),retry=useRef<{body:string;id:string}|null>(null),epoch=useRef(0),quietAbort=useRef<AbortController|null>(null);
 const request=useCallback(async(action:string,payload:Record<string,unknown>={},quiet=false):Promise<boolean>=>{
  if(mutation.current)return false;
  if(inFlight.current){if(action==="list"||!quietAbort.current)return false;quietAbort.current.abort();quietAbort.current=null;inFlight.current=false}
  const call=++epoch.current;if(action==="list")inFlight.current=true;else mutation.current=true;
  if(!quiet){setBusy(true);setError("")}
  const abort=new AbortController();if(quiet)quietAbort.current=abort;const timer=window.setTimeout(()=>abort.abort(),12000);
  try{
   const token=await getAccessToken();
   const res=await fetch("/api/study-partner-chat",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({action,...payload}),credentials:"same-origin",cache:"no-store",signal:abort.signal});
   if(call!==epoch.current)return false;if(res.status===401){await onExpired();return false}
   const data:Result=await res.json();if(call!==epoch.current)return false;if(!res.ok||data.error)throw new Error(data.error||"Chat is unavailable.");
   if(data.reported){setReported(true);setReport(null)}
   if(!data.room){roomRef.current=null;olderLoaded.current=false;setRoom(null);setMessages([]);setHasMore(false);setDraft("");retry.current=null;setFailed(false);return true}
   const changed=roomRef.current!==data.room.id;roomRef.current=data.room.id;setRoom(data.room);setFailed(false);
   if(changed){olderLoaded.current=false;bottom.current=true;setDraft("");retry.current=null}
   if(action==="older")olderLoaded.current=true;
   if(changed||action==="older"||!olderLoaded.current)setHasMore(!!data.hasMore);
   setMessages(previous=>{const all=new Map<string,Message>();if(!changed)previous.forEach(m=>all.set(m.id,m));(data.messages||[]).forEach(m=>all.set(m.id,m));return Array.from(all.values()).sort(order)});
   setError("");return true;
  }catch(e){if(call===epoch.current&&!quiet){setFailed(action==="list"&&!roomRef.current);setError(abort.signal.aborted?"Connection timed out. Please retry.":e instanceof Error?e.message:"Could not connect.")}return false}
  finally{window.clearTimeout(timer);if(call===epoch.current){inFlight.current=false;mutation.current=false;quietAbort.current=null;if(!quiet)setBusy(false);setLoading(false)}}
 },[getAccessToken,onExpired]);
 useEffect(()=>{void request("list")},[request]);
 const live=usePartnerLive({client,userId,scope,view:"chat",enabled:true,refresh:()=>request("list",{},true),getAccessToken});
 useEffect(()=>{if(bottom.current&&scroller.current)scroller.current.scrollTop=scroller.current.scrollHeight},[messages]);
 async function send(e:React.FormEvent){e.preventDefault();if(!room||busy||mutation.current)return;const body=draft.trim();if(!body||Array.from(body).length>500)return;
  const entry=retry.current?.body===body?retry.current:{body,id:crypto.randomUUID()};retry.current=entry;bottom.current=true;
  if(await request("send",{roomId:room.id,body,clientId:entry.id})){setDraft("");retry.current=null}
 }
 if(loading)return <section className="match-skeleton" role="status"><span className="match-spinner"/>Opening private room…</section>;
 if(!room)return <section className="match-setup"><h2>{reported?"Report received":failed?"Couldn’t open chat":"No active chat"}</h2><p>{reported?"The partnership has ended, and this aspirant will not be matched with you again.":failed?error:"Chat opens after both aspirants accept a study partnership."}</p>{failed&&<button className="primary" disabled={busy} onClick={()=>void request("list")}>Try again</button>} <Link className="secondary" href={"/partner?exam="+exam}>Back to study partners</Link></section>;
 return <section className="chat-room">
  <header className="chat-room-head"><span className="match-avatar" aria-hidden="true">{partnerInitials(room.peer)}</span><div><h2>{partnerName(room.peer)}</h2><p>{EXAMS[room.peer.exam]} · Private room</p></div><button className="chat-report-link" onClick={()=>{setReport({});setReason("spam")}}>Report</button></header>
  <p className="chat-safety">Keep the conversation study-focused. Do not share phone numbers, passwords or personal details.</p>
  {report&&<form className="chat-report" onSubmit={async e=>{e.preventDefault();if(!window.confirm("Send this report to OneShotGS and end the partnership? The chat will close."))return;await request("report",{roomId:room.id,reason,...report})}}>
   <strong>Report and end partnership</strong><p>{report.messageId?"The selected message and your reason will be sent for review.":"Your reason will be sent for review."} The other aspirant cannot rematch with you.</p>
   <label>Reason<select value={reason} onChange={e=>setReason(e.target.value as keyof typeof reasons)}>{Object.entries(reasons).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
   <div className="button-row"><button className="primary" type="submit" disabled={busy}>Report &amp; end</button><button className="secondary" type="button" onClick={()=>setReport(null)}>Cancel</button></div>
  </form>}
  <div className="chat-thread" ref={scroller} onScroll={()=>{const el=scroller.current;if(el)bottom.current=el.scrollHeight-el.scrollTop-el.clientHeight<90}} role="log" aria-label="Chat messages">
   {hasMore&&<button className="chat-load" disabled={busy} onClick={()=>{bottom.current=false;if(messages[0])void request("older",{roomId:room.id,before:messages[0].id})}}>Load older messages</button>}
   {!messages.length?<div className="chat-empty"><span className="chat-empty-mark" aria-hidden="true">•••</span><strong>Start the conversation.</strong><p>Share your study plan, today’s target or a question you’re working on.</p></div>:messages.map(m=><article key={m.id} className={"chat-message "+(m.from==="me"?"mine":"peer")}><div className="chat-bubble">{m.body}</div><div className="chat-message-meta"><span>{m.from==="me"?"You":partnerName(room.peer)} · {time(m.createdAt)}</span>{m.from==="peer"&&<button onClick={()=>{setReport({messageId:m.id});setReason("spam")}} aria-label="Report this message">Report</button>}</div></article>)}
  </div>
  {error&&<p className="chat-error" role="alert">{error}</p>}
  <form className="chat-composer" onSubmit={send}><label className="chat-input-label"><span className="sr-only">Message</span><textarea value={draft} maxLength={500} onChange={e=>setDraft(e.target.value)} placeholder="Write a study message…" rows={2} disabled={busy}/></label><button className="primary" type="submit" disabled={busy||!draft.trim()}>{busy?"Wait…":"Send →"}</button></form>
  <div className="chat-meta"><span>{live?"Live · private room":"Reconnecting · messages auto-update"}</span><span>{draft.length}/500</span></div>
 </section>;
}
