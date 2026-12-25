import type {Metadata} from "next";
import Link from "next/link";
import {allQuestions} from "@/traps/catalog";
import QuizEngine from "@/traps/QuizEngine";
export const metadata:Metadata={title:"Mixed revision — UPSC Trap Series",description:"Practise across chapters, review your bookmarked questions and retry mistakes.",alternates:{canonical:"/traps/revision"}};
type Props={searchParams:Promise<{filter?:string|string[]}>};
export default async function Revision({searchParams}:Props){const {filter:raw}=await searchParams;const filter=raw==="mistakes"||raw==="bookmarks"?raw:"all";const title=filter==="mistakes"?"Mistake notebook":filter==="bookmarks"?"Saved questions":"Mixed revision";return <div className="content"><nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/traps">Trap Series</Link> / {title}</nav><h1 className="page-title">{title}</h1><QuizEngine key={filter} bankId="upsc:revision" initialFilter={filter} questions={allQuestions} title={title}/></div>}
