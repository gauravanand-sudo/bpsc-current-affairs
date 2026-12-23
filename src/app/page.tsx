import Link from "next/link";
import type {Metadata} from "next";
import {tracks} from "@/traps/tracks";
export const metadata:Metadata={alternates:{canonical:"/"}};
export default function Home(){return <div className="home lean-home"><nav className="exam-rail" aria-label="Exam tracks">{tracks.map(t=>t.status==="available"&&t.href?<Link className="exam-active" href={t.href} key={t.id}>{t.name}</Link>:<span key={t.id} className="exam-planned" aria-label={t.name+" — planned"}>{t.name}</span>)}</nav><section className="featured-test"><div><h1><span>UPSC 2027 PRELIMS</span>The Trap Series</h1></div><Link className="featured-cta" href="/traps">Start Practising <span aria-hidden>→</span></Link></section></div>}
