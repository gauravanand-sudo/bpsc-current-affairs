"use client";
import Link from "next/link";
import {useCallback,useEffect,useState,useRef} from "react";
import type {SupabaseClient,User} from "@supabase/supabase-js";
import {EXAMS,FOCUS,SLOTS,GOALS,type Exam,type Focus,type Slot,type Goal} from "./options";
import {defaultPlan,cleanPlan,initials,summarizeStudy,LANGUAGES,STAGES,PLAN_FIELDS,type AccountPlan,type Scope} from "./profile";
import {SyncControl} from "@/learning/sync";
import {readStudy} from "@/traps/study-store";

export default function AccountProfile({client,user,scope,initialExam}:{client:SupabaseClient;user:User;scope:Scope;initialExam:Exam}){
 const [saved,setSaved]=useState<AccountPlan|null>(null),[draft,setDraft]=useState<AccountPlan>(()=>defaultPlan(initialExam)),[loading,setLoading]=useState(true),[editing,setEditing]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[status,setStatus]=useState(""),[stats,setStats]=useState(()=>summarizeStudy(null));
 const lock=useRef(false);
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  try{
   const {data,error}=await client.from("oneshotgs_account_profiles").select(PLAN_FIELDS).eq("scope",scope).eq("user_id",user.id).maybeSingle();
   if(error)throw error;const plan=data?cleanPlan(data):null;if(data&&!plan)throw new Error("Invalid saved plan.");
   setSaved(plan);setDraft(plan||defaultPlan(initialExam));setEditing(!plan);
  }catch{setError("Could not load your profile. Please try again.");}finally{setLoading(false)}
 },[client,user.id,scope,initialExam]);
 useEffect(()=>{void load()},[load]);
 useEffect(()=>{const update=()=>setStats(summarizeStudy(readStudy()));update();window.addEventListener("oneshotgs-study-changed",update);window.addEventListener("storage",update);window.addEventListener("focus",update);return()=>{window.removeEventListener("oneshotgs-study-changed",update);window.removeEventListener("storage",update);window.removeEventListener("focus",update)}},[]);
 async function save(e:React.FormEvent){
  e.preventDefault();if(lock.current)return;const plan=cleanPlan(draft);if(!plan){setError("Please check your study preferences.");return}
  lock.current=true;setBusy(true);setError("");setStatus("");
  try{
   const {data,error}=await client.from("oneshotgs_account_profiles").upsert({scope,user_id:user.id,...plan},{onConflict:"scope,user_id"}).select(PLAN_FIELDS).single();
   if(error)throw error;const next=cleanPlan(data);if(!next)throw new Error("Invalid profile response");
   setSaved(next);setDraft(next);setEditing(false);setStatus("Profile saved.");
  }catch{setError("Could not save your profile. Your changes are still here. Please try again.")}finally{lock.current=false;setBusy(false)}
 }
 async function remove(){
  if(lock.current||!window.confirm("Delete your saved study profile? Your sign-in account, quiz history and any study partner connection will remain."))return;
  lock.current=true;setBusy(true);setError("");setStatus("");
  try{
   const {data,error}=await client.from("oneshotgs_account_profiles").delete().eq("scope",scope).eq("user_id",user.id).select("user_id");
   if(error||!data?.length)throw new Error("Profile was not removed");
   setSaved(null);setDraft(defaultPlan(initialExam));setEditing(true);setStatus("Study profile deleted.");
  }catch{setError("Could not delete your profile. Please try again.")}finally{lock.current=false;setBusy(false)}
 }
 const change=<K extends keyof AccountPlan>(key:K,value:AccountPlan[K])=>{setDraft(prev=>({...prev,[key]:value}));setStatus("")};
 if(loading)return <section className="partner-panel quiz-loading" role="status">Loading your profile…</section>;
 if(error&&!saved&&!editing)return <section className="partner-panel"><p className="notice" role="alert">{error}</p><button className="secondary" onClick={()=>void load()}>Try again</button></section>;
 const plan=saved||draft;
 const examHref=plan.exam==="bpsc"?"/bpsc/72nd-prelims-mcq":plan.exam==="upsc"?"/traps":null;
 return <div className="profile-stack">
  {status&&<p className="profile-status" role="status">{status}</p>}
  {error&&<p className="notice" role="alert">{error}</p>}
  <section className="profile-identity partner-panel">
   <span className="profile-avatar" aria-hidden="true">{initials(plan.display_name)}</span>
   <div className="profile-identity-copy"><h2>{plan.display_name||"Your study profile"}</h2><p>{saved?EXAMS[plan.exam]+" · "+plan.target_year+" · "+STAGES[plan.stage]:"Set your preparation plan to get started."}</p><span className="profile-private">Private to you</span></div>
   {saved&&!editing&&<button className="text-button neutral" onClick={()=>{setDraft(saved);setEditing(true);setStatus("")}}>Edit profile</button>}
  </section>
  {editing?<section className="partner-panel profile-plan">
   <div className="partner-panel-head"><div><h2>{saved?"Edit your study plan":"Set up your study plan"}</h2><p>Your plan follows your account across devices.</p></div>{saved&&<button className="text-button" disabled={busy} onClick={()=>{setDraft(saved);setEditing(false);setError("")}}>Cancel</button>}</div>
   <form className="partner-form profile-form" onSubmit={save}>
    <label className="profile-full">Display name (optional)<input maxLength={60} autoComplete="nickname" value={draft.display_name} onChange={e=>change("display_name",e.target.value)} placeholder="What should we call you?"/></label>
    <label>Target exam<select value={draft.exam} onChange={e=>change("exam",e.target.value as Exam)}>{Object.entries(EXAMS).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
    <label>Target year<select value={draft.target_year} onChange={e=>change("target_year",Number(e.target.value))}>{Array.from({length:9},(_,i)=>2027+i).map(n=><option key={n} value={n}>{n}</option>)}</select></label>
    <label>Preparation stage<select value={draft.stage} onChange={e=>change("stage",e.target.value as AccountPlan["stage"])}>{Object.entries(STAGES).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
    <label>Focus<select value={draft.focus} onChange={e=>change("focus",e.target.value as Focus)}>{Object.entries(FOCUS).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
    <label>Daily MCQ target<select value={draft.goal} onChange={e=>change("goal",Number(e.target.value) as Goal)}>{GOALS.map(n=><option key={n} value={n}>{n} MCQs/day</option>)}</select></label>
    <label>Study time (IST)<select value={draft.slot} onChange={e=>change("slot",e.target.value as Slot)}>{Object.entries(SLOTS).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
    <label>Study language<select value={draft.language} onChange={e=>change("language",e.target.value as AccountPlan["language"])}>{Object.entries(LANGUAGES).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
    <p className="partner-privacy">Your saved name and email stay private. Joining the matching board requires confirming a name to share.</p>
    <button className="primary" type="submit" disabled={busy}>{busy?"Saving…":"Save profile →"}</button>
   </form>
  </section>:<section className="partner-panel profile-plan">
   <div className="partner-panel-head"><h2>Study plan</h2></div>
   <dl className="profile-details"><div><dt>Exam</dt><dd>{EXAMS[plan.exam]} {plan.target_year}</dd></div><div><dt>Stage</dt><dd>{STAGES[plan.stage]}</dd></div><div><dt>Focus</dt><dd>{FOCUS[plan.focus]}</dd></div><div><dt>Daily target</dt><dd>{plan.goal} MCQs</dd></div><div><dt>Study time</dt><dd>{SLOTS[plan.slot]}</dd></div><div><dt>Language</dt><dd>{LANGUAGES[plan.language]}</dd></div></dl>
   {examHref&&<Link className="primary profile-practice" href={examHref}>Start practising →</Link>}
  </section>}
  <section className="partner-panel profile-progress"><div className="partner-panel-head"><div><h2>Practice overview</h2><p>All exams · practice history</p></div></div>
   <div className="profile-stats"><div><strong>{stats.questions}</strong><span>Questions tried</span></div><div><strong>{stats.accuracy===null?"—":stats.accuracy+"%"}</strong><span>Accuracy</span></div><div><strong>{stats.mistakes}</strong><span>To revise</span></div><div><strong>{stats.bookmarks}</strong><span>Bookmarks</span></div></div>
   <SyncControl client={client} userId={user.id} scope={scope}/>
  </section>
  <section className="partner-panel profile-partner"><div><h2>Study partner</h2><p>Match by exam, focus and daily goals. Confirm your name to appear on the matching board.</p></div><Link className="secondary" href={"/partner?exam="+plan.exam}>Open board →</Link></section>
  <section className="partner-panel profile-security"><div className="partner-panel-head"><h2>Account & privacy</h2></div><dl className="profile-details"><div className="profile-full"><dt>Sign-in email</dt><dd className="profile-email">{user.email||"Not available"}</dd></div><div><dt>Sign-in method</dt><dd>{user.app_metadata?.provider==="google"?"Google":"Email"}</dd></div><div><dt>Privacy</dt><dd>Private profile</dd></div></dl>
   <div className="profile-account-actions"><Link href={"/study?exam="+plan.exam}>Study Desk</Link>{user.app_metadata?.oneshotgs_admin===true&&<Link href="/admin">Operator inbox</Link>}<Link href="/privacy">Privacy policy</Link><Link href="/contact">Account support</Link>{saved&&<button className="text-button neutral" disabled={busy} onClick={()=>void remove()}>Delete study profile</button>}</div>
  </section>
 </div>;
}

