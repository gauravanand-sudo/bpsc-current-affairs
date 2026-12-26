import Link from "next/link";
import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {isTrack,isKind} from "@/learning/schedule";
import {learningBank} from "@/learning/banks";
import QuizEngine from "@/traps/QuizEngine";
import LazyQuiz from "@/learning/LazyQuiz";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Study practice",robots:{index:false,follow:true}};
export default async function Page({params}:{params:Promise<{exam:string;kind:string;period:string}>}){
 const {exam,kind,period}=await params;if(!isTrack(exam)||!isKind(kind))notFound();const bank=learningBank(exam,kind,period);if(!bank)notFound();
 const title=kind==="daily"?"Daily practice":kind==="weekly"?(bank.questions.length<50?"Weekly mini-mock":"Weekly mock"):"Smart revision";
 return <div className="content"><nav className="breadcrumbs"><Link href={"/study?exam="+exam}>Study Desk</Link> / {title}</nav><h1 className="page-title">{title}</h1><p className="lede">{exam.toUpperCase()} · {kind==="revision"?"Mistakes and questions due for revision":period+" · "+bank.questions.length+" questions"+(kind==="weekly"?" · "+Math.ceil(bank.durationSeconds!/60)+" min":"")}</p>{kind==="revision"?<LazyQuiz bankId={bank.id} title={title} variant={exam} initialFilter="due"/>:<QuizEngine bankId={bank.id} questions={bank.questions} title={title} variant={exam} fixed durationSeconds={bank.durationSeconds}/>}</div>;
}
