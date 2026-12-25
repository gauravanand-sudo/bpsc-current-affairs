import type {Metadata} from "next";
import Link from "next/link";
import PartnerBoard from "@/partners/PartnerBoard";
import {EXAMS,ownKey} from "@/partners/options";
export const metadata:Metadata={title:"Find a Study Partner",description:"Anonymous, opt-in accountability matching for government exam aspirants.",alternates:{canonical:"/partner"},robots:{index:false,follow:true}};
export default async function PartnerPage({searchParams}:{searchParams:Promise<{exam?:string}>}){
 const {exam}=await searchParams;const selected=ownKey(EXAMS,exam)?exam:"bpsc";
 return <div className="content partner-content"><nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/">Home</Link> / <span aria-current="page">Study partner</span></nav><h1 className="page-title">Study partner</h1><PartnerBoard initialExam={selected}/></div>;
}
