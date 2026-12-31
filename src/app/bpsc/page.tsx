import CourseHub from "@/bpsc/CourseHub";
import type {Metadata} from "next";
export const metadata:Metadata={title:"BCP BPSC 2027 Courses — 72nd Mains & 73rd BPSC",description:"Explore 72nd BPSC Mains Essay, GS I and GS II courses, and 73rd BPSC Prelims and Mains daily guided programmes. Discover BPSC Connection Point, planned start dates, syllabus modules, free seven-day starter plans and actual resource samples.",alternates:{canonical:"/bpsc"},openGraph:{images:[{url:"/images/brand/bcp.webp",width:1536,height:1536}]}};
export default function Page(){return <CourseHub/>}
