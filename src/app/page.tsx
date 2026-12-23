import Link from "next/link";
import type {Metadata} from "next";
export const metadata:Metadata={alternates:{canonical:"/"}};
export default function Home(){return <div className="home"><section className="home-section"><div><p className="section-index">01 / PRACTICE</p><h1>The Trap Series</h1><p className="home-desc">Free, challenging UPSC-style MCQs.</p></div><Link className="action-link" href="/traps">Start Practising <span aria-hidden>→</span></Link></section><section className="home-section"><div><p className="section-index">02 / STUDY MATERIAL</p><h2>Static + Current + 100 Tests Enriched Notes</h2></div><span className="coming-date">Coming on 5th Jan</span></section></div>}
