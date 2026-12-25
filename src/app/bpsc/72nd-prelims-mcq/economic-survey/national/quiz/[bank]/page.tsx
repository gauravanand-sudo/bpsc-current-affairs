import {bpscQuizParams} from "@/bpsc/catalog";
import BpscQuizPage,{bpscQuizMetadata,type BpscQuizProps} from "@/bpsc/BpscQuizPage";
const sectionId="surveyNational" as const;
export const dynamicParams=false;
export function generateStaticParams(){return bpscQuizParams(sectionId)}
export async function generateMetadata({params}:BpscQuizProps){return bpscQuizMetadata((await params).bank,sectionId)}
export default async function Page({params}:BpscQuizProps){return <BpscQuizPage bank={(await params).bank} sectionId={sectionId}/>}
