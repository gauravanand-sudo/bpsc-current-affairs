import {json,learningServer,readLearningRequest} from "@/learning/server";
export const preferredRegion="sin1";
const events=["desk_view","bank_view","quiz_start","question_submitted","quiz_completed","quiz_paused","resume_succeeded","mistakes_retried","share","report_question"];
export async function POST(request:Request){
 const p=await readLearningRequest(request);if(!p)return json({error:"Invalid request"},400);
 if(!events.includes(p.event)||typeof p.bankId!=="string"||p.bankId.length>120||!/^[a-zA-Z0-9:_-]*$/.test(p.bankId)||typeof p.nonce!=="string"||p.nonce.length>150||!/^[a-zA-Z0-9:_-]*$/.test(p.nonce)||!["telegram","direct"].includes(p.campaign))return json({error:"Invalid event"},400);
 const s=learningServer(p.learnerId);if(!s)return json({error:"Unavailable"},503);
 const {error}=await s.client.rpc("oneshotgs_record_learning_event",{p_scope:s.scope,p_secret:s.secret,p_owner:s.owner,p_event:p.event,p_bank:p.bankId,p_nonce:p.nonce,p_campaign:p.campaign});
 return error?json({error:"Unavailable"},503):json({ok:true});
}
