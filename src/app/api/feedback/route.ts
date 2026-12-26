import {questionIndex} from "@/learning/banks";
import {json,learningServer,readLearningRequest} from "@/learning/server";
export const preferredRegion="sin1";
export async function POST(request:Request){
 const p=await readLearningRequest(request);if(!p)return json({error:"Invalid request"},400);
 const {questionId,reason,detail}=p;
 if(typeof questionId!=="string"||typeof detail!=="string"||detail.length>800||!(questionId?["wrong_answer","unclear","outdated","other"]:["general","technical","account"]).includes(reason)||(!questionId&&!detail.trim()))return json({error:"Invalid feedback"},400);
 if(questionId&&!questionIndex().some(q=>q.id===questionId))return json({error:"Unknown question"},400);
 const s=learningServer(p.learnerId);if(!s)return json({error:"Unavailable"},503);
 const {error}=await s.client.rpc("oneshotgs_submit_feedback",{p_scope:s.scope,p_secret:s.secret,p_owner:s.owner,p_question:questionId||null,p_reason:reason,p_detail:detail.trim()});
 return error?json({error:"Unable to submit feedback"},429):json({ok:true});
}
