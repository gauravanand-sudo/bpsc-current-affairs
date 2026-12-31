import {AcademyHome,ProofPanel} from "@/components/AcademyV3";
import {telegramFor,type Course} from "./courses";
export function TelegramAction({course,secondary=false,label}:{course?:Course;secondary?:boolean;label?:string}){return <a className={"v3-btn "+(secondary?"v3-outline":"v3-red")} href={telegramFor(course)} target="_blank" rel="noopener noreferrer">{label??"Get admission updates"} <span aria-hidden="true">↗</span></a>}
export function MaterialsPreview(){return <ProofPanel/>}
export default function CourseHub(){return <AcademyHome bpsc/>}
