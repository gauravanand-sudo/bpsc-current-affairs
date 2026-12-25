"use client";
import {useEffect} from "react";
// The project's allowed email redirect may fall back to its homepage.
// Route only recognised Supabase auth redirects to the account screen, keeping
// the fragment on the same origin and out of server requests.
export default function AuthCallbackRedirect(){
 useEffect(()=>{
  if(window.location.pathname==="/partner")return;
  const hash=new URLSearchParams(window.location.hash.slice(1));
  if(hash.has("access_token")&&["signup","recovery","invite","magiclink"].includes(hash.get("type")??""))window.location.replace("/partner"+window.location.hash);
 },[]);
 return null;
}
