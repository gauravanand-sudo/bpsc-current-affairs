import {dueAt,indiaDay} from "../learning/schedule.ts";
export type Entry={attempts:number;correct:number;lastCorrect:boolean;updatedAt?:number;stage?:number;dueAt?:number;days?:Record<string,{attempts:number;correct:number}>};
export type Study={results:Record<string,Entry>;bookmarks:string[];bookmarkChanges?:Record<string,{saved:boolean;at:number}>;_local?:Study;_remote?:Study[]};
export const EMPTY:Study={results:{},bookmarks:[]};
export const STORAGE_KEY="oneshotgs:traps:v1";
let remoteParts:Study[]=[];
export function cleanStudy(input:unknown):Study|null{
 if(!input||typeof input!=="object")return null;const p=input as Study;
 if(!p.results||typeof p.results!=="object"||Array.isArray(p.results)||!Array.isArray(p.bookmarks)||Object.keys(p.results).length>10000||p.bookmarks.length>10000)return null;
 const results:Record<string,Entry>={},bookmarkChanges:NonNullable<Study["bookmarkChanges"]>={};
 const validId=(id:string)=>/^[A-Za-z0-9:_-]{1,120}$/.test(id)&&!["__proto__","constructor","prototype"].includes(id);
 for(const [id,e] of Object.entries(p.results)){if(!validId(id)||!e||!Number.isSafeInteger(e.attempts)||e.attempts<1||e.attempts>1000000||!Number.isSafeInteger(e.correct)||e.correct<0||e.correct>e.attempts||typeof e.lastCorrect!=="boolean")continue;
  const days:NonNullable<Entry["days"]>={};for(const [d,v] of Object.entries(e.days||{}).slice(-400)){if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&v&&Number.isSafeInteger(v.attempts)&&v.attempts>=0&&Number.isSafeInteger(v.correct)&&v.correct>=0&&v.correct<=v.attempts)days[d]=v}
  results[id]={attempts:e.attempts,correct:e.correct,lastCorrect:e.lastCorrect,...(Number.isFinite(e.updatedAt)?{updatedAt:e.updatedAt}:{}),...(Number.isFinite(e.dueAt)?{dueAt:e.dueAt}:{}),...(Number.isInteger(e.stage)&&e.stage!>=0&&e.stage!<=3?{stage:e.stage}:{}),...(Object.keys(days).length?{days}:{})};
 }
 for(const [id,v] of Object.entries(p.bookmarkChanges||{}).slice(0,10000))if(validId(id)&&v&&typeof v.saved==="boolean"&&Number.isFinite(v.at))bookmarkChanges[id]=v;
 return {results,bookmarks:[...new Set(p.bookmarks.filter(id=>typeof id==="string"&&validId(id)))],...(Object.keys(bookmarkChanges).length?{bookmarkChanges}:{})};
}
export function readLocalStudy():Study{try{return cleanStudy(JSON.parse(localStorage.getItem(STORAGE_KEY)||"null"))||EMPTY}catch{return EMPTY}}
export function mergeStudies(parts:Study[]):Study{
 const results:Record<string,Entry>={},flags:NonNullable<Study["bookmarkChanges"]>={};
 for(const part of parts){
  for(const [id,e] of Object.entries(part.results)){const old=results[id];if(!old){results[id]={...e};continue}const latest=(e.updatedAt??0)>=(old.updatedAt??0)?e:old;
   const days={...old.days};for(const [d,v] of Object.entries(e.days||{})){const a=days[d]||{attempts:0,correct:0};days[d]={attempts:a.attempts+v.attempts,correct:a.correct+v.correct}}
   results[id]={...latest,attempts:old.attempts+e.attempts,correct:old.correct+e.correct,days};
  }
  for(const id of part.bookmarks)if(!flags[id])flags[id]={saved:true,at:0};
  for(const [id,v] of Object.entries(part.bookmarkChanges||{}))if(!flags[id]||flags[id].at<=v.at)flags[id]=v;
 }
 return {results,bookmarks:Object.keys(flags).filter(id=>flags[id].saved),bookmarkChanges:flags};
}
function localView(local:Study,remote:Study[]):Study{return remote.length?{...mergeStudies([local,...remote]),_local:local,_remote:remote}:local}
export function setRemoteStudy(parts:Study[]){remoteParts=parts;try{window.dispatchEvent(new Event("oneshotgs-study-changed"))}catch{}}
export function readStudy():Study{return localView(readLocalStudy(),remoteParts)}
export function saveStudy(data:Study){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data._local||data));try{window.dispatchEvent(new Event("oneshotgs-study-saved"));window.dispatchEvent(new Event("oneshotgs-study-changed"))}catch{}return true}catch{return false}}
export function recordAnswer(data:Study,id:string,correct:boolean):Study {
 const local=data._local||data,old=local.results[id]||{attempts:0,correct:0,lastCorrect:false},now=Date.now(),day=indiaDay(now),previous=old.days?.[day]||{attempts:0,correct:0};
 const next={...local,results:{...local.results,[id]:{attempts:old.attempts+1,correct:old.correct+(correct?1:0),lastCorrect:correct,updatedAt:now,...dueAt(correct,data.results[id]?.stage??-1,now),days:{...Object.fromEntries(Object.entries(old.days||{}).slice(-365)),[day]:{attempts:previous.attempts+1,correct:previous.correct+(correct?1:0)}}}}};
 return localView(next,data._remote||[]);
}
export function toggleBookmark(data:Study,id:string):Study {
 const local=data._local||data,saved=!data.bookmarks.includes(id),bookmarks=saved?[...new Set([...local.bookmarks,id])]:local.bookmarks.filter(x=>x!==id);
 return localView({...local,bookmarks,bookmarkChanges:{...local.bookmarkChanges,[id]:{saved,at:Date.now()}}},data._remote||[]);
}
export function score(items:{correct:boolean;selected?:number}[],negative:boolean){const skipped=items.filter(a=>a.selected===-1).length,correct=items.filter(a=>a.selected!==-1&&a.correct).length,wrong=items.length-skipped-correct,attempted=correct+wrong;return {correct,wrong,accuracy:attempted?Math.round(correct/attempted*100):0,marks:correct*2-(negative?wrong*2/3:0)}}
export function shuffle<T>(items:T[]):T[]{const next=[...items];for(let i=next.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[next[i],next[j]]=[next[j],next[i]]}return next}

// PDF banks preserve a fixed fifth skip option. Skip is not a wrong answer and earns zero marks.
export function scoreBpsc(items:{correct:boolean;selected:number}[],negative:boolean){const skipped=items.filter(a=>a.selected===-1).length,correct=items.filter(a=>a.selected!==-1&&a.correct).length,wrong=items.length-skipped-correct,attempted=correct+wrong;return {correct,wrong,skipped,accuracy:attempted?Math.round(correct/attempted*100):0,marks:correct-(negative?wrong/3:0)}}


