"use client";
import {createClient,type SupabaseClient,type Session} from "@supabase/supabase-js";
import {useCallback,useEffect,useState} from "react";
import PartnerBoard from "./PartnerBoard";
import type {Exam} from "./options";

let browserClient:SupabaseClient|undefined;
function getAuthClient(){
 if(browserClient)return browserClient;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)throw new Error("Account service is temporarily unavailable.");
 browserClient=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"implicit",storageKey:"oneshotgs-account-v1"}});
 return browserClient;
}
type Mode="login"|"register"|"forgot"|"reset";
const safeMessage=(mode:Mode,error:{message:string;code?:string})=>{
 if(error.code==="email_not_confirmed")return "Please verify your email before signing in.";
 if(error.code==="invalid_credentials")return "Email or password is incorrect.";
 if(error.code==="over_email_send_rate_limit"||error.code==="over_request_rate_limit")return "Too many attempts. Please wait and try again.";
 if(mode==="register"&&error.code==="weak_password")return "Choose a stronger password.";
 if(mode==="register"&&error.code==="user_already_exists")return "If this email already has an account, sign in or reset your password.";
 return error.message.includes("Email address")?"Please check your email address and try again.":mode==="login"?"Unable to sign in. Check your email and password, then try again.":"Unable to complete this request. Please try again later.";
};
export default function PartnerAuth({initialExam}:{initialExam:Exam}){
 const [client,setClient]=useState<SupabaseClient|null>(null),[session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[mode,setMode]=useState<Mode>("login"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 useEffect(()=>{
  try{
   const c=getAuthClient();setClient(c);
   const {data:{subscription}}=c.auth.onAuthStateChange((event,next)=>{
    if(event==="PASSWORD_RECOVERY"){setMode("reset");setPassword("");setNotice("");setError("")}
    setSession(next);setReady(true);
   });
   return()=>subscription.unsubscribe();
  }catch{setError("Account service is temporarily unavailable.");setReady(true)}
 },[]);
 const getAccessToken=useCallback(async()=>{
  if(!client)throw new Error("Account service is temporarily unavailable.");
  const {data,error}=await client.auth.getSession();
  if(error||!data.session)throw new Error("Please sign in again.");
  return data.session.access_token;
 },[client]);
 const onExpired=useCallback(async()=>{if(client)await client.auth.signOut({scope:"local"}).catch(()=>{});setSession(null);setMode("login");setError("Please sign in again to continue.")},[client]);
 function switchMode(next:Mode){setMode(next);setPassword("");setNotice("");setError("")}
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!client||busy)return;
  setBusy(true);setError("");setNotice("");
  try{
   const redirectTo=new URL("/partner?exam="+initialExam,window.location.origin).toString();
   if(mode==="register"){
    const {data,error}=await client.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:redirectTo}});
    if(error)setError(safeMessage(mode,error));
    else if(data.session){setSession(data.session);setMode("login");setPassword("")}
    else{setNotice("Check your email for a confirmation link. Once confirmed, sign in with your password.");setMode("login");setPassword("")}
   }else if(mode==="login"){
    const {data,error}=await client.auth.signInWithPassword({email:email.trim(),password});
    if(error)setError(safeMessage(mode,error));else{setSession(data.session);setPassword("")}
   }else if(mode==="forgot"){
    const {error}=await client.auth.resetPasswordForEmail(email.trim(),{redirectTo});
    if(error)setError(safeMessage(mode,error));else{setNotice("If an account exists for this email, you will receive a password reset link.");setMode("login");setPassword("")}
   }else{
    const {error}=await client.auth.updateUser({password});
    if(error)setError(safeMessage(mode,error));else{setMode("login");setPassword("");setNotice("Password updated.")}
   }
  }catch{setError("Unable to connect. Please try again.")}finally{setBusy(false)}
 }
 async function signOut(){if(!client||busy)return;setBusy(true);try{const {error}=await client.auth.signOut({scope:"local"});if(error)throw error;setSession(null);switchMode("login")}catch{setError("Unable to sign out. Try again.")}finally{setBusy(false)}}
 if(!ready)return <section className="partner-panel quiz-loading" role="status">Loading your account…</section>;
 if(session&&mode!=="reset")return <div className="partner-stack">
  <div className="partner-account"><span>Signed in <strong>{session.user.email??"OneShotGS account"}</strong></span><button className="text-button" onClick={()=>void signOut()} disabled={busy}>Sign out</button></div>
  {error&&<p className="notice" role="alert">{error}</p>}
  <PartnerBoard key={session.user.id} initialExam={initialExam} getAccessToken={getAccessToken} onExpired={onExpired}/>
 </div>;
 const title=mode==="register"?"Create your account":mode==="forgot"?"Reset your password":mode==="reset"?"Choose a new password":"Welcome back";
 return <section className="partner-panel auth-panel">
  <div className="auth-head"><h2>{title}</h2><p>{mode==="register"?"One account. Your study partnership, wherever you sign in.":mode==="forgot"?"We'll send a reset link to your email.":mode==="reset"?"Choose a strong password for your account.":"Sign in to find a study partner and keep your profile across devices."}</p></div>
  {(mode==="login"||mode==="register")&&<div className="auth-tabs" aria-label="Account access"><button type="button" aria-pressed={mode==="login"} className={mode==="login"?"active":""} onClick={()=>switchMode("login")} disabled={busy}>Sign in</button><button type="button" aria-pressed={mode==="register"} className={mode==="register"?"active":""} onClick={()=>switchMode("register")} disabled={busy}>Register</button></div>}
  {error&&<p className="notice" role="alert">{error}</p>}
  {notice&&<p className="auth-notice" role="status">{notice}</p>}
  <form className="auth-form" onSubmit={submit}>
   {mode!=="reset"&&<label>Email<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>}
   {mode!=="forgot"&&<label>{mode==="reset"?"New password":"Password"}<input type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="login"?1:8} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==="login"?"Your password":"At least 8 characters"}/></label>}
   {mode==="login"&&<button type="button" className="text-button auth-forgot" onClick={()=>switchMode("forgot")} disabled={busy}>Forgot password?</button>}
   <button type="submit" className="primary" disabled={busy||!client}>{busy?"Please wait…":mode==="login"?"Sign in →":mode==="register"?"Create account →":mode==="forgot"?"Send reset link":"Update password"}</button>
   {mode==="forgot"&&<button type="button" className="text-button" onClick={()=>switchMode("login")} disabled={busy}>Back to sign in</button>}
  </form>
  <p className="auth-footnote">Your email stays private. <a href="/privacy">Privacy policy</a>. No account is needed to practise MCQs.</p>
 </section>;
}
