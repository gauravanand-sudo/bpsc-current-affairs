import type {Question} from "./catalog";
export type Mode="practice"|"exam";
export type Filter="all"|"unattempted"|"mistakes"|"bookmarks"|"due";
export type Format=Filter|"retry-incorrect"|"retry-skipped";
export type SavedItem={id:string;order:number[]};
export const SKIP=-1;
export type QuizSession={
 version:2;updatedAt?:number;deadline?:number;durationSeconds?:number;id:string;learnerId:string;mode:Mode;negative:boolean;filter:Filter;format:Format;topic:string;limit:string;
 items:SavedItem[];answers:(number|null)[];drafts:(number|null)[];marked:boolean[];index:number;phase:"running"|"paused"|"done";
};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validUuid(v:unknown):v is string{return typeof v==="string"&&uuid.test(v)}
export function getLearnerId(){
 const key="oneshotgs:learner:v1";try{const existing=localStorage.getItem(key);if(validUuid(existing))return existing;const id=crypto.randomUUID();localStorage.setItem(key,id);return id}catch{return crypto.randomUUID()}
}
// Keep the original storage key so unfinished v1 tests can be migrated on reload.
export function sessionKey(bankId:string,filter:Filter){return "oneshotgs:quiz-session:v1:"+bankId+":"+filter}
// One recoverable attempt per bank/filter in this browser. A null tombstone prevents
// an old tab-only attempt from being resurrected after an explicit discard.
export function saveSession(key:string,session:QuizSession|null):boolean{
 const raw=JSON.stringify(session);let durable=false,tab=false;
 try{localStorage.setItem(key,raw);durable=true}catch{}
 try{if(durable){sessionStorage.removeItem(key);sessionStorage.removeItem(key+":fallback")}else{sessionStorage.setItem(key,raw);sessionStorage.setItem(key+":fallback","1");tab=true}}catch{}
 return durable||tab;
}
export function parseSession(raw:string,questions:Question[],bpsc:boolean):QuizSession|null{
 try{
  const input=JSON.parse(raw);
  if(!input||![1,2].includes(input.version)||!validUuid(input.id)||!validUuid(input.learnerId)||!["practice","exam"].includes(input.mode)||typeof input.negative!=="boolean"||
   !["all","unattempted","mistakes","bookmarks","due"].includes(input.filter)||!["all","unattempted","mistakes","bookmarks","due","retry-incorrect","retry-skipped"].includes(input.format)||typeof input.topic!=="string"||
   !["10","25","50","all"].includes(input.limit)||!["running","paused","done"].includes(input.phase)||!Array.isArray(input.items)||input.items.length===0||input.items.length>questions.length||
   !Array.isArray(input.answers)||input.answers.length>input.items.length||!Number.isInteger(input.index)||input.index<0||input.index>=input.items.length||
   new Set(input.items.map((i:SavedItem)=>i.id)).size!==input.items.length)return null;
  const map=new Map(questions.map(q=>[q.id,q]));
  for(const item of input.items as SavedItem[]){
   const q=map.get(item.id);if(!q||!Array.isArray(item.order)||item.order.length!==q.options.length+(bpsc?1:0)||new Set(item.order).size!==item.order.length)return null;
   if(item.order.some(i=>!Number.isInteger(i)||(i===SKIP?!bpsc:i<0||i>=q.options.length)))return null;
  }
  if(input.deadline!==undefined&&(!Number.isFinite(input.deadline)||!Number.isFinite(input.durationSeconds)||input.durationSeconds<=0||input.durationSeconds>86400||input.mode!=="exam"))return null;
  const n=input.items.length;
  let s:QuizSession;
  if(input.version===1){
   if(!input.answers.every((a:number,i:number)=>input.items[i].order.includes(a))||
    (input.phase==="done"?input.answers.length!==n:input.answers.length!==input.index&&!(input.mode==="practice"&&input.answers.length===input.index+1))||
    (input.selected!==null&&!input.items[input.index].order.includes(input.selected))||
    (input.phase==="running"&&input.answers.length===input.index+1&&input.selected!==input.answers[input.index]))return null;
   const answers=Array.from({length:n},(_,i)=>i<input.answers.length?input.answers[i]:null);
   const drafts=Array<number|null>(n).fill(null);
   if(input.phase==="running"&&answers[input.index]===null){if(input.mode==="exam")answers[input.index]=input.selected;else drafts[input.index]=input.selected}
   s={...input,version:2,answers,drafts,marked:Array<boolean>(n).fill(false)};
  }else s=input;
  if(s.answers.length!==n||!Array.isArray(s.drafts)||s.drafts.length!==n||!Array.isArray(s.marked)||s.marked.length!==n||s.marked.some(v=>typeof v!=="boolean"))return null;
  const valid=(v:number|null,i:number)=>v===null||v===SKIP||s.items[i].order.includes(v);
  if(!s.answers.every(valid)||!s.drafts.every(valid)||s.drafts.some((v,i)=>v!==null&&(s.mode==="exam"||s.answers[i]!==null))||
   (s.phase==="done"&&(s.answers.some(v=>v===null)||s.drafts.some(v=>v!==null))))return null;
  return s;
 }catch{return null}
}
export function readSession(key:string,questions:Question[],bpsc:boolean):QuizSession|null{
 let fallback=false;
 try{fallback=sessionStorage.getItem(key+":fallback")==="1";if(fallback){const raw=sessionStorage.getItem(key);if(raw!==null)return parseSession(raw,questions,bpsc)}}catch{}
 try{const raw=localStorage.getItem(key);if(raw!==null)return parseSession(raw,questions,bpsc)}catch{}
 try{const raw=sessionStorage.getItem(key),legacy=raw?parseSession(raw,questions,bpsc):null;if(legacy&&!fallback)saveSession(key,legacy);return legacy}catch{return null}
}
export function sameSession(a:QuizSession|null,b:QuizSession|null):boolean{return a===b||JSON.stringify(a)===JSON.stringify(b)}
export function pauseSession(s:QuizSession):QuizSession{return s.phase==="running"?{...s,phase:"paused"}:s}
export function resumeSession(s:QuizSession):QuizSession{return s.phase==="paused"?{...s,phase:"running"}:s}
// A reattempt is always a new attempt with no old selections or marks.
export function restartSession(s:QuizSession,id:string,items=s.items,mode=s.mode,format=s.format):QuizSession{
 const {deadline:oldDeadline,durationSeconds,...rest}=s;void oldDeadline;return {...rest,...(durationSeconds&&mode==="exam"?{durationSeconds,deadline:Date.now()+durationSeconds*1000}:{}),id,items,mode,format,answers:items.map(()=>null),drafts:items.map(()=>null),marked:items.map(()=>false),index:0,phase:"running"};
}
function replace<T>(array:T[],index:number,value:T):T[]{const next=[...array];next[index]=value;return next}
export function gotoQuestion(s:QuizSession,index:number):QuizSession{return s.phase==="running"&&Number.isInteger(index)&&index>=0&&index<s.items.length?{...s,index}:s}
export function selectAnswer(s:QuizSession,value:number|null):QuizSession{
 if(s.phase!=="running"||(s.mode==="practice"&&s.answers[s.index]!==null)||(value!==null&&!s.items[s.index].order.includes(value)))return s;
 return s.mode==="exam"?{...s,answers:replace(s.answers,s.index,value)}:{...s,drafts:replace(s.drafts,s.index,value)};
}
export function submitPractice(s:QuizSession):QuizSession{
 if(s.phase!=="running"||s.mode!=="practice"||s.answers[s.index]!==null||s.drafts[s.index]===null)return s;
 return {...s,answers:replace(s.answers,s.index,s.drafts[s.index]),drafts:replace(s.drafts,s.index,null)};
}
export function toggleReview(s:QuizSession):QuizSession{return s.phase==="running"?{...s,marked:replace(s.marked,s.index,!s.marked[s.index])}:s}
export function finishSession(s:QuizSession):QuizSession{return s.phase==="running"?{...s,answers:s.answers.map(a=>a??SKIP),drafts:s.drafts.map(()=>null),phase:"done"}:s}
export function answerCount(s:QuizSession){return s.answers.filter(a=>a!==null&&a!==SKIP).length}


