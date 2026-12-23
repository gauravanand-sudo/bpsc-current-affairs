import type {Metadata} from "next";
import Link from "next/link";
import {subjects,allQuestions} from "@/traps/catalog";
import QuizEngine from "@/traps/QuizEngine";
export const metadata:Metadata={title:"UPSC Prelims Trap Series",description:"Original conceptual UPSC MCQs, organised by subject and chapter. Practice or test yourself.",alternates:{canonical:"/traps"}};
export default function Traps(){return <div className="content"><div className="breadcrumbs"><Link href="/">Home</Link> / Practice</div><p className="eyebrow">THE TRAP SERIES</p><h1 className="page-title">Choose a subject.</h1><p className="lede">A growing question bank. Every question tests a distinction that matters in Prelims.</p><div className="directory">{subjects.map(s=><Link className="directory-row" key={s.subject.id} href={"/traps/"+s.subject.id}><div><h2>{s.subject.title}</h2><p>{s.subject.description}</p></div><span>{s.chapters.length} chapters · {s.questions.length} questions <b>→</b></span></Link>)}</div><div className="revision"><h2>Mixed revision</h2><p>Work across chapters or revisit your saved questions and mistakes.</p><QuizEngine questions={allQuestions} title="Mixed revision"/></div></div>}
