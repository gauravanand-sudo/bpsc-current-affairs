import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {subjects,getSubject,chapterQuestions} from "@/traps/catalog";
import ChapterProgress from "@/traps/ChapterProgress";
type Props={params:Promise<{subject:string}>};
export function generateStaticParams(){return subjects.map(s=>({subject:s.subject.id}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {subject}=await params;const s=getSubject(subject);return s?{title:s.subject.title+" — Trap Series",description:s.subject.description,alternates:{canonical:"/traps/"+subject}}:{}}
export default async function SubjectPage({params}:Props){const {subject}=await params;const s=getSubject(subject);if(!s)notFound();return <div className="content"><div className="breadcrumbs"><Link href="/">Home</Link> / <Link href="/traps">Trap Series</Link> / {s.subject.title}</div><p className="eyebrow">SUBJECT / {s.subject.title.toUpperCase()}</p><h1 className="page-title">{s.subject.title}</h1><p className="lede">{s.subject.description}</p><div className="directory">{s.chapters.filter(c=>chapterQuestions(s,c.id).length).map(c=><Link className="directory-row" key={c.id} href={"/traps/"+subject+"/"+c.id}><div><h2>{c.title}</h2><p>{c.description}</p></div><span><ChapterProgress ids={chapterQuestions(s,c.id).map(q=>q.id)}/> <b>→</b></span></Link>)}</div></div>}
