"use client";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {EMPTY,readStudy,type Study} from "@/traps/study-store";
import {learningPath,type ExamTrack} from "./schedule";
import {studyMetrics} from "./metrics";
import {trackEvent} from "./telemetry";
import Share from "./Share";
import {bpscQuizPath,bpscSections,isBpscQuizId} from "@/bpsc/catalog";
import {ProgressTransfer} from "./transfer";
type Resume={path:string;title:string;answered:number;count:number};
function findResume(exam:ExamTrack):Resume|null{
 try{let chosen:Resume|null=null,last=-1;for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i)||"",prefix="oneshotgs:quiz-session:v1:";if(!key.startsWith(prefix))continue;const parts=key.slice(prefix.length).split(":");const s=JSON.parse(localStorage.getItem(key)||"null");if(!s||!["running","paused"].includes(s.phase)||!Array.isArray(s.items)||!Array.isArray(s.answers))continue;
 let path="",title="Practice";
 if(parts[0]==="learning"&&parts[1]===exam&&["daily","weekly","revision"].includes(parts[2])){const kind=parts[2] as "daily"|"weekly"|"revision";path=learningPath(exam,kind,parts[3]);title=kind==="daily"?"Daily practice":kind==="weekly"?"Weekly mock":"Smart revision"}
 else if(exam==="bpsc"&&parts[0]==="bpsc"&&isBpscQuizId(parts[1])){path=bpscQuizPath(parts[1]);title=Object.values(bpscSections).flatMap(v=>v.resources).find(v=>v.id===parts[1])?.title||"BPSC practice"}
 else if(exam==="upsc"&&parts[0]==="upsc"){if(parts[1]==="revision"){path="/traps/revision"+(parts[2]==="mistakes"||parts[2]==="bookmarks"?"?filter="+parts[2]:"");title="Mixed revision"}else if(/^[a-z0-9-]+$/.test(parts[1]||"")&&/^[a-z0-9-]+$/.test(parts[2]||"")){path="/traps/"+parts[1]+"/"+parts[2];title=parts[2].replaceAll("-"," ")}}
 const stamp=Number(s.updatedAt)||0;if(path&&stamp>=last){last=stamp;chosen={path,title,answered:s.answers.filter((a:unknown)=>typeof a==="number"&&a!==-1).length,count:s.items.length}}
 }return chosen}catch{return null}
}
export default function StudyDashboard({exam,groups,day,week,dailyCount,weeklyCount}:{exam:ExamTrack;groups:{topic:string;ids:string[]}[];day:string;week:string;dailyCount:number;weeklyCount:number}){
 const [study,setStudy]=useState<Study>(EMPTY),[resume,setResume]=useState<Resume|null>(null),[loaded,setLoaded]=useState(false);
 useEffect(()=>{function refresh(){setStudy(readStudy());setResume(findResume(exam));setLoaded(true)}refresh();trackEvent("desk_view",exam);window.addEventListener("storage",refresh);window.addEventListener("focus",refresh);window.addEventListener("oneshotgs-study-changed",refresh);return()=>{window.removeEventListener("storage",refresh);window.removeEventListener("focus",refresh);window.removeEventListener("oneshotgs-study-changed",refresh)}},[exam]);
 const labels=useMemo(()=>groups.flatMap(g=>g.ids.map(id=>({id,topic:g.topic}))),[groups]);
 const m=studyMetrics(study,labels),daily=dailyCount,weekly=weeklyCount;
 const last7=Array.from({length:7},(_,i)=>{const d=new Date(day+"T00:00:00Z");d.setUTCDate(d.getUTCDate()-(6-i));return d.toISOString().slice(0,10)});
 const max=Math.max(1,...last7.map(d=>m.days[d]?.attempts??0));
 return <div className="study-stack">
  {resume&&<Link className="study-resume" href={resume.path}><div><strong>Continue {resume.title.toLowerCase()}</strong><span>{resume.answered}/{resume.count} answered</span></div><b>→</b></Link>}
  <section className="study-actions" aria-label="Practice"><Link className="study-action study-daily" href={learningPath(exam,"daily",day)}><div><small>Today · {new Date(day+"T00:00:00Z").toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"UTC"})}</small><h2>Daily practice</h2><p>{daily} questions</p></div><span>Start →</span></Link><Link className="study-action" href={learningPath(exam,"revision","due")}><div><small>Personalised</small><h2>Smart revision</h2><p>{loaded?m.due:"—"} due · {loaded?m.mistakes:"—"} to review</p></div><span>Revise →</span></Link><Link className="study-action" href={learningPath(exam,"weekly",week)}><div><small>Week of {new Date(week+"T00:00:00Z").toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"UTC"})}</small><h2>{weekly<50?"Weekly mini-mock":"Weekly mock"}</h2><p>{weekly} questions · {Math.ceil(weekly*1.2)} min</p></div><span>Begin →</span></Link></section>
  <section className="study-metrics"><div className="study-section-head"><h2>Your progress</h2><Link href={"/profile?exam="+exam}>Profile ↗</Link></div><div className="study-number-grid"><div><strong>{loaded?m.covered:"—"}</strong><span>Questions tried</span></div><div><strong>{m.accuracy===null?"—":m.accuracy+"%"}</strong><span>Accuracy</span></div><div><strong>{loaded?m.saved:"—"}</strong><span>Saved</span></div><div><strong>{loaded?m.attempts:"—"}</strong><span>Answers</span></div></div><div className="study-progress"><progress value={m.covered} max={labels.length}/><span>{m.covered}/{labels.length} covered</span></div><div className="study-section-head"><h3>Last 7 days</h3><span>{last7.reduce((n,d)=>n+(m.days[d]?.attempts??0),0)} answers</span></div><div className="study-week" aria-label="Answers by day">{last7.map(d=><div key={d} title={d+": "+(m.days[d]?.attempts??0)+" answers"}><div className="study-bar"><i style={{height:Math.max(3,100*(m.days[d]?.attempts??0)/max)+"%"}}/></div><small>{d.slice(8)}</small></div>)}</div>
   {m.topics.length>0&&<><div className="study-section-head"><h3>Topics to strengthen</h3></div><div className="study-topics">{m.topics.slice(0,5).map(t=><div key={t.name}><span>{t.name}</span><progress max={100} value={100*t.correct/t.attempts}/><strong>{Math.round(100*t.correct/t.attempts)}%</strong></div>)}</div></>}
  </section>
  <div className="study-foot"><Link href={exam==="bpsc"?"/bpsc/72nd-prelims-mcq":"/traps"}>All question banks →</Link><Share title="OneShotGS" text={"Practise "+exam.toUpperCase()+" MCQs for free on OneShotGS."} path={"/study?exam="+exam}/></div>
  <ProgressTransfer/>
 </div>;
}
