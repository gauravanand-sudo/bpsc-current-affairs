import Link from "next/link";
import ExamHub from "@/components/ExamHub";
import {bpscMetadata} from "@/bpsc/BpscSection";
import {bpscPaths} from "@/bpsc/catalog";
export const metadata=bpscMetadata("home");
export default function Page(){return <ExamHub selected="bpsc" single><section className="featured-test"><h1><span>72ND BPSC PRELIMS</span>MCQ Practice</h1><Link className="featured-cta" href={bpscPaths.prelims}>Explore MCQs <span aria-hidden>→</span></Link></section></ExamHub>}
