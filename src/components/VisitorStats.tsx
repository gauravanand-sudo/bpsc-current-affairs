"use client";
import {useEffect,useState} from "react";

type Stats={online:number;total:number};
type Visit={id:string;lastSeen:number};
const KEY="oneshotgs-visit-v1",SESSION_MS=30*60*1000,PULSE_MS=45000;
const validId=(id:unknown):id is string=>typeof id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

export default function VisitorStats(){
 const [stats,setStats]=useState<Stats|null>(null);
 useEffect(()=>{
  let fallback:Visit|null=null,active=true,busy=false;
  function sessionId(){
   const now=Date.now();let visit:Visit|null=fallback;
   try{const saved=localStorage.getItem(KEY);if(saved)visit=JSON.parse(saved) as Visit}catch{/* private mode */}
   const next:Visit=visit&&validId(visit.id)&&Number.isFinite(visit.lastSeen)&&now-visit.lastSeen>=0&&now-visit.lastSeen<SESSION_MS?{id:visit.id,lastSeen:now}:{id:crypto.randomUUID(),lastSeen:now};
   fallback=next;
   try{localStorage.setItem(KEY,JSON.stringify(next))}catch{/* use memory only */}
   return next.id;
  }
  async function pulse(){
   if(!active||busy||document.visibilityState!=="visible")return;
   busy=true;
   try{
    const response=await fetch("/api/visits",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId:sessionId()}),cache:"no-store",credentials:"same-origin"});
    if(!response.ok)throw Error("Visitor count unavailable");
    const value:unknown=await response.json();
    if(active&&value&&typeof value==="object"&&"online" in value&&"total" in value&&Number.isSafeInteger(value.online)&&Number.isSafeInteger(value.total)&&typeof value.online==="number"&&typeof value.total==="number"&&value.online>=0&&value.total>=0)setStats({online:value.online,total:value.total});
   }catch{if(active)setStats(null)}finally{busy=false}
  }
  void pulse();const timer=window.setInterval(pulse,PULSE_MS);
  document.addEventListener("visibilitychange",pulse);
  return()=>{active=false;window.clearInterval(timer);document.removeEventListener("visibilitychange",pulse)};
 },[]);
 const number=(n:number)=>n.toLocaleString("en-IN");
 return <div className="site-visits" aria-label="Site visitor counts" title={stats?"Online: browser sessions active in the last 2 minutes. Total: visits since counting began.":"Visitor counts are currently unavailable."}>
  <span className="live-visits"><span className={"live-dot"+(stats?" is-live":"")} aria-hidden="true"/><strong>{stats?number(stats.online):"—"}</strong> online</span><span className="visit-separator" aria-hidden="true">·</span><span><strong>{stats?number(stats.total):"—"}</strong> total visits</span>
 </div>;
}
