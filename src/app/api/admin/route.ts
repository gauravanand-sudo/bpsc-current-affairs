import {type NextRequest} from "next/server";
import {verifiedPartner,readPartnerInput,response} from "@/partners/server";
export const preferredRegion="sin1";
export async function POST(request:NextRequest){
 const parsed=await readPartnerInput(request);if("error" in parsed)return parsed.error;
 const auth=await verifiedPartner(request);if("error" in auth)return auth.error;
 const {action,id,status}=parsed.input;
 if(!["list","feedback","moderation"].includes(action)||typeof id!=="string"||id.length>60||typeof status!=="string"||(action!=="list"&&!["resolved","dismissed"].includes(status)))return response({error:"Invalid action"},400);
 // The private RPC checks the verified user ID against current auth.users app_metadata,
 // so even a stale JWT or forged user metadata cannot grant access.
 const {data,error}=await auth.client.rpc("oneshotgs_operator_action",{p_scope:auth.scope==="production-account"?"production":"preview",p_secret:auth.secret,p_user:auth.userId,p_action:action,p_id:id,p_status:status});
 return error?response({error:"Operator access required."},403):response(data);
}
