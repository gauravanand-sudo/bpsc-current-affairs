import {createClient} from "@supabase/supabase-js";
import {createHmac} from "node:crypto";
import {NextResponse} from "next/server";
export const json=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"no-store"}});
export async function readLearningRequest(request:Request){
 try{const origin=request.headers.get("origin");if(request.headers.get("sec-fetch-site")==="cross-site"||!origin||new URL(origin).host!==request.headers.get("host"))return null;
 if(!request.headers.get("content-type")?.startsWith("application/json")||Number(request.headers.get("content-length")||0)>5000)return null;
 const raw=await request.text();if(raw.length>5000)return null;const p=JSON.parse(raw);if(!p||typeof p!=="object"||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(p.learnerId)))return null;return p}catch{return null}
}
export function learningServer(learnerId:string){
 const secret=process.env.ONESHOTGS_QUIZ_STATS_SECRET,url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!secret||!url||!key)return null;
 const scope=process.env.VERCEL_ENV==="production"?"production":"preview";
 const owner=createHmac("sha256",secret).update(JSON.stringify(["learning:v1",scope,learnerId])).digest("hex");
 return {secret,scope,owner,client:createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})};
}
