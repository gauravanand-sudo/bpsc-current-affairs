import Link from "next/link";
import type {Metadata} from "next";
import PartnerAuth from "@/partners/PartnerAuth";
import {ensureCanonicalAccount} from "@/partners/canonical-account";
import {EXAMS,ownKey} from "@/partners/options";
export const metadata:Metadata={title:"Private Study Room",robots:{index:false,follow:false}};
export default async function ChatPage({searchParams}:{searchParams:Promise<{exam?:string;code?:string;error?:string;error_code?:string;error_description?:string}>}){
 const params=await searchParams;await ensureCanonicalAccount("/partner/chat",params);const exam=ownKey(EXAMS,params.exam)?params.exam:"bpsc";
 return <div className="content partner-content match-content"><nav aria-label="Breadcrumb" className="breadcrumbs"><Link href={"/partner?exam="+exam}>← Study partners</Link></nav><h1 className="page-title match-title">Study room</h1><PartnerAuth initialExam={exam} view="chat" scope={process.env.VERCEL_ENV==="production"?"production":"preview"}/></div>;
}
