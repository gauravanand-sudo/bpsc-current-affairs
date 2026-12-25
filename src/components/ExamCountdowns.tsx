"use client";
import {useEffect,useState} from "react";

const exams=[
 {id:"bpsc",name:"BPSC",date:"17 Jan 2027",target:Date.parse("2027-01-17T00:00:00+05:30")},
 {id:"upsc",name:"UPSC Prelims",date:"23 May 2027",target:Date.parse("2027-05-23T00:00:00+05:30")},
] as const;
const two=(n:number)=>String(n).padStart(2,"0");
function remaining(target:number,now:number){
 const seconds=Math.max(0,Math.ceil((target-now)/1000));
 return {seconds,days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,secs:seconds%60};
}
export default function ExamCountdowns({selected}:{selected:"upsc"|"bpsc"}){
 const [now,setNow]=useState<number|null>(null);
 useEffect(()=>{const tick=()=>setNow(Date.now());tick();const timer=window.setInterval(tick,1000);return()=>window.clearInterval(timer)},[]);
 return <div className="exam-countdowns" aria-label="Exam countdowns">
  {exams.map(exam=>{const left=now===null?null:remaining(exam.target,now);return <div className={"exam-countdown"+(selected===exam.id?" countdown-current":"")} key={exam.id} title={exam.name+" · "+exam.date+" · Counts down to the start of the exam date in IST"}>
    <span className="countdown-label">{exam.name} <span className="countdown-date">{exam.date.replace(" 2027","")}</span></span>
    <span className="countdown-clock" aria-live="off">{left?(left.seconds>0?<><strong>{left.days}</strong><small>d</small> <strong>{two(left.hours)}</strong><small>h</small> <strong>{two(left.minutes)}</strong><small>m</small> <strong className="countdown-seconds">{two(left.secs)}</strong><small className="countdown-seconds">s</small></>:<span>Exam date reached</span>):"—"}</span>
  </div>})}
 </div>;
}
