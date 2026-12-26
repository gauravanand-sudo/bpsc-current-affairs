"use client";
import {createClient,type SupabaseClient,type Session} from "@supabase/supabase-js";
import {useCallback,useEffect,useState,useRef} from "react";
import PartnerBoard from "./PartnerBoard";
import AccountProfile from "./AccountProfile";
import PartnerChat from "./PartnerChat";
import {AUTH_ORIGIN,OAUTH_PENDING,type AuthPath} from "./auth-flow";
import Link from "next/link";
import type {Scope} from "./profile";
import type {Exam} from "./options";

let browserClient:SupabaseClient|undefined;
function getAuthClient(){
 if(browserClient)return browserClient;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)throw new Error("Account service is temporarily unavailable.");
 browserClient=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"pkce",storageKey:"oneshotgs-account-v1"}});
 return browserClient;
}
type Mode="google"|"login"|"register"|"forgot"|"reset"|"resend";
const safeMessage=(mode:Mode,error:{message:string;code?:string})=>{
 if(error.code==="email_not_confirmed")return "Your email is not verified yet. Check your inbox and spam folder, or request a new verification link below.";
 if(error.code==="invalid_credentials")return "Email or password is incorrect.";
 if(error.code==="over_email_send_rate_limit"||error.code==="over_request_rate_limit")return "Email delivery is temporarily rate-limited. Please wait before making another request.";
 if(error.code==="email_address_not_authorized")return "Verification email delivery is not yet available for this address. Please contact OneShotGS support.";
 if(mode==="register"&&error.code==="weak_password")return "Choose a stronger password.";
 if(mode==="register"&&error.code==="user_already_exists")return "If this email already has an account, sign in or reset your password.";
 return error.message.includes("Email address")?"Please check your email address and try again.":mode==="login"?"Unable to sign in. Check your email and password, then try again.":"Unable to complete this request. Please try again later.";
};
export default function PartnerAuth({initialExam,view="partner",scope="preview"}:{initialExam:Exam;view?:"partner"|"profile"|"chat";scope?:Scope}){
 const destination:AuthPath=view==="profile"?"/profile":view==="chat"?"/partner/chat":"/partner";
 const sessionRef=useRef<Session|null>(null);
 const [client,setClient]=useState<SupabaseClient|null>(null),[session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[mode,setMode]=useState<Mode>("google"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [resendUntil,setResendUntil]=useState(0),[clock,setClock]=useState(0);
 const remaining=Math.max(0,Math.ceil((resendUntil-clock)/1000));
 useEffect(()=>{if(resendUntil<=Date.now())return;setClock(Date.now());const id=window.setInterval(()=>{const now=Date.now();setClock(now);if(now>=resendUntil)window.clearInterval(id)},1000);return()=>window.clearInterval(id)},[resendUntil]);
 useEffect(()=>{
  try{
   const c=getAuthClient();setClient(c);
   const callback=new URL(window.location.href);
   const callbackHash=new URLSearchParams(callback.hash.slice(1));
   if(callback.searchParams.has("error")||callbackHash.has("error")){
    setError("Google sign-in could not be completed. Please try again.");
    for(const key of ["error","error_code","error_description"])callback.searchParams.delete(key);
    if(callbackHash.has("error"))callback.hash="";
    window.history.replaceState(null,"",callback.pathname+callback.search+callback.hash);
   }
   const {data:{subscription}}=c.auth.onAuthStateChange((event,next)=>{
    if(event==="PASSWORD_RECOVERY"){setMode("reset");setPassword("");setNotice("");setError("")}
    if(next){try{sessionStorage.removeItem(OAUTH_PENDING);localStorage.removeItem(OAUTH_PENDING)}catch{}}
    sessionRef.current=next;setSession(next);setReady(true);
   });
   return()=>subscription.unsubscribe();
  }catch{setError("Account service is temporarily unavailable.");setReady(true)}
 },[]);
 const getAccessToken=useCallback(async()=>{
  if(!client)throw new Error("Account service is temporarily unavailable.");
  const current=sessionRef.current;if(current?.access_token&&(current.expires_at??0)>Date.now()/1000+45)return current.access_token;
  const {data,error}=await client.auth.getSession();
  if(error||!data.session)throw new Error("Please sign in again.");
  sessionRef.current=data.session;return data.session.access_token;
 },[client]);
 const onExpired=useCallback(async()=>{if(client)await client.auth.signOut({scope:"local"}).catch(()=>{});sessionRef.current=null;setSession(null);setMode("google");setError("Please sign in again to continue.")},[client]);
 function switchMode(next:Mode){setMode(next);setPassword("");setNotice("");setError("")}
 async function googleSignIn(){
  if(!client||busy)return;setBusy(true);setError("");setNotice("");
  if(window.location.hostname==="oneshotgs.com"){window.location.replace(AUTH_ORIGIN+destination+"?exam="+initialExam);return}
  try{
   const redirectTo=new URL(destination+"?exam="+initialExam,window.location.origin).toString();
   const pending=JSON.stringify({exam:initialExam,destination,at:Date.now()});try{sessionStorage.setItem(OAUTH_PENDING,pending)}catch{}try{localStorage.setItem(OAUTH_PENDING,pending)}catch{}
   const {error}=await client.auth.signInWithOAuth({provider:"google",options:{redirectTo,queryParams:{prompt:"select_account"}}});
   if(error){setError("Google sign-in is temporarily unavailable. Please try again.");setBusy(false);try{sessionStorage.removeItem(OAUTH_PENDING);localStorage.removeItem(OAUTH_PENDING)}catch{}}
  }catch{setError("Unable to connect to Google. Please try again.");setBusy(false)}
 }
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!client||busy||mode==="google"||(mode==="resend"&&remaining>0))return;
  setBusy(true);setError("");setNotice("");
  try{
   const redirectTo=new URL(destination+"?exam="+initialExam,window.location.origin).toString();
   if(mode==="register"){
    const {data,error}=await client.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:redirectTo}});
    if(error)setError(safeMessage(mode,error));
    else if(data.session){setSession(data.session);setMode("login");setPassword("")}
    else{setNotice("Check your inbox and spam folder for a confirmation link. Once confirmed, sign in with your password. If it does not arrive, use Resend verification email.");setMode("login");setPassword("");setClock(Date.now());setResendUntil(Date.now()+60000)}
   }else if(mode==="login"){
    const {data,error}=await client.auth.signInWithPassword({email:email.trim(),password});
    if(error)setError(safeMessage(mode,error));else{setSession(data.session);setPassword("")}
   }else if(mode==="resend"){
    const {error}=await client.auth.resend({type:"signup",email:email.trim(),options:{emailRedirectTo:redirectTo}});
    setClock(Date.now());setResendUntil(Date.now()+(error?.code==="over_email_send_rate_limit"?15*60*1000:60000));
    if(error)setError(safeMessage(mode,error));else setNotice("If your account needs verification, another confirmation link has been requested. Check your inbox or spam folder. You can sign in once it is verified.");
   }else if(mode==="forgot"){
    const {error}=await client.auth.resetPasswordForEmail(email.trim(),{redirectTo});
    if(error)setError(safeMessage(mode,error));else{setNotice("If an account exists for this email, you will receive a password reset link.");setMode("login");setPassword("")}
   }else{
    const {error}=await client.auth.updateUser({password});
    if(error)setError(safeMessage(mode,error));else{setMode("login");setPassword("");setNotice("Password updated.")}
   }
  }catch{setError("Unable to connect. Please try again.")}finally{setBusy(false)}
 }
 async function signOut(){if(!client||busy)return;setBusy(true);try{const {error}=await client.auth.signOut({scope:"local"});if(error)throw error;sessionRef.current=null;setSession(null);switchMode("google")}catch{setError("Unable to sign out. Try again.")}finally{setBusy(false)}}
 if(!ready)return <section className="match-skeleton" role="status"><span className="match-spinner" aria-hidden="true"/> Loading your account…</section>;
 if(session&&mode!=="reset")return <div className="partner-stack">
  <div className="partner-account"><span>Signed in to <strong>OneShotGS</strong></span><div className="profile-nav-actions">{view!=="profile"&&<Link href={"/profile?exam="+initialExam}>My profile</Link>}<button className="text-button" onClick={()=>void signOut()} disabled={busy}>Sign out</button></div></div>
  {error&&<p className="notice" role="alert">{error}</p>}
  {client&&(view==="profile"?<AccountProfile key={session.user.id} client={client} user={session.user} scope={scope} initialExam={initialExam}/>:view==="chat"?<PartnerChat key={session.user.id} exam={initialExam} getAccessToken={getAccessToken} onExpired={onExpired} client={client} userId={session.user.id} scope={scope}/>:<PartnerBoard key={session.user.id} initialExam={initialExam} getAccessToken={getAccessToken} onExpired={onExpired} client={client} userId={session.user.id} scope={scope} suggestedName={typeof session.user.user_metadata?.full_name==="string"?session.user.user_metadata.full_name:typeof session.user.user_metadata?.name==="string"?session.user.user_metadata.name:""}/>)}
 </div>;
 if(mode==="google")return <section className="partner-panel auth-panel auth-google-panel">
  <div className="auth-head"><h2>Welcome to OneShotGS</h2><p>{view==="profile"?"Sign in to set your study plan and manage your account.":view==="chat"?"Sign in to open your private study room.":"Sign in to find a study partner. Your profile stays connected to your account."}</p></div>
  {error&&<p className="notice" role="alert">{error}</p>}
  <button type="button" className="primary auth-google" disabled={busy||!client} onClick={()=>void googleSignIn()}>{busy?"Connecting to Google…":"Continue with Google →"}</button>
  <button type="button" className="text-button auth-email-link" disabled={busy} onClick={()=>switchMode("login")}>Already use an email and password? Sign in</button>
  <p className="auth-footnote">Google sign-in creates or restores your OneShotGS account. Your email is not shown to other aspirants. <a href="/privacy">Privacy policy</a>.</p>
 </section>;
 const title=mode==="register"?"Create your account":mode==="resend"?"Verify your email":mode==="forgot"?"Reset your password":mode==="reset"?"Choose a new password":"Welcome back";
 return <section className="partner-panel auth-panel">
  <div className="auth-head"><h2>{title}</h2><p>{mode==="register"?"One account. Your study partnership, wherever you sign in.":mode==="resend"?"Request a new confirmation link for your existing account.":mode==="forgot"?"We'll send a reset link to your email.":mode==="reset"?"Choose a strong password for your account.":"Sign in to access your OneShotGS account."}</p></div>
  {(mode==="login"||mode==="register")&&<button type="button" className="text-button auth-back-google" onClick={()=>switchMode("google")} disabled={busy}>← Back to Google sign-in</button>}
  {error&&<p className="notice" role="alert">{error}</p>}
  {notice&&<p className="auth-notice" role="status">{notice}</p>}
  <form className="auth-form" onSubmit={submit}>
   {mode!=="reset"&&<label>Email<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>}
   {mode!=="forgot"&&mode!=="resend"&&<label>{mode==="reset"?"New password":"Password"}<input type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="login"?1:8} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==="login"?"Your password":"At least 8 characters"}/></label>}
   {mode==="login"&&<div className="auth-links"><button type="button" className="text-button" onClick={()=>switchMode("resend")} disabled={busy}>Resend verification email</button><button type="button" className="text-button" onClick={()=>switchMode("forgot")} disabled={busy}>Forgot password?</button></div>}
   <button type="submit" className="primary" disabled={busy||!client||(mode==="resend"&&remaining>0)}>{busy?"Please wait…":mode==="login"?"Sign in →":mode==="register"?"Create account →":mode==="resend"?(remaining>0?"Wait "+Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0"):"Resend verification email"):mode==="forgot"?"Send reset link":"Update password"}</button>
   {(mode==="forgot"||mode==="resend")&&<button type="button" className="text-button" onClick={()=>switchMode("login")} disabled={busy}>Back to sign in</button>}
  </form>
  <p className="auth-footnote">Your email stays private. <a href="/privacy">Privacy policy</a>. No account is needed to practise MCQs.</p>
 </section>;
}
