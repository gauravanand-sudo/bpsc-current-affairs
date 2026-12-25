import {EXAMS,FOCUS,SLOTS,GOALS,ownKey,type Exam,type Focus,type Slot,type Goal} from "./options";
export const LANGUAGES={english:"English",hindi:"Hindi",bilingual:"English + Hindi"} as const;
export const STAGES={foundation:"Building basics",revision:"Revision",test:"Test practice"} as const;
export type Scope="preview"|"production";
export type AccountPlan={display_name:string;exam:Exam;focus:Focus;slot:Slot;goal:Goal;target_year:number;language:keyof typeof LANGUAGES;stage:keyof typeof STAGES};
export const PLAN_FIELDS="display_name,exam,focus,slot,goal,target_year,language,stage";
export function defaultPlan(exam:Exam):AccountPlan{return {display_name:"",exam,focus:"current-affairs",slot:"flexible",goal:25,target_year:2027,language:"bilingual",stage:"foundation"}}
export function cleanPlan(input:unknown):AccountPlan|null{
 if(!input||typeof input!=="object")return null;
 const p=input as Record<string,unknown>;
 if(typeof p.display_name!=="string"||p.display_name.trim().length>60||/[\u0000-\u001f\u007f]/.test(p.display_name)||!ownKey(EXAMS,p.exam)||!ownKey(FOCUS,p.focus)||!ownKey(SLOTS,p.slot)||!GOALS.some(x=>x===p.goal)||typeof p.target_year!=="number"||!Number.isInteger(p.target_year)||p.target_year<2027||p.target_year>2035||!ownKey(LANGUAGES,p.language)||!ownKey(STAGES,p.stage))return null;
 return {display_name:p.display_name.trim(),exam:p.exam,focus:p.focus,slot:p.slot,goal:p.goal as Goal,target_year:p.target_year,language:p.language,stage:p.stage};
}
export function initials(name:string){return Array.from(name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(n=>Array.from(n)[0]).join("").toUpperCase()).slice(0,2).join("")||"OS"}
export function summarizeStudy(study:unknown){
 const data=(study&&typeof study==="object"?study:{}) as {results?:Record<string,{attempts?:number;correct?:number;lastCorrect?:boolean}>;bookmarks?:unknown[]};
 let questions=0,attempts=0,correct=0,mistakes=0;
 for(const item of Object.values(data.results||{})){
  if(!item||!Number.isSafeInteger(item.attempts)||item.attempts!<=0||!Number.isSafeInteger(item.correct)||item.correct!<0||item.correct!>item.attempts!)continue;
  questions++;attempts+=item.attempts!;correct+=item.correct!;if(item.lastCorrect===false)mistakes++;
 }
 return {questions,attempts,accuracy:attempts?Math.round(correct/attempts*100):null,mistakes,bookmarks:new Set(Array.isArray(data.bookmarks)?data.bookmarks.filter(x=>typeof x==="string"):[]).size};
}
