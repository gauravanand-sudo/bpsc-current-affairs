import {EXAMS,ownKey,type Exam} from "./options";
export const AUTH_ORIGIN="https://www.oneshotgs.com";
export const OAUTH_PENDING="oneshotgs-oauth-pending";
export const AUTH_PATHS=["/partner","/profile","/partner/chat"] as const;
export type AuthPath=typeof AUTH_PATHS[number];
export type PendingAuth={destination:AuthPath;exam:Exam;at:number};
export function parsePending(raw:string|null,now=Date.now()):PendingAuth|null{
 try{const p=JSON.parse(raw||"null");if(!p||!ownKey(EXAMS,p.exam)||typeof p.at!=="number"||!Number.isFinite(p.at)||p.at>now+1000||now-p.at>20*60*1000)return null;
 return {exam:p.exam,destination:AUTH_PATHS.includes(p.destination)?p.destination:"/partner",at:p.at};
 }catch{return null}
}
export function canonicalAccountURL(host:string|null,path:AuthPath,query:Record<string,string|undefined>){
 if(host?.toLowerCase()!=="oneshotgs.com")return null;
 const url=new URL(path,AUTH_ORIGIN);
 for(const [key,value] of Object.entries(query))if(value!==undefined&&["exam","code","error","error_code","error_description"].includes(key))url.searchParams.set(key,value);
 return url.toString();
}
