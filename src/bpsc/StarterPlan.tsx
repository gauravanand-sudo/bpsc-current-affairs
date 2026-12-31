"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {courses,coursePath,launchLabel,telegramFor} from "@/bpsc/courses";
import {programmeContent} from "@/bpsc/ProgrammeContent";

const storageKey="oneshotgs:bcp:starter-plan:v1";
const id=(c:typeof courses[number])=>c.track+"/"+c.slug;
type Saved={selected:string;checks:Record<string,number[]>};
const isValid=(s:string)=>courses.some(c=>id(c)===s);
const fallback="73rd-prelims/daily-guided";
function clean(value:unknown):Saved{
 const v=value as Partial<Saved>|null;
 const checks:Record<string,number[]>={};
 if(v?.checks&&typeof v.checks==="object")for(const c of courses){const key=id(c);const rows=v.checks[key];if(Array.isArray(rows))checks[key]=Array.from(new Set(rows.filter(n=>Number.isInteger(n)&&n>=0&&n<7)))}
 return {selected:typeof v?.selected==="string"&&isValid(v.selected)?v.selected:fallback,checks};
}
export default function StarterPlan({initialCourse}:{initialCourse?:string}){
 const preset=initialCourse&&isValid(initialCourse)?initialCourse:null;
 const [ready,setReady]=useState(false);
 const [saved,setSaved]=useState<Saved>(()=>({selected:preset??fallback,checks:{}}));
 const [storageUnavailable,setStorageUnavailable]=useState(false);
 useEffect(()=>{try{const raw=localStorage.getItem(storageKey);if(raw){const previous=clean(JSON.parse(raw));setSaved({...previous,selected:preset??previous.selected})}}catch{setStorageUnavailable(true)}finally{setReady(true)}},[preset]);
 useEffect(()=>{if(!ready)return;try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{setStorageUnavailable(true)}},[ready,saved]);
 const course=courses.find(c=>id(c)===saved.selected)??courses[3];
 const info=programmeContent(course);
 const completed=saved.checks[id(course)]??[];
 function choose(selected:string){setSaved(s=>({...s,selected}))}
 function toggle(n:number){setSaved(s=>{const current=s.checks[id(course)]??[];return {...s,checks:{...s.checks,[id(course)]:current.includes(n)?current.filter(x=>x!==n):[...current,n]}}})}
 const next=info.sample.findIndex((_,i)=>!completed.includes(i));
 return <section id="starter-plan" className="launch-section launch-starter"><div className="launch-section-heading"><p className="launch-kicker">FREE · START TODAY</p><h2>Your first seven days, sorted.</h2><p>Pick your target, complete the tasks and come back to continue. No login required.</p></div><div className="launch-plan-layout"><div className="launch-plan-picker"><h3>Choose your target</h3><div role="group" aria-label="Choose programme" className="launch-picker-list">{courses.map(c=><button key={id(c)} type="button" className={"launch-picker-button"+(id(c)===id(course)?" is-selected":"")} aria-pressed={id(c)===id(course)} onClick={()=>choose(id(c))}><span><small>{c.exam}</small><strong>{c.name}</strong></span><span aria-hidden="true">{id(c)===id(course)?"✓":"→"}</span></button>)}</div><p className="launch-note">An introductory plan; not the full course. Planned batch start: <strong>{launchLabel(course)}</strong>.</p></div><div className="launch-plan-main"><div className="launch-plan-head"><div><p className="launch-kicker">{course.exam}</p><h3>{course.name}</h3></div><strong aria-live="polite">{completed.length}/7 complete</strong></div><progress className="launch-progress" max={7} value={completed.length} aria-label="Weekly plan progress"/><p className="launch-plan-next">{next<0?"Week complete. Review your weak areas, or choose another programme.":"Next up: "+info.sample[next].target}</p><div className="launch-task-list">{info.sample.map((s,i)=><label className={"launch-task"+(completed.includes(i)?" is-done":"")} key={s.day}><input type="checkbox" checked={completed.includes(i)} onChange={()=>toggle(i)} aria-label={"Complete "+s.day+": "+s.target}/><span><small>{s.day}</small><strong>{s.target}</strong><span>{s.task}</span></span></label>)}</div><div className="launch-plan-foot"><p className="launch-note" role="status">{storageUnavailable?"Progress cannot be saved on this browser.":"Progress is stored on this browser only."}</p><div className="launch-actions"><Link href={course.resource?.href??"/bpsc/72nd-prelims-mcq"} className="launch-button launch-button-outline">Open free practice →</Link><Link href={coursePath(course)} className="launch-button launch-button-outline">Course details →</Link><a href={telegramFor(course)} className="launch-button launch-button-primary" target="_blank" rel="noopener noreferrer">Get {course.track==="72nd-mains"?"72nd":"73rd"} batch updates ↗</a></div></div></div></div></section>
}
