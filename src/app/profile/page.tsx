import type {Metadata} from "next";
import Link from "next/link";
import {ensureCanonicalAccount} from "@/partners/canonical-account";
import PartnerAuth from "@/partners/PartnerAuth";
import {EXAMS,ownKey} from "@/partners/options";
export const metadata:Metadata={title:"My Profile",description:"Your OneShotGS study account and personal preparation plan.",alternates:{canonical:"/profile"},robots:{index:false,follow:true}};
export default async function ProfilePage({searchParams}:{searchParams:Promise<{exam?:string;code?:string;error?:string;error_code?:string;error_description?:string}>}){
 const params=await searchParams;await ensureCanonicalAccount("/profile",params);const {exam}=params;const selected=ownKey(EXAMS,exam)?exam:"bpsc";
 return <div className="content partner-content profile-content"><nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/">Home</Link> / <span aria-current="page">My profile</span></nav><h1 className="page-title">My profile</h1><PartnerAuth initialExam={selected} view="profile" scope={process.env.VERCEL_ENV==="production"?"production":"preview"}/></div>;
}
