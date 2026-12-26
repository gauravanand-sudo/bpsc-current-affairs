import type {Study} from "@/traps/study-store";
export type QuestionLabel={id:string;topic:string;chapter:string};
export function studyMetrics(study:Study,questions:QuestionLabel[],now=Date.now()){
 const byTopic=new Map<string,{name:string;attempts:number;correct:number;coverage:number}>();
 let attempts=0,correct=0,covered=0,mistakes=0,due=0,saved=0;
 const days:Record<string,{attempts:number;correct:number}>={};
 for(const q of questions){
  const e=study.results[q.id];if(study.bookmarks.includes(q.id))saved++;
  if(!e)continue;
  covered++;attempts+=e.attempts;correct+=e.correct;if(!e.lastCorrect)mistakes++;if(isDue(e,now))due++;
  const t=byTopic.get(q.topic)||{name:q.topic,attempts:0,correct:0,coverage:0};t.attempts+=e.attempts;t.correct+=e.correct;t.coverage++;byTopic.set(q.topic,t);
  for(const [d,v] of Object.entries(e.days||{})){const day=days[d]||{attempts:0,correct:0};day.attempts+=v.attempts;day.correct+=v.correct;days[d]=day}
 }
 return {attempts,correct,covered,mistakes,due,saved,accuracy:attempts?Math.round(correct/attempts*100):null,topics:[...byTopic.values()].sort((a,b)=>a.correct/a.attempts-b.correct/b.attempts||b.attempts-a.attempts),days};
}
export function isDue(entry:Study["results"][string]|undefined,now=Date.now()){return !!entry&&(!entry.dueAt?!entry.lastCorrect:entry.dueAt<=now)}
