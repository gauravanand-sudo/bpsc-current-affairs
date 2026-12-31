import ExamHub from "@/components/ExamHub";
import CourseHub from "@/bpsc/CourseHub";
import type {Metadata} from "next";
export const metadata:Metadata={title:"BPSC Courses & Practice",description:"Explore planned 72nd BPSC Mains Essay, GS I and GS II courses, plus the 73rd BPSC Prelims and Mains daily guided courses. Existing free practice resources are available now.",alternates:{canonical:"/bpsc"},openGraph:{images:[{url:"/images/courses/bpsc-study.webp",width:1200,height:800}]}};
export default function Page(){return <ExamHub selected="bpsc" full><CourseHub/></ExamHub>}
