"use client";
import Link from "next/link";
import {useCallback,useEffect,useRef,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {cleanPlan,PLAN_FIELDS,type Scope} from "./profile";
import {EXAMS,FOCUS,SLOTS,CHECKINS,GOALS,EMPTY_BOARD,rankCandidates,matchReasons,type Board,type Profile,type Exam,type Focus,type Slot,type Goal,type Checkin} from "./options";

function Avatar({profile}:{profile:Profile}){return <span className="match-avatar" aria-hidden="true">{profile.alias.slice(-2)}</span>}
function ProfileCard({profile,me,children}:{profile:Profile;me?:Profile;children?:React.ReactNode}){return <article className="match-person"><Avatar profile={profile}/><div className="match-person-copy"><strong>{profile.alias}</strong><p>{FOCUS[profile.focus]} · {SLOTS[profile.slot]}</p><p>{profile.goal} MCQs/day</p>{me&&<div className="match-reasons">{matchReasons(me,profile).map(reason=><span key={reason}>{reason}</span>)}</div>}</div>{children}</article>}
const statusLabel=(status:Checkin|null)=>status?CHECKINS[status]:"Not checked in";
export default function PartnerBoard({initialExam,getAccessToken,onExpired,client,userId,scope}:{initialExam:Exam;getAccessToken:()=>Promise<string>;onExpired:()=>Promise<void>;client:SupabaseClient;userId:string;scope:Scope}){
 const [board,setBoard]=useState<Board>(EMPTY_BOARD),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[editing,setEditing]=useState(false);
 const [exam,setExam]=useState<Exam>(initialExam),[focus,setFocus]=useState<Focus>("current-affairs"),[slot,setSlot]=useState<Slot>("flexible"),[goal,setGoal]=useState<Goal>(25),[adult,setAdult]=useState(false);
 const [loadFailed,setLoadFailed]=useState(false);
 const busyRef=useRef(false),quietRef=useRef(false),sequence=useRef(0),formTouched=useRef(false);
 useEffect(()=>{let active=true;const abort=new AbortController();const timer=window.setTimeout(()=>abort.abort(),4000);void (async()=>{try{
  const {data}=await client.from("oneshotgs_account_profiles").select(PLAN_FIELDS).eq("scope",scope).eq("user_id",userId).abortSignal(abort.signal).maybeSingle();
  const plan=cleanPlan(data);if(active&&!formTouched.current&&plan){setFocus(plan.focus);setSlot(plan.slot);setGoal(plan.goal)}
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
 useEffect(()=>{if(!board.me)return;const update=()=>{if(document.visibilityState==="visible")void run("list",{},true)};const timer=window.setInterval(update,45000);document.addEventListener("visibilitychange",update);return()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",update)}},[board.me?.id,run]);
 function edit(){if(!board.me)return;formTouched.current=true;setExam(board.me.exam);setFocus(board.me.focus);setSlot(board.me.slot);setGoal(board.me.goal);setAdult(true);setEditing(true)}
 const pair=board.pair;const matches=board.me?rankCandidates(board.me,board.candidates):[];
 if(!loaded)return <section className="match-skeleton" role="status"><span className="match-spinner" aria-hidden="true"/> Loading your study partner board…</section>;
 if(loadFailed&&!board.me&&!editing)return <section className="match-setup"><h2>Couldn’t load the board</h2><p role="alert">{error}</p><button className="primary" disabled={busy} onClick={()=>void run("list")}>Try again</button></section>;
 if(!board.me||editing)return <section className="match-setup">
  <div className="match-setup-intro"><span className="match-kicker">YOUR STUDY PLAN</span><h2>{editing?"Edit your preferences.":"Find your accountability partner."}</h2><p>Same exam. Similar routine. One shared goal.</p>{editing&&<button className="text-button" onClick={()=>setEditing(false)}>Cancel</button>}</div>
  {error&&<p className="notice" role="alert">{error}</p>}
  <form className="match-form" onSubmit={async e=>{e.preventDefault();if(await run("join",{exam,focus,slot,goal,adult}))setEditing(false)}}>
   <label>Exam<select value={exam} onChange={e=>{formTouched.current=true;setExam(e.target.value as Exam)}}>{Object.entries(EXAMS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Study focus<select value={focus} onChange={e=>{formTouched.current=true;setFocus(e.target.value as Focus)}}>{Object.entries(FOCUS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Preferred time (IST)<select value={slot} onChange={e=>{formTouched.current=true;setSlot(e.target.value as Slot)}}>{Object.entries(SLOTS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Daily target<select value={goal} onChange={e=>{formTouched.current=true;setGoal(Number(e.target.value) as Goal)}}>{GOALS.map(n=><option key={n} value={n}>{n} MCQs/day</option>)}</select></label>
   <label className="match-consent"><input type="checkbox" checked={adult} required onChange={e=>{formTouched.current=true;setAdult(e.target.checked)}}/> I am 18 or older and opt in to matching and private, optional partner chat.</label>
   <p className="match-small">Only your generated alias and study preferences are shared. No real name or email.</p>
   <button type="submit" className="primary match-main-action" disabled={busy||!adult}>{busy?"Finding your matches…":editing?"Save preferences":"Find my matches →"}</button>
  </form>
 </section>;
 const state=pair?.status==="accepted"?"Connected":pair?.status==="pending"?"Request pending":"Available";
 return <div className="match-dashboard">
  <section className="match-me"><div className="match-me-main"><Avatar profile={board.me}/><div><div className="match-state"><span/> {state}</div><h2>{board.me.alias}</h2><p>{EXAMS[board.me.exam]} · {FOCUS[board.me.focus]}</p></div></div><div className="match-target"><strong>{board.me.goal}</strong><span>MCQs / day</span></div>{!pair&&<button className="match-edit" disabled={busy} onClick={edit}>Edit</button>}</section>
  {error&&<p role="alert" className="notice">{error}</p>}
  {pair?<section className={pair.status==="accepted"?"match-connected":"match-results"}>
   <div className="match-heading"><div><span className="match-kicker">{pair.status==="accepted"?"YOUR PARTNERSHIP":"CONNECTION"}</span><h2>{pair.status==="accepted"?"Study together.":pair.direction==="incoming"?"New request":"Request sent"}</h2></div><button className="match-refresh" disabled={busy} onClick={()=>void run("list")}>Refresh</button></div>
   <ProfileCard profile={pair.peer} me={board.me}/>
   {pair.status==="pending"?<><p className="match-small">{pair.direction==="incoming"?"Accept to open your private study room.":"Waiting for approval. Requests expire after 24 hours."}</p><div className="button-row">{pair.direction==="incoming"?<><button className="primary" disabled={busy} onClick={()=>void run("accept",{pairId:pair.id})}>Accept</button><button className="secondary" disabled={busy} onClick={()=>void run("decline",{pairId:pair.id})}>Decline</button></>:<button className="secondary" disabled={busy} onClick={()=>void run("cancel",{pairId:pair.id})}>Cancel request</button>}</div></>:<>
    <Link className="match-chat-cta" href={"/partner/chat?exam="+board.me.exam}><span>Open private chat</span><span aria-hidden="true">↗</span></Link>
    <div className="match-checkin"><h3>Today’s check-in</h3><div className="match-checkin-grid" aria-live="polite"><div><span>You</span><strong>{statusLabel(pair.myCheckin)}</strong></div><div><span>Partner</span><strong>{statusLabel(pair.peerCheckin)}</strong></div></div>
    <div className="match-checkin-actions" aria-label="Your daily check-in">{Object.entries(CHECKINS).map(([value,label])=><button key={value} className={pair.myCheckin===value?"active":""} aria-pressed={pair.myCheckin===value} disabled={busy} onClick={()=>void run("checkin",{pairId:pair.id,status:value})}>{label}</button>)}</div></div>
    <button className="match-end" disabled={busy} onClick={()=>{if(window.confirm("End this partnership and remove its chat? You will not be matched with this aspirant again."))void run("end",{pairId:pair.id})}}>End partnership</button>
   </>}
  </section>:<section className="match-results">
   <div className="match-heading"><div><span className="match-kicker">SAME EXAM</span><h2>Matches <span>{matches.length}</span></h2></div><button className="match-refresh" disabled={busy} onClick={()=>void run("list")}>{busy?"Refreshing…":"Refresh"}</button></div>
   {matches.length?<div className="match-list">{matches.map(profile=><ProfileCard key={profile.id} profile={profile} me={board.me!}><button className="match-connect" disabled={busy} onClick={()=>void run("request",{target:profile.id})}>Connect <span aria-hidden="true">→</span></button></ProfileCard>)}</div>:<div className="match-empty"><strong>No available matches yet</strong><p>Your plan is active. New eligible aspirants will appear here.</p></div>}
  </section>}
  <div className="match-footer"><span>Available profiles are hidden after 14 inactive days.</span><button className="text-button neutral" disabled={busy} onClick={()=>{if(window.confirm("Leave the study partner board? Your profile, connection and its chat will be removed."))void run("leave").then(ok=>{if(ok)setAdult(false)})}}>Leave board</button></div>
 </div>;
}
