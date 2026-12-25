"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {cleanPlan,PLAN_FIELDS,type Scope} from "./profile";
import {EXAMS,FOCUS,SLOTS,CHECKINS,GOALS,EMPTY_BOARD,rankCandidates,matchReasons,type Board,type Profile,type Exam,type Focus,type Slot,type Goal,type Checkin} from "./options";

function ProfileCard({profile,me,children}:{profile:Profile;me?:Profile;children?:React.ReactNode}){return <article className="partner-card"><div className="partner-card-copy"><strong>{profile.alias}</strong><p>{EXAMS[profile.exam]} · {FOCUS[profile.focus]}</p><p className="partner-meta">{SLOTS[profile.slot]} · {profile.goal} MCQs/day</p>{me&&<div className="partner-reasons">{matchReasons(me,profile).map(reason=><span key={reason}>{reason}</span>)}</div>}</div>{children}</article>}
const statusLabel=(status:Checkin|null)=>status?CHECKINS[status]:"No check-in yet";
export default function PartnerBoard({initialExam,getAccessToken,onExpired,client,userId,scope}:{initialExam:Exam;getAccessToken:()=>Promise<string>;onExpired:()=>Promise<void>;client:SupabaseClient;userId:string;scope:Scope}){
 const [board,setBoard]=useState<Board>(EMPTY_BOARD),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[editing,setEditing]=useState(false);
 const [exam,setExam]=useState<Exam>(initialExam),[focus,setFocus]=useState<Focus>("current-affairs"),[slot,setSlot]=useState<Slot>("flexible"),[goal,setGoal]=useState<Goal>(25),[adult,setAdult]=useState(false);
 const busyRef=useRef(false),quietRef=useRef(false),sequence=useRef(0);
 const [preferencesReady,setPreferencesReady]=useState(false);
 useEffect(()=>{let active=true;void (async()=>{try{const {data}=await client.from("oneshotgs_account_profiles").select(PLAN_FIELDS).eq("scope",scope).eq("user_id",userId).maybeSingle();const plan=cleanPlan(data);if(active&&plan){setFocus(plan.focus);setSlot(plan.slot);setGoal(plan.goal)}}catch{}finally{if(active)setPreferencesReady(true)}})();return()=>{active=false}},[client,scope,userId]);
 const run=useCallback(async(action:string,payload:Record<string,unknown>={},quiet=false)=>{
  if(busyRef.current||(quiet&&quietRef.current))return false;const n=++sequence.current;if(quiet)quietRef.current=true;else{busyRef.current=true;setBusy(true);setError("")}
  try{
   const accessToken=await getAccessToken();
   const res=await fetch("/api/study-partners",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+accessToken},body:JSON.stringify({action,...payload}),credentials:"same-origin",cache:"no-store"});
   if(n!==sequence.current)return false;
   if(res.status===401){await onExpired();return false}
   const data=await res.json();if(!res.ok)throw new Error(data.error||"Please try again.");if(n!==sequence.current)return false;
   if(data.error){setError(data.error);if(data.me)setBoard(data);return false}
   setBoard(data);setError("");
   return true;
  }catch(e){if(n===sequence.current)setError(e instanceof Error?e.message:"Please try again.");return false}
  finally{if(quiet)quietRef.current=false;else{busyRef.current=false;setBusy(false)}if(n===sequence.current)setLoaded(true)}
 },[getAccessToken,onExpired]);
 useEffect(()=>{void run("list")},[run]);
 useEffect(()=>{if(!board.me)return;const update=()=>{if(document.visibilityState==="visible")void run("list",{},true)};const timer=window.setInterval(update,60000);document.addEventListener("visibilitychange",update);return()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",update)}},[board.me?.id,run]);
 function edit(){if(!board.me)return;setExam(board.me.exam);setFocus(board.me.focus);setSlot(board.me.slot);setGoal(board.me.goal);setAdult(true);setEditing(true)}
 const pair=board.pair;
 const matches=board.me?rankCandidates(board.me,board.candidates):[];
 const state=pair?.status==="accepted"?"Connected":pair?.status==="pending"?"Request pending":"Available";
 if(!loaded||!preferencesReady)return <section className="partner-panel quiz-loading" role="status">Loading study partners…</section>;
 if(!board.me||editing)return <section className="partner-panel">
  <div className="partner-panel-head"><div><h2>{editing?"Study preferences":"Your study plan"}</h2><p>Match with aspirants on the same exam, with similar goals and timings.</p></div>{editing&&<button className="text-button" onClick={()=>setEditing(false)}>Cancel</button>}</div>
  {error&&<p className="notice" role="alert">{error}</p>}
  <form className="partner-form" onSubmit={async e=>{e.preventDefault();if(await run("join",{exam,focus,slot,goal,adult}))setEditing(false)}}>
   <label>Exam<select value={exam} onChange={e=>setExam(e.target.value as Exam)}>{Object.entries(EXAMS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Study focus<select value={focus} onChange={e=>setFocus(e.target.value as Focus)}>{Object.entries(FOCUS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Preferred time (IST)<select value={slot} onChange={e=>setSlot(e.target.value as Slot)}>{Object.entries(SLOTS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Daily goal<select value={goal} onChange={e=>setGoal(Number(e.target.value) as Goal)}>{GOALS.map(n=><option key={n} value={n}>{n} MCQs/day</option>)}</select></label>
   <label className="partner-consent"><input type="checkbox" checked={adult} required onChange={e=>setAdult(e.target.checked)}/> I am 18 or older and opt in to study partner matching.</label>
   <p className="partner-privacy">Only your generated alias and study preferences are visible to others. Your email remains private. You can leave anytime.</p>
   <button type="submit" className="primary" disabled={busy||!adult}>{busy?"Saving…":editing?"Save preferences":"Find my matches →"}</button>
  </form>
 </section>;
 return <div className="partner-stack">
  <section className="partner-panel partner-profile"><div className="partner-panel-head"><div><span className="partner-state"><span aria-hidden="true"/> {state}</span><h2>{board.me.alias}</h2><p>{EXAMS[board.me.exam]} · {FOCUS[board.me.focus]}</p><p className="partner-plan-meta">{SLOTS[board.me.slot]} · {board.me.goal} MCQs/day</p></div>{!pair&&<button className="text-button neutral" disabled={busy} onClick={edit}>Edit plan</button>}</div></section>
  {error&&<p role="alert" className="notice">{error}</p>}
  {pair?<section className="partner-panel">
   <div className="partner-panel-head"><div><h2>{pair.status==="accepted"?"Your study partner":pair.direction==="incoming"?"Partner request":"Request sent"}</h2><p>{pair.status==="accepted"?"Your daily progress, together.":pair.direction==="incoming"?"Accept to begin your study partnership.":"Waiting for their approval. Requests expire after 24 hours."}</p></div><button className="text-button" disabled={busy} onClick={()=>void run("list")}>Refresh</button></div>
   <ProfileCard profile={pair.peer} me={board.me}/>
   {pair.status==="pending"?<div className="button-row">{pair.direction==="incoming"?<><button className="primary" disabled={busy} onClick={()=>void run("accept",{pairId:pair.id})}>Accept</button><button className="secondary" disabled={busy} onClick={()=>void run("decline",{pairId:pair.id})}>Decline</button></>:<button className="secondary" disabled={busy} onClick={()=>void run("cancel",{pairId:pair.id})}>Cancel request</button>}</div>:<>
    <div className="partner-today">Today’s check-ins</div><div className="partner-checkins" aria-live="polite"><div><span>You</span><strong>{statusLabel(pair.myCheckin)}</strong></div><div><span>Your partner</span><strong>{statusLabel(pair.peerCheckin)}</strong></div></div>
    <div className="partner-checkin-actions" aria-label="Your daily check-in">{Object.entries(CHECKINS).map(([value,label])=><button key={value} className={pair.myCheckin===value?"primary":"secondary"} aria-pressed={pair.myCheckin===value} disabled={busy} onClick={()=>void run("checkin",{pairId:pair.id,status:value})}>{label}</button>)}</div>
    <button className="text-button neutral" disabled={busy} onClick={()=>{if(window.confirm("End this partnership? You will not be matched with this aspirant again."))void run("end",{pairId:pair.id})}}>End partnership</button>
   </>}
  </section>:<section className="partner-panel">
   <div className="partner-panel-head"><div><h2>Matches{matches.length>0&&<span className="partner-match-count"> · {matches.length}</span>}</h2><p>Same exam · closest preferences first</p></div><button className="text-button" disabled={busy} onClick={()=>void run("list")}>Refresh</button></div>
   {matches.length?<div className="partner-list">{matches.map(profile=><ProfileCard key={profile.id} profile={profile} me={board.me!}><button className="secondary" disabled={busy} onClick={()=>void run("request",{target:profile.id})}>Connect →</button></ProfileCard>)}</div>:<div className="partner-empty"><strong>No matches yet.</strong><p>Your profile is active. Check back as more aspirants join.</p></div>}
  </section>}
  <div className="partner-footer"><span>Your profile is hidden after 14 inactive days. Returning reactivates it.</span><button className="text-button neutral" disabled={busy} onClick={()=>{if(window.confirm("Leave the study partner board? This removes your profile and any active connection."))void run("leave").then(ok=>{if(ok)setAdult(false)})}}>Leave board</button></div>
 </div>;
}
