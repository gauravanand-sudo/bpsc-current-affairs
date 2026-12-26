"use client";
import {useEffect} from "react";
import {AUTH_PATHS,OAUTH_PENDING,parsePending} from "./auth-flow";
export default function AuthCallbackRedirect(){
 useEffect(()=>{
  if(AUTH_PATHS.some(path=>path===window.location.pathname))return;
  const current=new URL(window.location.href);const hash=new URLSearchParams(current.hash.slice(1));
  try{
   let pending=parsePending(sessionStorage.getItem(OAUTH_PENDING));if(!pending)pending=parsePending(localStorage.getItem(OAUTH_PENDING));
   if(pending&&(current.searchParams.has("code")||current.searchParams.has("error")||hash.has("access_token"))){
    const target=new URL(pending.destination+"?exam="+pending.exam,window.location.origin);
    for(const key of ["code","error","error_code"])if(current.searchParams.has(key))target.searchParams.set(key,current.searchParams.get(key)!);
    target.hash=current.hash;window.location.replace(target.toString());return;
   }
  }catch{}
  if(hash.has("access_token")&&(hash.get("token_type")==="bearer"||["signup","recovery","invite","magiclink"].includes(hash.get("type")??"")))window.location.replace("/partner"+current.hash);
 },[]);
 return null;
}
