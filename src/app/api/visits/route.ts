import {createClient} from "@supabase/supabase-js";
import {NextResponse} from "next/server";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const headers={"Cache-Control":"no-store, max-age=0"};
function json(body:object,status=200){return NextResponse.json(body,{status,headers})}

export async function POST(request:Request){
 const origin=request.headers.get("origin"),host=request.headers.get("host");
 try{if(request.headers.get("sec-fetch-site")==="cross-site"||(origin&&new URL(origin).host!==host))return json({error:"Invalid origin"},403)}catch{return json({error:"Invalid origin"},403)}
 if(!request.headers.get("content-type")?.startsWith("application/json")||Number(request.headers.get("content-length")??0)>256)return json({error:"Invalid request"},400);
 let sessionId:unknown;
 try{const payload=await request.json();sessionId=payload?.sessionId}catch{return json({error:"Invalid request"},400)}
 if(typeof sessionId!=="string"||!uuid.test(sessionId))return json({error:"Invalid session"},400);
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return json({error:"Visitor counter unavailable"},503);
 try{
  const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const scope=process.env.VERCEL_ENV==="production"?"production":"preview";
  const {data,error}=await client.rpc("oneshotgs_record_visit",{p_scope:scope,p_visit_id:sessionId});
  if(error||!Array.isArray(data)||data.length!==1)return json({error:"Visitor counter unavailable"},503);
  const online=Number(data[0].online_count),total=Number(data[0].total_count);
  if(!Number.isSafeInteger(online)||!Number.isSafeInteger(total)||online<0||total<0)return json({error:"Visitor counter unavailable"},503);
  return json({online,total});
 }catch{return json({error:"Visitor counter unavailable"},503)}
}
