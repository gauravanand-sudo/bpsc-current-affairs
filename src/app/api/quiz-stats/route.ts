import {createHmac,createHash} from "node:crypto";
import {createClient} from "@supabase/supabase-js";
import {NextResponse} from "next/server";
import {allQuestions,getSubject,chapterQuestions} from "@/traps/catalog";
import {parseLearningBank} from "@/learning/banks";
import {getBpscQuiz} from "@/bpsc/quiz-catalog";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const formats=["all","unattempted","mistakes","bookmarks","due","retry-incorrect","retry-skipped"];
const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
const headers={"Cache-Control":"no-store, max-age=0"};
function json(body:object,status=200){return NextResponse.json(body,{status,headers})}
function bank(id:string){
 if(id.startsWith("learning:"))return parseLearningBank(id);
 if(id.startsWith("bpsc:")){const result=getBpscQuiz(id.slice(5));return result?{bpsc:true,questions:result.questions}:null}
 if(id==="upsc:revision")return {bpsc:false,questions:allQuestions};
 const [prefix,subject,chapter,...rest]=id.split(":");
 if(prefix!=="upsc"||!subject||!chapter||rest.length)return null;
 const s=getSubject(subject);return s?{bpsc:false,questions:chapterQuestions(s,chapter)}:null;
}
type Answer={questionId:string;selected:number};
export async function POST(request:Request){
 try{
 const origin=request.headers.get("origin"),host=request.headers.get("host");
 if(request.headers.get("sec-fetch-site")==="cross-site"||(origin&&new URL(origin).host!==host))return json({error:"Invalid origin"},403);
 if(!request.headers.get("content-type")?.startsWith("application/json")||Number(request.headers.get("content-length")??0)>300000)return json({error:"Invalid request"},400);
 const raw=await request.text();if(raw.length>300000)return json({error:"Invalid request"},400);
 let payload;try{payload=JSON.parse(raw)}catch{return json({error:"Invalid request"},400)}
 if(!payload||typeof payload!=="object")return json({error:"Invalid request"},400);
 const {bankId,learnerId,action,mode,negative,topic,format,answers}=payload;
 if(typeof bankId!=="string"||bankId.length>120||typeof learnerId!=="string"||!uuid.test(learnerId)||
  !["answer","finish"].includes(action)||!["practice","exam"].includes(mode)||(action==="answer"&&mode!=="practice")||
  typeof negative!=="boolean"||typeof topic!=="string"||topic.length>160||!formats.includes(format)||
  !Array.isArray(answers)||!answers.length||answers.length>2000||(action==="answer"&&answers.length!==1))return json({error:"Invalid test"},400);
 const found=bank(bankId);if(!found||!found.questions.length)return json({error:"Invalid test"},400);
 const eligible=found.questions.filter(q=>topic==="all"||q.topic===topic),map=new Map(eligible.map(q=>[q.id,q]));
 if(answers.length>eligible.length)return json({error:"Invalid questions"},400);
 if(action==="finish"&&format==="all"&&(!found.bpsc?answers.length!==eligible.length:![10,25,50,eligible.length].includes(answers.length)))return json({error:"Invalid test length"},400);
 const ids=new Set<string>();
 const secret=process.env.ONESHOTGS_QUIZ_STATS_SECRET,url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!secret||!url||!key)return json({error:"Community stats unavailable"},503);
 const scope=process.env.VERCEL_ENV==="production"?"production":"preview";
 let units=0;const responses:{question_id:string;seen_key:string|null;correct:boolean|null}[]=[];
 for(const a of answers as Answer[]){
  if(!a||typeof a.questionId!=="string"||!Number.isInteger(a.selected)||ids.has(a.questionId))return json({error:"Invalid answer"},400);
  const q=map.get(a.questionId);if(!q||(a.selected!==-1&&(a.selected<0||a.selected>=q.options.length)))return json({error:"Invalid answer"},400);
  ids.add(a.questionId);
  const skipped=a.selected===-1,correct=!skipped&&a.selected===q.answer;
  if(!skipped)units+=correct?(found.bpsc?3:6):(mode==="exam"&&negative?(found.bpsc?-1:-2):0);
  responses.push({question_id:q.id,seen_key:skipped?null:createHmac("sha256",secret).update(JSON.stringify([scope,q.id,learnerId])).digest("hex"),correct:skipped?null:correct});
 }
 const testKey=action==="finish"?hash(JSON.stringify([bankId,mode,mode==="exam"&&negative,topic,format,answers.length,answers.map((a:Answer)=>a.questionId+":"+map.get(a.questionId)?.answer).sort()])):null;
 const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const {data,error}=await client.rpc("oneshotgs_record_quiz_stats",{p_scope:scope,p_secret:secret,p_responses:responses,p_test_key:testKey,p_score_units:action==="finish"?units:null});
 if(error||!data||typeof data!=="object"||!data.counts)return json({error:"Community stats unavailable"},503);
 return json({counts:data.counts,highestScore:action==="finish"&&Number.isFinite(data.highestUnits)?Number(data.highestUnits)/3:null});
 }catch{return json({error:"Community stats unavailable"},503)}
}


