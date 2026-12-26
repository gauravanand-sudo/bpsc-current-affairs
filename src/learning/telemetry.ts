import {getLearnerId} from "../traps/quiz-session";
export function keepCampaign(){try{if(new URLSearchParams(window.location.search).get("utm_source")==="telegram")sessionStorage.setItem("oneshotgs:campaign","telegram")}catch{}}
export type LearningEvent="desk_view"|"bank_view"|"quiz_start"|"question_submitted"|"quiz_completed"|"quiz_paused"|"resume_succeeded"|"mistakes_retried"|"share"|"report_question";
export function trackEvent(event:LearningEvent,bankId="",nonce=""){
 if(typeof window==="undefined")return;
 // No answers, chat text, email or account ID. A first-party pseudonymous browser ID is HMACed server-side.
 try{keepCampaign();const campaign=sessionStorage.getItem("oneshotgs:campaign")==="telegram"?"telegram":"direct";void fetch("/api/learning-events",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({event,bankId,nonce,learnerId:getLearnerId(),campaign}),keepalive:true}).catch(()=>{});}catch{}
}
