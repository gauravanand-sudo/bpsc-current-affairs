import Link from "next/link";
import type {ReactNode} from "react";
import {tracks} from "@/traps/tracks";
import ExamCountdowns from "./ExamCountdowns";
import DailyUpdate from "./DailyUpdate";

export default function ExamHub({selected,children,single=false,full=false}:{selected:"upsc"|"bpsc";children:ReactNode;single?:boolean;full?:boolean}){
 return <div className="home lean-home">
   <nav className="exam-rail" aria-label="Exam tracks">{tracks.map(t=>t.status==="available"&&t.href?<Link className="exam-active" href={t.href} key={t.id} aria-current={t.id===selected?"page":undefined}>{t.name}</Link>:<span key={t.id} className="exam-planned" aria-label={t.name+" — planned"}>{t.name}</span>)}</nav>
   <ExamCountdowns selected={selected}/>
   <div className="hub-community"><DailyUpdate/><Link className="partner-shortcut" href={"/partner?exam="+selected}>Find a study partner <span aria-hidden="true">↗</span></Link><Link className="partner-shortcut" href={"/study?exam="+selected}>Study Desk <span aria-hidden="true">→</span></Link><Link className="partner-shortcut" href={"/profile?exam="+selected}>My profile <span aria-hidden="true">→</span></Link></div>
   {full?children:<div className={single?"featured-grid featured-grid--single":"featured-grid"}>{children}</div>}
 </div>;
}


