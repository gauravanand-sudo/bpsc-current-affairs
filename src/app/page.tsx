import Link from "next/link";
import type {Metadata} from "next";
import {tracks} from "@/traps/tracks";
export const metadata:Metadata={alternates:{canonical:"/"}};
export default function Home(){return <div className="home lean-home"><nav className="exam-rail" aria-label="Exam tracks">{tracks.map(t=>t.status==="available"&&t.href?<Link className="exam-active" href={t.href} key={t.id}>{t.name}</Link>:<span key={t.id} className="exam-planned" aria-label={t.name+" — planned"}>{t.name}</span>)}</nav><div className="featured-grid"><section className="featured-test"><h1><span>UPSC 2027 PRELIMS</span>The Trap Series</h1><Link className="featured-cta" href="/traps">Start Practising <span aria-hidden>→</span></Link></section><section className="featured-test featured-notes"><h2><span>UPSC 2027 PRELIMS</span>Static + Current + 100 Tests Enriched Notes</h2><span className="feature-date">Coming on 5th Jan</span></section></div></div>}
