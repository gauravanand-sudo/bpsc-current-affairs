import Link from "next/link";
import type {Metadata} from "next";
import ExamHub from "@/components/ExamHub";
export const metadata:Metadata={alternates:{canonical:"/"}};
export default function Home(){return <ExamHub selected="upsc"><section className="featured-test"><h1><span>UPSC 2027 PRELIMS</span>The Trap Series</h1><Link className="featured-cta" href="/traps">Start Practising <span aria-hidden>→</span></Link></section><section className="featured-test featured-notes"><h2><span>UPSC 2027 PRELIMS</span>Static + Current + 100 Tests Enriched Notes</h2><div className="notes-actions"><a className="featured-cta telegram-cta" href="https://t.me/+VYK8tsnky4piODNl" target="_blank" rel="noopener noreferrer">Visit Telegram <span aria-hidden="true">↗</span></a><span className="notes-release">Coming on 5th Jan</span></div></section></ExamHub>}
