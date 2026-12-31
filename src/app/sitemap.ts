import type {MetadataRoute} from "next";
import {subjects,siteURL,chapterQuestions} from "@/traps/catalog";
import {bpscPaths,bpscQuizIds,bpscQuizPath} from "@/bpsc/catalog";
import {courses,coursePath} from "@/bpsc/courses";
export default function sitemap():MetadataRoute.Sitemap{return ["/","/upsc","/notes","/bcp","/admissions","/exam-lab","/method","/resources","/exams","/courses","/courses/aedo","/courses/tre","/courses/bssc-cgl",...Object.values(bpscPaths),...courses.map(coursePath),...bpscQuizIds.map(bpscQuizPath),"/traps","/traps/revision",...subjects.flatMap(s=>["/traps/"+s.subject.id,...s.chapters.filter(c=>chapterQuestions(s,c.id).length).map(c=>"/traps/"+s.subject.id+"/"+c.id)]),"/privacy","/terms","/disclaimer","/contact"].map(path=>({url:siteURL+(path==="/"?"":path)}))}
