import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {subjects,getSubject,chapterQuestions} from "@/traps/catalog";
import QuizEngine from "@/traps/QuizEngine";
type Props={params:Promise<{subject:string;chapter:string}>};
export function generateStaticParams(){return subjects.flatMap(s=>s.chapters.filter(c=>chapterQuestions(s,c.id).length).map(c=>({subject:s.subject.id,chapter:c.id})))}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {subject,chapter}=await params;const c=getSubject(subject)?.chapters.find(c=>c.id===chapter);return c?{title:c.title+" — UPSC Prelims Practice",description:c.description,alternates:{canonical:"/traps/"+subject+"/"+chapter}}:{}}
export default async function ChapterPage({params}:Props){const {subject,chapter}=await params;const s=getSubject(subject),c=s?.chapters.find(c=>c.id===chapter);if(!s||!c)notFound();const questions=chapterQuestions(s,chapter);if(!questions.length)notFound();return <div className="content"><nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/traps">Trap Series</Link> / <Link href={"/traps/"+subject}>{s.subject.title}</Link> / {c.title}</nav><h1 className="page-title">{c.title}</h1><p className="lede">{c.description}</p><QuizEngine key={subject+":"+chapter} bankId={"upsc:"+subject+":"+chapter} questions={questions} title={c.title}/></div>}
