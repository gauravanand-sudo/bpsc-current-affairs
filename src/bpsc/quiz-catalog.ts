import bank0 from "../../data/bpsc/bihar-sep-oct-2026.json";
import bank1 from "../../data/bpsc/national-nov-2026.json";
import bank2 from "../../data/bpsc/national-oct-2026.json";
import bank3 from "../../data/bpsc/national-sep-2026.json";
import bank4 from "../../data/bpsc/national-aug-2026.json";
import bank5 from "../../data/bpsc/surveyNational-mcq.json";
import bank6 from "../../data/bpsc/surveyBihar-mcq.json";
import bank7 from "../../data/bpsc/budgetNational-mcq.json";
import bank8 from "../../data/bpsc/budgetBihar-mcq.json";
import type {Question} from "@/traps/catalog";
import {bpscSections,bpscPaths,isBpscQuizId,type BpscQuizId,type BpscSectionId} from "./catalog";
const banks:Record<BpscQuizId,Question[]>={"bihar-sep-oct-2026":bank0,"national-nov-2026":bank1,"national-oct-2026":bank2,"national-sep-2026":bank3,"national-aug-2026":bank4,"surveyNational-mcq":bank5,"surveyBihar-mcq":bank6,"budgetNational-mcq":bank7,"budgetBihar-mcq":bank8};
export function getBpscQuiz(id:string){
 if(!isBpscQuizId(id))return undefined;
 for(const [sectionId,section] of Object.entries(bpscSections)){
  const pdf=section.resources.find(r=>r.id===id);
  if(pdf)return {id,pdf,section,sectionId:sectionId as BpscSectionId,sectionPath:bpscPaths[sectionId as BpscSectionId],questions:banks[id]};
 }
 return undefined;
}
