import type {Question} from "./catalog";
export type Mode="practice"|"exam";
export type Filter="all"|"unattempted"|"mistakes"|"bookmarks";
export type Format=Filter|"retry-incorrect"|"retry-skipped";
export type SavedItem={id:string;order:number[]};
export type QuizSession={
 version:1;id:string;learnerId:string;mode:Mode;negative:boolean;filter:Filter;format:Format;topic:string;limit:string;
 items:SavedItem[];answers:number[];index:number;selected:number|null;phase:"running"|"done";
};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validUuid(v:unknown):v is string{return typeof v==="string"&&uuid.test(v)}
export function getLearnerId(){
 const key="oneshotgs:learner:v1";try{const existing=localStorage.getItem(key);if(validUuid(existing))return existing;const id=crypto.randomUUID();localStorage.setItem(key,id);return id}catch{return crypto.randomUUID()}
}
export function sessionKey(bankId:string,filter:Filter){return "oneshotgs:quiz-session:v1:"+bankId+":"+filter}
export function saveSession(key:string,session:QuizSession|null):boolean{
 try{if(session)sessionStorage.setItem(key,JSON.stringify(session));else sessionStorage.removeItem(key);return true}catch{return false}
}
export function readSession(key:string,questions:Question[],bpsc:boolean):QuizSession|null{
 try{
  const raw=sessionStorage.getItem(key);if(!raw)return null;const s=JSON.parse(raw) as QuizSession;
  const map=new Map(questions.map(q=>[q.id,q]));
  if(s.version!==1||!validUuid(s.id)||!validUuid(s.learnerId)||!["practice","exam"].includes(s.mode)||typeof s.negative!=="boolean"||
   !["all","unattempted","mistakes","bookmarks"].includes(s.filter)||!["all","unattempted","mistakes","bookmarks","retry-incorrect","retry-skipped"].includes(s.format)||typeof s.topic!=="string"||
   !["10","25","50","all"].includes(s.limit)||!["running","done"].includes(s.phase)||!Array.isArray(s.items)||s.items.length===0||s.items.length>questions.length||
   !Array.isArray(s.answers)||s.answers.length>s.items.length||!Number.isInteger(s.index)||s.index<0||s.index>=s.items.length||
   new Set(s.items.map(i=>i.id)).size!==s.items.length)return null;
  for(const item of s.items){
   const q=map.get(item.id);if(!q||!Array.isArray(item.order)||item.order.length!==q.options.length+(bpsc?1:0)||new Set(item.order).size!==item.order.length)return null;
   if(item.order.some(i=>!Number.isInteger(i)||(i===-1?!bpsc:i<0||i>=q.options.length)))return null;
  }
  if(!s.answers.every((answer,i)=>s.items[i].order.includes(answer)))return null;
  if(s.phase==="done"){if(s.answers.length!==s.items.length)return null}
  else{
   if(s.answers.length!==s.index&&!(s.mode==="practice"&&s.answers.length===s.index+1))return null;
   if(s.selected!==null&&!s.items[s.index].order.includes(s.selected))return null;
   if(s.answers.length===s.index+1&&s.selected!==s.answers[s.index])return null;
  }
  return s;
 }catch{return null}
}
