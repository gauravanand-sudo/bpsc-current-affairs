import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {bpscQuizPath,bpscPaths,bpscSections,type BpscSectionId} from "./catalog";
import {getBpscQuiz} from "./quiz-catalog";
import LazyQuiz from "@/learning/LazyQuiz";
export type BpscQuizProps={params:Promise<{bank:string}>};
export function bpscQuizMetadata(bank:string,sectionId:BpscSectionId):Metadata{
 const quiz=getBpscQuiz(bank);
 return quiz&&quiz.sectionId===sectionId?{title:quiz.pdf.title+" — BPSC MCQ Practice",description:quiz.pdf.questions+" interactive MCQs with answers for 72nd BPSC Prelims.",openGraph:{title:quiz.pdf.title+" — BPSC MCQs",images:[{url:"/bpsc/opengraph-image",width:1200,height:630}]},alternates:{canonical:bpscQuizPath(quiz.id)}}:{};
}
export default function BpscQuizPage({bank,sectionId}:{bank:string;sectionId:BpscSectionId}){
 const quiz=getBpscQuiz(bank);if(!quiz||quiz.sectionId!==sectionId)notFound();
 return <div className="content">
  <nav className="breadcrumbs" aria-label="Breadcrumb">{[...quiz.section.parent,sectionId].map((key,i)=><span key={key}>{i>0?" / ":""}<Link href={bpscPaths[key]}>{bpscSections[key].label}</Link></span>)} / <span aria-current="page">Quiz</span></nav>
  <h1 className="page-title">{quiz.pdf.title}</h1><p className="lede">+1 correct · −⅓ wrong (optional in exam mode) · 0 skipped.</p>
  <LazyQuiz key={quiz.id} bankId={"bpsc:"+quiz.id} title={quiz.pdf.title} variant="bpsc"/>
 </div>;
}

