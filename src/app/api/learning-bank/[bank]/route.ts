import {NextResponse} from "next/server";
import {getBpscQuiz} from "@/bpsc/quiz-catalog";
import {parseLearningBank} from "@/learning/banks";
export async function GET(_request:Request,{params}:{params:Promise<{bank:string}>}){
 const {bank}=await params;const found=bank.startsWith("bpsc:")?getBpscQuiz(bank.slice(5)):parseLearningBank(bank);
 if(!found)return NextResponse.json({error:"Unknown bank"},{status:404});
 return NextResponse.json({questions:found.questions},{headers:{"Cache-Control":"public, max-age=300, s-maxage=600, stale-while-revalidate=86400"}});
}
