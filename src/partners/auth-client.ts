"use client";
import {createClient,type SupabaseClient} from "@supabase/supabase-js";
let browserClient:SupabaseClient|undefined;
export function getAuthClient(){
 if(browserClient)return browserClient;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)throw new Error("Account service is temporarily unavailable.");
 return browserClient=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"pkce",storageKey:"oneshotgs-account-v1"}});
}
