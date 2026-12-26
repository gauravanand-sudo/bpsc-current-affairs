"use client";
import {useState} from "react";
import {trackEvent} from "./telemetry";
export default function Share({title,text,path}:{title:string;text:string;path?:string}){
 const [status,setStatus]=useState("");
 async function share(){
  const url=new URL(path||window.location.pathname,window.location.origin).toString();
  try{if(navigator.share){await navigator.share({title,text,url});trackEvent("share");return}if(navigator.clipboard){await navigator.clipboard.writeText(text+" "+url);setStatus("Link copied");trackEvent("share");return}setStatus("Copy the address from your browser.")}catch(e){if(!(e instanceof Error&&e.name==="AbortError"))setStatus("Copy the address from your browser.")}
 }
 return <span className="share-wrap"><button className="text-button" onClick={()=>void share()}>Share ↗</button>{status&&<small role="status">{status}</small>}</span>
}
