import type {NextRequest} from "next/server";
import {readPartnerInput,verifiedPartner,response,uuid} from "@/partners/server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const preferredRegion="sin1";
export const maxDuration=20;
const cursor=/^[0-9]{1,18}$/;
export async function POST(request:NextRequest){
 try{
  const body=await readPartnerInput(request);if(body.error)return body.error;const input=body.input;
  const action=input.action;if(!["list","older","send","report"].includes(action))return response({error:"Invalid action."},400);
  const payload:Record<string,unknown>={};
  if(action!=="list"){
   if(typeof input.roomId!=="string"||!uuid.test(input.roomId))return response({error:"Invalid room."},400);
   payload.roomId=input.roomId;
  }
  if(action==="send"){
   if(typeof input.body!=="string"||!input.body.trim()||Array.from(input.body.trim()).length>500||typeof input.clientId!=="string"||!uuid.test(input.clientId))return response({error:"Write a message of up to 500 characters."},400);
   payload.body=input.body.trim();payload.clientId=input.clientId;
  }else if(action==="older"){
   if(typeof input.before!=="string"||!cursor.test(input.before))return response({error:"Invalid message cursor."},400);payload.before=input.before;
  }else if(action==="report"){
   if(!["spam","harassment","unsafe","other"].includes(input.reason))return response({error:"Choose a report reason."},400);payload.reason=input.reason;
   if(input.messageId!==undefined){if(typeof input.messageId!=="string"||!cursor.test(input.messageId))return response({error:"Invalid reported message."},400);payload.messageId=input.messageId}
  }
  const auth=await verifiedPartner(request);if(auth.error)return auth.error;const {client,scope,secret,owner,authMs,userId}=auth;
  const start=performance.now();
  const {data,error}=await client.rpc("oneshotgs_study_partner_chat_live",{p_scope:scope,p_secret:secret,p_owner:owner,p_user:userId,p_action:action,p_payload:payload});
  if(error||!data||typeof data!=="object")return response({error:"Chat is temporarily unavailable. Try again."},503);
  return response(data,200,"auth;dur="+authMs+", db;dur="+Math.round(performance.now()-start));
 }catch{console.error("Study partner chat request failed");return response({error:"Chat is temporarily unavailable. Try again."},503)}
}
