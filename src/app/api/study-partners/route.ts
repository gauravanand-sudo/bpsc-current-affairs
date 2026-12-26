import type {NextRequest} from "next/server";
import {readPartnerInput,verifiedPartner,response,uuid} from "@/partners/server";
import {EXAMS,FOCUS,SLOTS,GOALS,ownKey,cleanSharedName} from "@/partners/options";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const preferredRegion="sin1";
export const maxDuration=20;
const actions=["list","join","leave","request","accept","decline","cancel","end","name"];
export async function POST(request:NextRequest){
 try{
  const body=await readPartnerInput(request);if(body.error)return body.error;const input=body.input;
  if(!actions.includes(input.action))return response({error:"Invalid action."},400);
  const action:string=input.action,payload:Record<string,unknown>={};
  if(action==="join"){
   if(input.adult!==true||!ownKey(EXAMS,input.exam)||!ownKey(FOCUS,input.focus)||!ownKey(SLOTS,input.slot)||!GOALS.some(v=>v===input.goal))return response({error:"Choose study preferences and confirm you are 18 or older."},400);
   Object.assign(payload,{adult:true,exam:input.exam,focus:input.focus,slot:input.slot,goal:input.goal});
  }else if(action==="name"){
   if(!Object.prototype.hasOwnProperty.call(input,"displayName"))return response({error:"Choose a name or use an alias."},400);
  }else if(action==="request"){
   if(typeof input.target!=="string"||!uuid.test(input.target))return response({error:"Invalid partner."},400);payload.target=input.target;
  }else if(["accept","decline","cancel","end"].includes(action)){
   if(typeof input.pairId!=="string"||!uuid.test(input.pairId))return response({error:"Invalid connection."},400);payload.pairId=input.pairId;
  }
  if((action==="join"||action==="name")&&Object.prototype.hasOwnProperty.call(input,"displayName")){
   const name=cleanSharedName(input.displayName);if(name===undefined)return response({error:"Enter a valid name, not contact information."},400);payload.displayName=name;
  }
  const auth=await verifiedPartner(request);if(auth.error)return auth.error;const {client,scope,secret,owner,authMs,userId}=auth;
  const start=performance.now();
  const {data,error}=await client.rpc("oneshotgs_study_partner_board_live",{p_scope:scope,p_secret:secret,p_owner:owner,p_user:userId,p_action:action,p_payload:payload});
  if(error||!data||typeof data!=="object")return response({error:"Study partners are temporarily unavailable. Please try again."},503);
  return response(data,200,"auth;dur="+authMs+", db;dur="+Math.round(performance.now()-start));
 }catch{console.error("Study partner request failed");return response({error:"Study partners are temporarily unavailable."},503)}
}
