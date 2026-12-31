import Image from "next/image";
import Link from "next/link";
import {courseTelegram,courses,coursePath,launchLabel} from "@/bpsc/courses";

export default function AcademyLanding(){
 const essay=courses[0],prelims=courses.find(c=>c.track==="73rd-prelims")!,mains=courses.find(c=>c.track==="73rd-mains")!;
 return <div className="academy-page academy-home">
  <section className="academy-hero academy-home-hero">
   <div className="academy-hero-copy"><p className="academy-eyebrow">ONESHOT GS · UPSC &amp; BPSC</p><h1>Prepare for your next civil services exam.</h1><p>Integrated study material, exam-specific practice and disciplined daily preparation. Choose the programme that matches your target.</p><div className="academy-actions"><Link className="academy-btn academy-btn-primary" href="/bpsc">Explore BPSC courses →</Link><Link className="academy-btn academy-btn-light" href="/upsc">UPSC 2027 →</Link></div></div>
   <div className="academy-hero-art"><Image src="/images/courses/bpsc-study.webp" alt="Civil services aspirant studying and revising" width={1200} height={800} sizes="(max-width: 760px) 100vw, 44vw" preload/></div>
  </section>
  <section className="academy-section academy-programme-entry">
   <div className="academy-section-heading"><h2>Choose your exam</h2><p>Programmes and practice tailored to the examination.</p></div>
   <div className="academy-exam-columns">
    <article className="academy-exam-card"><div className="academy-exam-card-top"><span className="academy-subtle-label">BPSC 2027</span><span className="academy-status">Upcoming batches</span></div><h3>72nd Mains &amp; 73rd BPSC</h3><p>Essay 300, GS I, GS II, and daily guided Prelims and Mains preparation.</p><div className="academy-mini-list"><Link href={coursePath(essay)}><strong>72nd Mains · Essay 300</strong><span>{launchLabel(essay)} →</span></Link><Link href={coursePath(prelims)}><strong>73rd Prelims · Daily Guided</strong><span>{launchLabel(prelims)} →</span></Link><Link href={coursePath(mains)}><strong>73rd Mains · Daily Guided</strong><span>Explore →</span></Link></div><Link className="academy-btn academy-btn-navy" href="/bpsc#course-catalogue">View all 5 BPSC programmes →</Link></article>
    <article className="academy-exam-card"><div className="academy-exam-card-top"><span className="academy-subtle-label">UPSC CSE 2027</span><span className="academy-status academy-status-live">Practice available</span></div><h3>UPSC Prelims 2027</h3><p>Conceptual MCQs, mistake-based revision and planned integrated notes for focused preparation.</p><div className="academy-mini-list"><Link href="/traps"><strong>Prelims Trap Series</strong><span>Start practice →</span></Link><Link href="/traps/revision"><strong>Revision &amp; bookmarks</strong><span>Continue →</span></Link><Link href="/upsc"><strong>Enriched Notes</strong><span>5 Jan 2027 →</span></Link></div><Link className="academy-btn academy-btn-navy" href="/upsc">Explore UPSC →</Link></article>
   </div>
  </section>
  <section id="free-resources" className="academy-section academy-home-resources"><div><h2>Start preparing today</h2><p>Free practice resources, PDFs and your personal Study Desk.</p></div><div className="academy-actions"><Link className="academy-btn academy-btn-outline" href="/bpsc/72nd-prelims-mcq">BPSC MCQ banks →</Link><Link className="academy-btn academy-btn-outline" href="/traps">UPSC practice →</Link><Link className="academy-btn academy-btn-outline" href="/study">Study Desk →</Link></div></section>
  <section className="academy-bottom-cta"><div><h2>Get the next batch announcement.</h2><p>Join the OneShot GS Telegram community for updates and resources.</p></div><a className="academy-btn academy-btn-primary" href={courseTelegram.general} target="_blank" rel="noopener noreferrer">Join Telegram ↗</a></section>
 </div>
}
