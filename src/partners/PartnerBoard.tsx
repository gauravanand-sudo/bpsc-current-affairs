"use client";
import Link from "next/link";
import {useCallback,useEffect,useRef,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {cleanPlan,PLAN_FIELDS,type Scope} from "./profile";
import {EXAMS,FOCUS,SLOTS,GOALS,EMPTY_BOARD,rankCandidates,matchReasons,cleanSharedName,partnerName,partnerInitials,type Board,type Profile,type Exam,type Focus,type Slot,type Goal} from "./options";
import {usePartnerLive} from "./live";

function Avatar({profile}:{profile:Profile}){return <span className="match-avatar" aria-hidden="true">{partnerInitials(profile)}</span>}
function ProfileCard({profile,me,children}:{profile:Profile;me?:Profile;children?:React.ReactNode}){return <article className="match-person"><Avatar profile={profile}/><div className="match-person-copy"><strong>{partnerName(profile)}</strong><p>{FOCUS[profile.focus]} · {SLOTS[profile.slot]}</p><p>{profile.goal} MCQs/day</p>{me&&<div className="match-reasons">{matchReasons(me,profile).map(reason=><span key={reason}>{reason}</span>)}</div>}</div>{children}</article>}

export default function PartnerBoard({initialExam,getAccessToken,onExpired,client,userId,scope,suggestedName}:{initialExam:Exam;getAccessToken:()=>Promise<string>;onExpired:()=>Promise<void>;client:SupabaseClient;userId:string;scope:Scope;suggestedName:string}){
 const [board,setBoard]=useState<Board>(EMPTY_BOARD),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[editing,setEditing]=useState(false);
 const [exam,setExam]=useState<Exam>(initialExam),[focus,setFocus]=useState<Focus>("current-affairs"),[slot,setSlot]=useState<Slot>("flexible"),[goal,setGoal]=useState<Goal>(25),[adult,setAdult]=useState(false);
 const [loadFailed,setLoadFailed]=useState(false);
 const [nameDraft,setNameDraft]=useState(()=>cleanSharedName(suggestedName)||""),[nameEditing,setNameEditing]=useState(false);
 const nameTouched=useRef(false);
 const busyRef=useRef(false),quietRef=useRef(false),sequence=useRef(0),formTouched=useRef(false);
 useEffect(()=>{let active=true;const abort=new AbortController();const timer=window.setTimeout(()=>abort.abort(),4000);void (async()=>{try{
  const {data}=await client.from("oneshotgs_account_profiles").select(PLAN_FIELDS).eq("scope",scope).eq("user_id",userId).abortSignal(abort.signal).maybeSingle();
  const plan=cleanPlan(data);if(active&&!formTouched.current&&plan){setFocus(plan.focus);setSlot(plan.slot);setGoal(plan.goal);if(!nameTouched.current&&cleanSharedName(plan.display_name))setNameDraft(cleanSharedName(plan.display_name)||"")}
 }catch{}finally{window.clearTimeout(timer)}})();return()=>{active=false;abort.abort();window.clearTimeout(timer)}},[client,scope,userId]);
 const run=useCallback(async(action:string,payload:Record<string,unknown>={},quiet=false)=>{
  if(busyRef.current||(quiet&&quietRef.current))return false;const n=++sequence.current;if(quiet)quietRef.current=true;else{busyRef.current=true;setBusy(true);setError("")}
  const abort=new AbortController();const timer=window.setTimeout(()=>abort.abort(),12000);
  try{
   const accessToken=await getAccessToken();
   const res=await fetch("/api/study-partners",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+accessToken},body:JSON.stringify({action,...payload}),credentials:"same-origin",cache:"no-store",signal:abort.signal});
   if(n!==sequence.current)return false;if(res.status===401){await onExpired();return false}
   const data=await res.json();if(!res.ok)throw new Error(data.error||"Please try again.");if(n!==sequence.current)return false;
   if(data.error){setError(data.error);if(data.me)setBoard(data);return false}
   setBoard(data);setError("");setLoadFailed(false);return true;
  }catch(e){if(n===sequence.current&&!quiet){if(action==="list")setLoadFailed(true);setError(abort.signal.aborted?"The board is taking longer than expected. Try again.":e instanceof Error?e.message:"Please try again.");}return false}
  finally{window.clearTimeout(timer);if(quiet)quietRef.current=false;else{busyRef.current=false;setBusy(false)}if(n===sequence.current)setLoaded(true)}
 },[getAccessToken,onExpired]);
 useEffect(()=>{void run("list")},[run]);
 const live=usePartnerLive({client,userId,scope,view:"board",enabled:!!board.me,refresh:()=>run("list",{},true),getAccessToken});
 function edit(){if(!board.me)return;formTouched.current=true;setExam(board.me.exam);setFocus(board.me.focus);setSlot(board.me.slot);setGoal(board.me.goal);setAdult(true);setNameDraft(board.me.displayName||cleanSharedName(suggestedName)||"");setEditing(true)}
 const shared=cleanSharedName(nameDraft);
 const pair=board.pair;const matches=board.me?rankCandidates(board.me,board.candidates):[];
 if(!loaded)return <section className="match-skeleton" role="status"><span className="match-spinner" aria-hidden="true"/> Loading your study partner board…</section>;
 if(loadFailed&&!board.me&&!editing)return <section className="match-setup"><h2>Couldn’t load the board</h2><p role="alert">{error}</p><button className="primary" disabled={busy} onClick={()=>void run("list")}>Try again</button></section>;
 if(board.me&&!board.me.displayName)return <section className="match-setup">
  <div className="match-setup-intro"><span className="match-kicker">YOUR STUDY PROFILE</span><h2>Confirm your name.</h2><p>Use your real name or the name from your Google profile.</p></div>
  {error&&<p className="notice" role="alert">{error}</p>}
  <form className="match-form" onSubmit={async e=>{e.preventDefault();if(shared)await run("name",{displayName:shared})}}>
   <label className="match-name-field">Full name<input value={nameDraft} onChange={e=>{nameTouched.current=true;setNameDraft(e.target.value)}} maxLength={60} autoComplete="name" placeholder="Your full name" required/></label>
   <p className="match-small">By continuing, you agree to show this name to eligible aspirants and your partner. Your email stays private.</p>
   <button type="submit" className="primary match-main-action" disabled={busy||!shared}>{busy?"Saving…":"Confirm name →"}</button>
  </form>
  <div className="button-row match-name-footer">{pair?.status==="accepted"&&<Link className="secondary" href={"/partner/chat?exam="+board.me.exam}>Open existing chat</Link>}<button className="text-button neutral" disabled={busy} onClick={()=>{if(window.confirm("Leave the study partner board? Your profile, connection and its chat will be removed."))void run("leave").then(ok=>{if(ok)setAdult(false)})}}>Leave board</button></div>
 </section>;
 if(!board.me||editing)return <section className="match-setup">
  <div className="match-setup-intro"><span className="match-kicker">YOUR STUDY PLAN</span><h2>{editing?"Edit your preferences.":"Find your accountability partner."}</h2><p>Same exam. Similar routine. One shared goal.</p>{editing&&<button className="text-button" onClick={()=>setEditing(false)}>Cancel</button>}</div>
  {error&&<p className="notice" role="alert">{error}</p>}
  <form className="match-form" onSubmit={async e=>{e.preventDefault();if(await run("join",{exam,focus,slot,goal,adult,displayName:shared}))setEditing(false)}}>
   <label className="match-name-field">Full name<input value={nameDraft} onChange={e=>{nameTouched.current=true;setNameDraft(e.target.value)}} maxLength={60} autoComplete="name" placeholder="Your first and last name" required/></label>
   <label>Exam<select value={exam} onChange={e=>{formTouched.current=true;setExam(e.target.value as Exam)}}>{Object.entries(EXAMS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Study focus<select value={focus} onChange={e=>{formTouched.current=true;setFocus(e.target.value as Focus)}}>{Object.entries(FOCUS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Preferred time (IST)<select value={slot} onChange={e=>{formTouched.current=true;setSlot(e.target.value as Slot)}}>{Object.entries(SLOTS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Daily target<select value={goal} onChange={e=>{formTouched.current=true;setGoal(Number(e.target.value) as Goal)}}>{GOALS.map(n=><option key={n} value={n}>{n} MCQs/day</option>)}</select></label>
   <label className="match-consent"><input type="checkbox" checked={adult} required onChange={e=>{formTouched.current=true;setAdult(e.target.checked)}}/> I am 18 or older and agree to share my name and study preferences shown above for matching and optional private chat.</label>
   <p className="match-small">Your name is visible to eligible aspirants. Your email stays private.</p>
   <button type="submit" className="primary match-main-action" disabled={busy||!adult||!shared}>{busy?"Finding your matches…":editing?"Save preferences":"Find my matches →"}</button>
  </form>
 </section>;
 const state=pair?.status==="accepted"?"Connected":pair?.status==="pending"?"Request pending":"Available";
 return <div className="match-dashboard">
  <section className="match-me"><div className="match-me-main"><Avatar profile={board.me}/><div><div className="match-state"><span/> {state}</div><h2>{partnerName(board.me)}</h2><p>{EXAMS[board.me.exam]} · {FOCUS[board.me.focus]}</p></div></div><div className="match-target"><strong>{board.me.goal}</strong><span>MCQs / day</span></div><div className="match-profile-actions"><button className="match-edit" disabled={busy} onClick={()=>{nameTouched.current=true;setNameDraft(board.me?.displayName||cleanSharedName(suggestedName)||"");setNameEditing(v=>!v)}}>{"Edit name"}</button>{!pair&&<button className="match-edit" disabled={busy} onClick={edit}>Edit plan</button>}</div></section>
  {nameEditing&&<form className="match-setup match-form" onSubmit={async e=>{e.preventDefault();if(await run("name",{displayName:shared}))setNameEditing(false)}}><label className="match-name-field">Name shown on the board<input value={nameDraft} onChange={e=>setNameDraft(e.target.value)} maxLength={60} autoComplete="name" placeholder="Your name" required/></label><p className="match-small">Your name is visible to eligible aspirants and your partner.</p><div className="button-row match-name-field"><button className="primary" disabled={busy||!shared} type="submit">Save name</button><button className="secondary" type="button" onClick={()=>setNameEditing(false)}>Cancel</button></div></form>}
  {error&&<p role="alert" className="notice">{error}</p>}
  {pair?<section className={pair.status==="accepted"?"match-connected":"match-results"}>
   <div className="match-heading"><div><span className="match-kicker">{pair.status==="accepted"?"YOUR PARTNERSHIP":"CONNECTION"}</span><h2>{pair.status==="accepted"?"Study together.":pair.direction==="incoming"?"New request":"Request sent"}</h2></div><span className="match-live" data-live={live}><span/>{live?"Live":"Auto-updating"}</span></div>
   <ProfileCard profile={pair.peer} me={board.me}/>
   {pair.status==="pending"?<><p className="match-small">{pair.direction==="incoming"?(pair.peer.displayName?"Accept to open your private study room.":"Waiting for this aspirant to confirm their name."):"Waiting for approval. Requests expire after 24 hours."}</p><div className="button-row">{pair.direction==="incoming"?<><button className="primary" disabled={busy||!pair.peer.displayName} onClick={()=>void run("accept",{pairId:pair.id})}>Accept</button><button className="secondary" disabled={busy} onClick={()=>void run("decline",{pairId:pair.id})}>Decline</button></>:<button className="secondary" disabled={busy} onClick={()=>void run("cancel",{pairId:pair.id})}>Cancel request</button>}</div></>:<>
    <Link className="match-chat-cta" href={"/partner/chat?exam="+board.me.exam}><span>Open private chat</span><span aria-hidden="true">↗</span></Link>
    <button className="match-end" disabled={busy} onClick={()=>{if(window.confirm("End this partnership and remove its chat? You will not be matched with this aspirant again."))void run("end",{pairId:pair.id})}}>End partnership</button>
   </>}
  </section>:<section className="match-results">
   <div className="match-heading"><div><span className="match-kicker">SAME EXAM</span><h2>Matches <span>{matches.length}</span></h2></div><span className="match-live" data-live={live}><span/>{live?"Live":"Auto-updating"}</span></div>
   {matches.length?<div className="match-list">{matches.map(profile=><ProfileCard key={profile.id} profile={profile} me={board.me!}><button className="match-connect" disabled={busy} onClick={()=>void run("request",{target:profile.id})}>Connect <span aria-hidden="true">→</span></button></ProfileCard>)}</div>:<div className="match-empty"><strong>No available matches yet</strong><p>Your plan is active. New eligible aspirants will appear here.</p></div>}
  </section>}
  <div className="match-footer"><span>Available profiles are hidden after 14 inactive days.</span><button className="text-button neutral" disabled={busy} onClick={()=>{if(window.confirm("Leave the study partner board? Your profile, connection and its chat will be removed."))void run("leave").then(ok=>{if(ok)setAdult(false)})}}>Leave board</button></div>
 </div>;
}
