import type {Metadata} from "next";
import {notFound} from "next/navigation";
import CourseDetail from "@/bpsc/CourseDetail";
import {courses,coursePath,getCourse} from "@/bpsc/courses";
type Props={params:Promise<{track:string;slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return courses.map(course=>({track:course.track,slug:course.slug}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {track,slug}=await params;const c=getCourse(track,slug);if(!c)return {};return {title:c.name+" — "+c.exam,description:c.summary,alternates:{canonical:coursePath(c)},openGraph:{title:c.name+" — "+c.exam,description:c.summary,images:[{url:"/images/courses/bpsc-study.webp",width:1200,height:800}]}}}
export default async function Page({params}:Props){const {track,slug}=await params;const course=getCourse(track,slug);if(!course)notFound();return <CourseDetail course={course}/>}
