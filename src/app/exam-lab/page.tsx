import type {Metadata} from "next";
import Link from "next/link";
import RecallLab from "@/components/RecallLab";
export const metadata:Metadata={title:"Free Recall Lab — BPSC & UPSC practice",description:"Test six original BPSC-relevant concepts, mark confidence, receive explanations and re-test weak concepts.",alternates:{canonical:"/exam-lab"}};
export default function Page(){return <div className="academy-page v3-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> / Recall Lab</nav><div className="v3-pagehead"><div><span className="v3-eyebrow">FREE PRACTICE · NO SIGN-IN REQUIRED</span><h1>Recall Lab</h1><p>Answer six original concept questions. Mark your confidence, see the reasoning, then repair what you missed. This is a short practice experience, not a mock exam.</p></div><Link href="/resources" className="v3-btn v3-outline">More practice →</Link></div><RecallLab/></div>}
