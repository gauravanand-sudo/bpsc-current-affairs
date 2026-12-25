import {createHmac,randomBytes} from "node:crypto";
import {createClient} from "@supabase/supabase-js";
import {NextResponse,type NextRequest} from "next/server";
import {EXAMS,FOCUS,SLOTS,GOALS,CHECKINS,EMPTY_BOARD,ownKey} from "@/partners/options";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const COOKIE="__Host-oneshotgs-partner";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const headers={"Cache-Control":"no-store, max-age=0"};
const response=(data:object,status=200)=>NextResponse.json(data,{status,headers});
const actions=["list","join","leave","request","accept","decline","cancel","end","checkin"];
export async function POST(request:NextRequest){
 try{
  const origin=request.headers.get("origin"),host=request.headers.get("host");
  if(request.headers.get("sec-fetch-site")==="cross-site"||!origin||new URL(origin).host!==host)return response({error:"Invalid origin."},403);
  if(!request.headers.get("content-type")?.startsWith("application/json")||Number(request.headers.get("content-length")??0)>2048)return response({error:"Invalid request."},400);
  const raw=await request.text();if(raw.length>2048)return response({error:"Invalid request."},400);
  const input=JSON.parse(raw);if(!input||typeof input!=="object"||!actions.includes(input.action))return response({error:"Invalid action."},400);
  const action:string=input.action,payload:Record<string,unknown>={};
  if(action==="join"){
   if(input.adult!==true||!ownKey(EXAMS,input.exam)||!ownKey(FOCUS,input.focus)||!ownKey(SLOTS,input.slot)||!GOALS.some(v=>v===input.goal))return response({error:"Choose study preferences and confirm you are 18 or older."},400);
   Object.assign(payload,{adult:true,exam:input.exam,focus:input.focus,slot:input.slot,goal:input.goal});
  }else if(action==="request"){
   if(typeof input.target!=="string"||!uuid.test(input.target))return response({error:"Invalid partner."},400);payload.target=input.target;
  }else if(["accept","decline","cancel","end","checkin"].includes(action)){
   if(typeof input.pairId!=="string"||!uuid.test(input.pairId))return response({error:"Invalid connection."},400);payload.pairId=input.pairId;
   if(action==="checkin"){if(!ownKey(CHECKINS,input.status))return response({error:"Invalid check-in."},400);payload.status=input.status}
  }
  let token=request.cookies.get(COOKIE)?.value;const valid=typeof token==="string"&&/^[A-Za-z0-9_-]{43}$/.test(token);
  if(!valid){if(action!=="join")return response(EMPTY_BOARD);token=randomBytes(32).toString("base64url")}
  const secret=process.env.ONESHOTGS_QUIZ_STATS_SECRET,url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!secret||!url||!key)return response({error:"Study partners are temporarily unavailable."},503);
  const scope=process.env.VERCEL_ENV==="production"?"production":"preview";
  const owner=createHmac("sha256",secret).update(JSON.stringify(["study-partner:v1",scope,token])).digest("hex");
  const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data,error}=await client.rpc("oneshotgs_study_partner_board",{p_scope:scope,p_secret:secret,p_owner:owner,p_action:action,p_payload:payload});
  if(error||!data||typeof data!=="object")return response({error:"Study partners are temporarily unavailable. Please try again."},503);
  const res=response(data);
  if(action==="leave")res.cookies.set(COOKIE,"",{path:"/",maxAge:0,httpOnly:true,secure:true,sameSite:"lax"});
  else if(data.me)res.cookies.set(COOKIE,token!,{path:"/",maxAge:30*24*3600,httpOnly:true,secure:true,sameSite:"lax"});
  return res;
 }catch{return response({error:"Study partners are temporarily unavailable."},503)}
}
