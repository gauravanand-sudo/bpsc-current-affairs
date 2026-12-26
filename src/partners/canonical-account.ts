import {headers} from "next/headers";
import {redirect} from "next/navigation";
import {canonicalAccountURL,type AuthPath} from "./auth-flow";
export async function ensureCanonicalAccount(path:AuthPath,query:Record<string,string|undefined>){
 const h=await headers();
 const url=canonicalAccountURL(h.get("host"),path,query);
 if(url)redirect(url);
}
