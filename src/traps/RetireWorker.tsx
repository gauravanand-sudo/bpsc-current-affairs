"use client";
import {useEffect} from "react";
export default function RetireWorker(){useEffect(()=>{if(!("serviceWorker" in navigator))return;navigator.serviceWorker.getRegistrations().then(registrations=>Promise.all(registrations.filter(r=>[r.active,r.waiting,r.installing].some(w=>w&&new URL(w.scriptURL).pathname==="/sw.js")).map(r=>r.unregister()))).catch(()=>{});if("caches" in window)caches.delete("bpsc365-v1").catch(()=>{});},[]);return null}
