"use client";
import {useEffect,useRef,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import type {Scope} from "./profile";

/** Private content-free revision notifications, followed by the normal authorised API read.
 *  A coalesced catch-up survives in-flight mutations, reconnects and missed events. */
export function usePartnerLive({client,userId,scope,view,enabled,refresh,getAccessToken}:{client:SupabaseClient;userId:string;scope:Scope;view:"board"|"chat";enabled:boolean;refresh:()=>Promise<boolean>;getAccessToken:()=>Promise<string>}){
 const [connected,setConnected]=useState(false);
 const current=useRef(refresh);current.current=refresh;
 useEffect(()=>{
  if(!enabled){setConnected(false);return;}
  let stopped=false,live=false,running=false,pending=false,lastAttempt=0,failures=0,timer:number|undefined;
  const channel=client.channel(`oneshotgs:partner:${scope}:${userId}:${view}`);
  let lastBoard:number|undefined,lastChat:number|undefined;
  const clear=()=>{if(timer!==undefined){window.clearTimeout(timer);timer=undefined}};
  const wake=(delay=40)=>{pending=true;if(stopped||running||document.visibilityState!=="visible")return;clear();timer=window.setTimeout(()=>void flush(),delay)};
  async function flush(){
   if(stopped||running||!pending||document.visibilityState!=="visible")return;
   pending=false;running=true;lastAttempt=Date.now();
   try{if(await current.current())failures=0;else{pending=true;failures++}}catch{pending=true;failures++}finally{running=false;if(pending&&!stopped)wake(failures?Math.min(2000,350*failures):40)}
  }
  const status=(value:string)=>{if(stopped)return;live=value==="SUBSCRIBED";setConnected(live);if(live)wake()};
  channel.on("postgres_changes",{event:"*",schema:"public",table:"oneshotgs_partner_live_signals",filter:`user_id=eq.${userId}`},payload=>{
   if(payload.eventType==="DELETE")return;
   const row=payload.new;if(row.scope!==scope)return;
   const board=row.board_revision,chat=row.chat_revision;
   if(board!==lastBoard||(view==="chat"&&chat!==lastChat))wake();
   lastBoard=board;lastChat=chat;
  });
  void (async()=>{try{await client.realtime.setAuth(await getAccessToken());if(!stopped)channel.subscribe(status)}catch{if(!stopped)setConnected(false)}})();
  const tick=()=>{const interval=live?15000:view==="chat"?2000:4000;if(document.visibilityState==="visible"&&!pending&&Date.now()-lastAttempt>=interval)wake()};
  const foreground=()=>{if(document.visibilityState==="visible")wake()};
  const id=window.setInterval(tick,500);document.addEventListener("visibilitychange",foreground);window.addEventListener("online",foreground);
  return()=>{stopped=true;clear();window.clearInterval(id);document.removeEventListener("visibilitychange",foreground);window.removeEventListener("online",foreground);void client.removeChannel(channel);setConnected(false)};
 },[client,userId,scope,view,enabled,getAccessToken]);
 return connected;
}
