import type {Metadata} from "next";
import Link from "next/link";
import {subjects} from "@/traps/catalog";
export const metadata:Metadata={title:"UPSC Prelims Trap Series",description:"Original conceptual UPSC MCQs, organised by subject and chapter. Practice or test yourself.",alternates:{canonical:"/traps"}};
export default function Traps(){return <div className="content"><nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/">Home</Link> / Practice</nav><p className="eyebrow">UPSC CSE · PRELIMS 2027</p><h1 className="page-title">The Trap Series</h1><Link className="study-quick-link" href="/study?exam=upsc">Study Desk · Daily practice &amp; revision <span>→</span></Link><div className="directory">{subjects.map(s=><Link className="directory-row" key={s.subject.id} href={"/traps/"+s.subject.id}><div><h2>{s.subject.title}</h2><p>{s.subject.description}</p></div><span>{s.chapters.length} chapters · {s.questions.length} questions <b>→</b></span></Link>)}<Link className="directory-row" href="/traps/revision"><div><h2>Mixed revision</h2><p>All chapters, bookmarks and mistakes.</p></div><span>Practice <b>→</b></span></Link></div></div>}

