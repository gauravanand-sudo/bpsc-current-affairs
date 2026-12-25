import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {bpscQuizIds,bpscQuizPath,bpscPaths} from "@/bpsc/catalog";
import {getBpscQuiz} from "@/bpsc/quiz-catalog";
import QuizEngine from "@/traps/QuizEngine";
type Props={params:Promise<{bank:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return bpscQuizIds.map(bank=>({bank}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {bank}=await params;const quiz=getBpscQuiz(bank);
 return quiz?{title:quiz.pdf.title+" — BPSC MCQ Practice",description:quiz.pdf.questions+" interactive MCQs with answers for 72nd BPSC Prelims.",alternates:{canonical:bpscQuizPath(quiz.id)}}:{};
}
export default async function QuizPage({params}:Props){
 const {bank}=await params;const quiz=getBpscQuiz(bank);if(!quiz)notFound();
 return <div className="content"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href={bpscPaths.home}>BPSC</Link> / <Link href={bpscPaths.prelims}>72nd Prelims MCQ</Link> / <Link href={quiz.sectionPath}>{quiz.section.title}</Link> / Quiz</nav><h1 className="page-title">{quiz.pdf.title}</h1><p className="lede">Answer keys and available explanations follow the supplied PDF. Practice scoring: +1 for correct, optional −⅓ for wrong, zero for skipped.</p><QuizEngine questions={quiz.questions} title={quiz.pdf.title} variant="bpsc"/></div>;
}
