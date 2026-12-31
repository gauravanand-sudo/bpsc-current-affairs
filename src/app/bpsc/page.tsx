import CourseHub from "@/bpsc/CourseHub";
import type {Metadata} from "next";
export const metadata:Metadata={title:"BPSC 2027 Courses — 72nd Mains & 73rd BPSC",description:"Explore 72nd BPSC Mains Essay, GS I and GS II courses, and 73rd BPSC Prelims and Mains daily guided programmes. View planned start dates, syllabus coverage, study plans and free samples.",alternates:{canonical:"/bpsc"},openGraph:{images:[{url:"/images/courses/bpsc-study.webp",width:1200,height:800}]}};
export default function Page(){return <CourseHub/>}
