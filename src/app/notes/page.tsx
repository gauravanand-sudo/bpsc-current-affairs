import type {Metadata} from "next";
import Link from "next/link";
export const metadata:Metadata={title:"UPSC 2027 Prelims — Enriched Notes",description:"Static, Current Affairs and 100 Tests Enriched Notes — coming on 5 January 2027.",alternates:{canonical:"/notes"},robots:{index:false,follow:true}};
export default function Notes(){return <div className="content"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> / Notes</nav><p className="eyebrow">UPSC 2027 PRELIMS</p><h1 className="page-title">Static + Current + 100 Tests Enriched Notes</h1><p className="notes-date-simple">Coming on 5th Jan</p></div>}
