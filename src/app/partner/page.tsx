import type {Metadata} from "next";
import Link from "next/link";
import {ensureCanonicalAccount} from "@/partners/canonical-account";
import PartnerAuth from "@/partners/PartnerAuth";
import {EXAMS,ownKey} from "@/partners/options";
export const metadata:Metadata={title:"Find a Study Partner",description:"Private, opt-in accountability matching for government exam aspirants.",alternates:{canonical:"/partner"},robots:{index:false,follow:true}};
export default async function PartnerPage({searchParams}:{searchParams:Promise<{exam?:string;code?:string;error?:string;error_code?:string;error_description?:string}>}){
 const params=await searchParams;await ensureCanonicalAccount("/partner",params);const {exam}=params;const selected=ownKey(EXAMS,exam)?exam:"bpsc";
 return <div className="content partner-content match-content"><nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/">Home</Link> / <span aria-current="page">Study partner</span></nav><h1 className="page-title match-title">Find a study partner</h1><PartnerAuth initialExam={selected} scope={process.env.VERCEL_ENV==="production"?"production":"preview"}/></div>;
}
