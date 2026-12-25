import {notFound,redirect} from "next/navigation";
import {bpscQuizIds,bpscQuizPath,isBpscQuizId} from "@/bpsc/catalog";
export const dynamicParams=false;
export function generateStaticParams(){return bpscQuizIds.map(bank=>({bank}))}
export default async function LegacyQuiz({params}:{params:Promise<{bank:string}>}){const {bank}=await params;if(!isBpscQuizId(bank))notFound();redirect(bpscQuizPath(bank))}
