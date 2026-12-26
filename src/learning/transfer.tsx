"use client";
import {useRef,useState} from "react";
import {cleanStudy,readLocalStudy,saveStudy,mergeStudies} from "@/traps/study-store";
export function ProgressTransfer(){
 const input=useRef<HTMLInputElement>(null),[status,setStatus]=useState("");
 function exportProgress(){const blob=new Blob([JSON.stringify({version:1,study:readLocalStudy()})],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="oneshotgs-progress.json";a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000)}
 async function importProgress(file:File|undefined){if(!file)return;try{if(file.size>1500000)throw Error();const p=JSON.parse(await file.text());const incoming=cleanStudy(p.study);if(p.version!==1||!incoming)throw Error();const current=readLocalStudy();
 // Import the larger cumulative record per ID rather than adding duplicate histories.
 const combined=mergeStudies([current,incoming]);for(const id of Object.keys(combined.results)){const a=current.results[id],b=incoming.results[id];if(a&&b)combined.results[id]=((a.updatedAt??0)>=(b.updatedAt??0)?a:b).attempts===Math.max(a.attempts,b.attempts)?((a.updatedAt??0)>=(b.updatedAt??0)?a:b):(a.attempts>=b.attempts?a:b)}
 if(!saveStudy(combined))throw Error();setStatus("Progress imported. Existing history preserved.")}catch{setStatus("Unable to import this progress file.")}finally{if(input.current)input.current.value=""}}
 return <details className="study-transfer"><summary>Move or back up progress</summary><p>Progress from oneshotgs.com and www.oneshotgs.com may be stored separately. Export on the old address and import here. Saved in-progress tests stay on the original browser.</p><div className="button-row"><button className="secondary" onClick={exportProgress}>Export progress</button><button className="secondary" onClick={()=>input.current?.click()}>Import progress</button><input ref={input} type="file" accept="application/json,.json" hidden onChange={e=>void importProgress(e.target.files?.[0])}/></div>{status&&<p role="status">{status}</p>}</details>
}
