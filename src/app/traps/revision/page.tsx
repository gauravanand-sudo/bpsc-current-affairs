import type {Metadata} from "next";
import Link from "next/link";
import {allQuestions} from "@/traps/catalog";
import QuizEngine from "@/traps/QuizEngine";
export const metadata:Metadata={title:"Mixed revision — UPSC Trap Series",description:"Practise across chapters, review your bookmarked questions and retry mistakes.",alternates:{canonical:"/traps/revision"}};
export default function Revision(){return <div className="content"><nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/traps">Trap Series</Link> / Mixed revision</nav><h1 className="page-title">Mixed revision</h1><QuizEngine questions={allQuestions} title="Mixed revision"/></div>}
