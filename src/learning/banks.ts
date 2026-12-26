import launchIds from "../../data/learning/launch-ids.json";
import {bpscQuizIds} from "@/bpsc/catalog";
import {getBpscQuiz} from "@/bpsc/quiz-catalog";
import {allQuestions} from "@/traps/catalog";
import {fixedSet,isTrack,isKind,validPeriod,type ExamTrack,type SetKind} from "./schedule";
const baseline=new Set(launchIds);
export function examQuestions(track:ExamTrack){return track==="bpsc"?bpscQuizIds.flatMap(id=>getBpscQuiz(id)?.questions??[]):allQuestions}
export function learningBank(exam:ExamTrack,kind:SetKind,period:string){
 if(!validPeriod(kind,period))return null;
 const all=examQuestions(exam);
 const eligible=(q:{id:string;publishedOn?:string})=>baseline.has(q.id)||(!!q.publishedOn&&/^\d{4}-\d{2}-\d{2}$/.test(q.publishedOn)&&q.publishedOn<=period);
 const pool=kind==="revision"?all:all.filter(eligible);
 const seed=exam+":"+kind+":"+period;const count=kind==="daily"?15:50;
 // Draw from each imported BPSC source rather than letting one large PDF dominate.
 const grouped=exam==="bpsc"?fixedSet(bpscQuizIds.filter(id=>getBpscQuiz(id)?.questions.some(eligible)).map(id=>({id})),seed+":sources",bpscQuizIds.length).map(({id})=>fixedSet((getBpscQuiz(id)?.questions??[]).filter(eligible),seed+":"+id,count)):[fixedSet(pool,seed,count)];
 const pick=Array.from({length:count},(_,i)=>grouped.map(g=>g[i]).filter(Boolean)).flat().slice(0,count);
 const questions=kind==="revision"?pool:fixedSet(pick,seed+":order",count);
 return {id:"learning:"+exam+":"+kind+":"+period,questions,bpsc:exam==="bpsc",fixed:kind!=="revision",durationSeconds:kind==="weekly"?questions.length*72:undefined};
}
export function parseLearningBank(id:string){const [prefix,exam,kind,period,...rest]=id.split(":");return prefix==="learning"&&isTrack(exam)&&isKind(kind)&&!rest.length?learningBank(exam,kind,period):null}
export function questionIndex(){return [...examQuestions("bpsc"),...examQuestions("upsc")]}
