import type {Metadata} from "next";
import Link from "next/link";
import {ExamCards,ExamNotice,CommunityCTA} from "@/components/AcademyV3";
import {RecruitmentShowcase} from "@/components/ProspectusShowcase";
export const metadata:Metadata={title:"Examinations — BPSC, UPSC and future State PSCs",description:"Choose BPSC or UPSC preparation, and follow future state PSC expansion.",alternates:{canonical:"/exams"}};
export default function Page(){return <div className="academy-page v3-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> / All exams</nav><ExamNotice/><div className="v3-pagehead"><div><div className="v3-eyebrow">FIND YOUR EXAMINATION</div><h1>One approach. Exam-specific preparation.</h1><p>Select your examination. BPSC Connection Point is our dedicated Bihar civil services division, while OneShot GS serves UPSC and is developing exam-specific Bihar recruitment programmes for AEDO, TRE and BSSC CGL.</p></div></div><ExamCards/><RecruitmentShowcase/><CommunityCTA/></div>}
