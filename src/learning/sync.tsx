"use client";
import {useEffect,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {cleanStudy,readLocalStudy,setRemoteStudy,STORAGE_KEY} from "@/traps/study-store";
import {keepCampaign} from "./telemetry";
import {getLearnerId} from "@/traps/quiz-session";
const KEY="oneshotgs:sync-consent:v1";
const notify=(status:string)=>{try{window.dispatchEvent(new CustomEvent("oneshotgs-sync-status",{detail:status}))}catch{}};
function enabled(userId:string){try{return localStorage.getItem(KEY)===userId}catch{return false}}
export function LearningSync({scope}:{scope:"production"|"preview"}){
 useEffect(()=>{
  keepCampaign();
  let stopped=false,unsubscribe:(()=>void)|undefined,timer:number|undefined,active:string|null=null,busy=false,dirty=false,client:SupabaseClient|undefined;
  async function sync(){
   if(stopped||!client||!active||!enabled(active))return;
   if(busy){dirty=true;return}busy=true;const id=active,device=getLearnerId();notify("Syncing…");
   try{
    // A device's own cumulative snapshot is updated, not an account-wide merged snapshot.
    // This makes retries and multiple-device uploads idempotent.
    const snapshot=readLocalStudy();
    const write=await client.from("oneshotgs_learning_devices").upsert({scope,user_id:id,device_id:device,snapshot,updated_at:new Date().toISOString()},{onConflict:"scope,user_id,device_id"});if(write.error)throw write.error;
    const {data,error}=await client.from("oneshotgs_learning_devices").select("device_id,snapshot").eq("scope",scope).eq("user_id",id).neq("device_id",device).limit(100);
    if(error)throw error;if(!stopped&&active===id&&enabled(id)){setRemoteStudy((data||[]).flatMap(row=>{const s=cleanStudy(row.snapshot);return s?[s]:[]}));notify("Synced")}
   }catch{if(!stopped&&active===id)notify("Sync unavailable · saved on this device")}finally{busy=false;if(dirty){dirty=false;queue()}}
  }
  function queue(){if(timer!==undefined)window.clearTimeout(timer);timer=window.setTimeout(()=>void sync(),800)}
  async function connect(){
   if(stopped)return;
   let value:string|null=null;try{value=localStorage.getItem(KEY)}catch{}
   if(!value){active=null;setRemoteStudy([]);notify("Off");return}
   if(client){try{const {data}=await client.auth.getSession();active=data.session?.user.id===value?value:null;if(active)queue();else notify("Off")}catch{notify("Sync unavailable · saved on this device")}return}
   try{
    const {getAuthClient}=await import("@/partners/auth-client");if(stopped)return;client=getAuthClient();
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{const next=session?.user.id??null;if(next!==active)setRemoteStudy([]);active=next&&enabled(next)?next:null;if(active)queue();else notify("Off")});
    unsubscribe=()=>subscription.unsubscribe();
   }catch{notify("Sync unavailable · saved on this device")}
  }
  const change=()=>{void connect()};const storage=(e:StorageEvent)=>{if(e.key===KEY)void connect();else if(e.key===STORAGE_KEY)queue()};
  void connect();window.addEventListener("oneshotgs-sync-consent",change);window.addEventListener("oneshotgs-study-saved",queue);window.addEventListener("storage",storage);window.addEventListener("focus",queue);
  return()=>{stopped=true;if(timer!==undefined)window.clearTimeout(timer);unsubscribe?.();window.removeEventListener("oneshotgs-sync-consent",change);window.removeEventListener("oneshotgs-study-saved",queue);window.removeEventListener("storage",storage);window.removeEventListener("focus",queue);setRemoteStudy([])};
 },[scope]);
 return null;
}
export function SyncControl({userId,scope,client}:{userId:string;scope:"production"|"preview";client:SupabaseClient}){
 const [on,setOn]=useState(false),[status,setStatus]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{setOn(enabled(userId));const listener=(e:Event)=>setStatus((e as CustomEvent<string>).detail);window.addEventListener("oneshotgs-sync-status",listener);return()=>window.removeEventListener("oneshotgs-sync-status",listener)},[userId]);
 function toggle(){try{if(on){localStorage.removeItem(KEY);setRemoteStudy([]);setOn(false)}else{if(!window.confirm("Sync practice history and bookmarks from this browser to your private account? Only enable this on your own device."))return;localStorage.setItem(KEY,userId);setOn(true)}window.dispatchEvent(new Event("oneshotgs-sync-consent"))}catch{setStatus("Browser storage unavailable")}}
 async function erase(){if(busy||!window.confirm("Remove all cloud copies of practice progress? Local history will remain on each device. Disable sync on other devices first."))return;setBusy(true);try{localStorage.removeItem(KEY);setRemoteStudy([]);setOn(false);window.dispatchEvent(new Event("oneshotgs-sync-consent"));const {error}=await client.from("oneshotgs_learning_devices").delete().eq("scope",scope).eq("user_id",userId);if(error)throw error;setStatus("Cloud copies removed")}catch{setStatus("Could not remove cloud copies. Retry.")}finally{setBusy(false)}}
 return <div className="sync-control"><div><strong>Sync practice progress</strong><p>{on?status||"Enabled on this device":"Optional · private to your account"}</p></div><button className="secondary" onClick={toggle}>{on?"Turn off":"Enable sync"}</button><button className="text-button neutral" disabled={busy} onClick={()=>void erase()}>Delete cloud copies</button></div>;
}
