"use client";
import {useEffect} from "react";
import {EXAMS,ownKey} from "./options";
// Supabase may fall back to the project's allowed homepage. Continue an
// OAuth callback initiated in this tab, preserving the PKCE code only.
export default function AuthCallbackRedirect(){
 useEffect(()=>{
  if(["/partner","/profile"].includes(window.location.pathname))return;
  const current=new URL(window.location.href);
  const hash=new URLSearchParams(current.hash.slice(1));
  try{
   const pending=JSON.parse(sessionStorage.getItem("oneshotgs-oauth-pending")||"null");
   if(pending&&ownKey(EXAMS,pending.exam)&&typeof pending.at==="number"&&Date.now()-pending.at<15*60*1000&&(current.searchParams.has("code")||current.searchParams.has("error")||hash.has("access_token"))){
    const target=new URL((pending.destination==="/profile"?"/profile":"/partner")+"?exam="+pending.exam,window.location.origin);
    for(const key of ["code","error","error_code"])if(current.searchParams.has(key))target.searchParams.set(key,current.searchParams.get(key)!);
    target.hash=current.hash;
    window.location.replace(target.toString());return;
   }
  }catch{}
  // Support pre-existing email links and an OAuth implicit callback from
  // older site versions. Fragments remain in the browser.
  if(hash.has("access_token")&&(hash.get("token_type")==="bearer"||["signup","recovery","invite","magiclink"].includes(hash.get("type")??"")))window.location.replace("/partner"+current.hash);
 },[]);
 return null;
}
