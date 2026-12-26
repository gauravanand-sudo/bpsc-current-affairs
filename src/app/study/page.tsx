import type {Metadata} from "next";
import Link from "next/link";
import {examQuestions,learningBank} from "@/learning/banks";
import {indiaDay,weekOf} from "@/learning/schedule";
import StudyDashboard from "@/learning/StudyDashboard";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Study Desk",description:"Daily practice, revision and weekly mock tests.",alternates:{canonical:"/study"},robots:{index:false,follow:true}};
export default async function Page({searchParams}:{searchParams:Promise<{exam?:string}>}){
 const {exam}=await searchParams;const track=exam==="upsc"?"upsc":"bpsc";const day=indiaDay();
 const groups=new Map<string,string[]>();for(const {id,topic} of examQuestions(track)){const ids=groups.get(topic)||[];ids.push(id);groups.set(topic,ids)}const labels=[...groups].map(([topic,ids])=>({topic,ids}));
 return <div className="content learning-desk-page"><nav className="breadcrumbs"><Link href={track==="upsc"?"/traps":"/bpsc/72nd-prelims-mcq"}>{track==="upsc"?"Trap Series":"72nd BPSC Prelims"}</Link> / Study Desk</nav><h1 className="page-title">Study Desk</h1><nav className="study-tabs" aria-label="Exam"><Link href="/study?exam=bpsc" aria-current={track==="bpsc"?"page":undefined}>BPSC</Link><Link href="/study?exam=upsc" aria-current={track==="upsc"?"page":undefined}>UPSC</Link></nav><StudyDashboard key={track} exam={track} groups={labels} day={day} week={weekOf(day)} dailyCount={learningBank(track,"daily",day)?.questions.length??0} weeklyCount={learningBank(track,"weekly",weekOf(day))?.questions.length??0}/></div>;
}
