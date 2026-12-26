import {createHmac} from "node:crypto";
import {createClient} from "@supabase/supabase-js";
import {NextResponse,type NextRequest} from "next/server";
export const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const response=(data:object,status=200,timing?:string)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store, max-age=0","Vary":"Authorization",...(timing?{"Server-Timing":timing}:{})}});
export async function readPartnerInput(request:NextRequest){
 const origin=request.headers.get("origin"),host=request.headers.get("host");
 if(request.headers.get("sec-fetch-site")==="cross-site"||!origin||new URL(origin).host!==host)return {error:response({error:"Invalid origin."},403)} as const;
 if(!request.headers.get("content-type")?.startsWith("application/json")||Number(request.headers.get("content-length")??0)>8192)return {error:response({error:"Invalid request."},400)} as const;
 const raw=await request.text();if(raw.length>8192)return {error:response({error:"Invalid request."},400)} as const;
 try{const input=JSON.parse(raw);if(!input||typeof input!=="object"||Array.isArray(input))throw new Error("Invalid body");return {input} as const}catch{return {error:response({error:"Invalid request."},400)} as const}
}
export async function verifiedPartner(request:NextRequest){
 const authorization=request.headers.get("authorization");
 if(!authorization||!/^Bearer [A-Za-z0-9._-]{40,8000}$/.test(authorization))return {error:response({error:"Sign in to continue."},401)} as const;
 const token=authorization.slice(7);
 const secret=process.env.ONESHOTGS_QUIZ_STATS_SECRET,url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!secret||!url||!key)return {error:response({error:"Study partners are temporarily unavailable."},503)} as const;
 const scope=process.env.VERCEL_ENV==="production"?"production-account":"preview-account";
 const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const start=performance.now();
 const {data:{user},error:authError}=await client.auth.getUser(token);
 const authMs=Math.round(performance.now()-start);
 // Network and infrastructure errors must never force a user to log in again.
 if(authError){const status=authError.status;const invalid=status===400||status===401||status===403;return {error:response({error:invalid?"Your session has expired. Sign in again.":"Could not verify your session. Please retry."},invalid?401:503)} as const}
 if(!user||user.is_anonymous||!user.email||!user.email_confirmed_at)return {error:response({error:"Sign in with a verified account."},401)} as const;
 const owner=createHmac("sha256",secret).update(JSON.stringify(["study-partner:account:v1",scope,user.id])).digest("hex");
 return {client,scope,secret,owner,authMs,userId:user.id} as const;
}
