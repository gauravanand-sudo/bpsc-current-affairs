import Image from "next/image";
import Link from "next/link";
import {courses,coursePath,launchLabel,courseTelegram,telegramFor,type Course} from "./courses";
import {bpscPaths} from "./catalog";

export function TelegramAction({course,secondary=false}:{course?:Course;secondary?:boolean}){
 return <a className={secondary?"course-button course-button--outline":"course-button"} href={telegramFor(course)} target="_blank" rel="noopener noreferrer">Join {course&&course.track!=="72nd-mains"?"73rd BPSC ":""}Telegram <span aria-hidden="true">↗</span></a>
}

function CourseCard({course}:{course:Course}){
 return <Link className={"course-card "+(course.track==="72nd-mains"?"course-card--mains":"course-card--daily")} href={coursePath(course)}>
  <div className="course-card-top"><span>{course.tag}</span><span className="course-arrow" aria-hidden="true">↗</span></div>
  <h3>{course.name}</h3>
  <ul>{course.highlights.map(h=><li key={h}>{h}</li>)}</ul>
  <div className="course-card-bottom"><span>Planned start <time dateTime={course.launch}>{launchLabel(course)}</time></span><span className="course-card-link">Explore course <span aria-hidden="true">→</span></span></div>
 </Link>
}
export default function CourseHub(){
 return <div className="course-hub">
  <section className="course-hero" aria-labelledby="course-hero-title">
   <div className="course-hero-copy">
    <p className="course-kicker">BPSC · 2027 COURSE PROGRAMME</p>
    <h1 id="course-hero-title">Study with clarity.<br/><em>Revise with confidence.</em></h1>
    <p className="course-hero-lede">One integrated note system. Daily guidance. Concept testing that brings your knowledge back when you need it most.</p>
    <div className="course-actions"><TelegramAction/><a className="course-button course-button--outline" href="#course-catalogue">Explore courses <span aria-hidden="true">↓</span></a></div>
   </div>
   <div className="course-hero-image"><Image src="/images/courses/bpsc-study.webp" alt="An aspirant focused on her study notes at a desk" width={1200} height={800} sizes="(max-width: 760px) 100vw, 46vw" preload/></div>
  </section>
  <div className="course-resources" aria-label="Available now">
   <div><span className="course-resource-now"><span aria-hidden="true"></span> AVAILABLE NOW</span><strong>Keep practising while you wait.</strong></div>
   <div className="course-resource-links"><Link href={bpscPaths.prelims}>72nd Prelims MCQs <span aria-hidden="true">→</span></Link><Link href={bpscPaths.essay}>Essay PDF <span aria-hidden="true">→</span></Link></div>
  </div>
  <section className="course-catalogue" id="course-catalogue" aria-labelledby="course-catalogue-title">
   <header className="course-section-header"><div><h2 id="course-catalogue-title">Choose your course</h2><p>Five focused tracks. Planned launches after the 72nd Prelims.</p></div></header>
   <section id="72nd-mains" className="course-group" aria-labelledby="mains-group-title">
    <div className="course-group-heading"><h3 id="mains-group-title">72nd BPSC Mains</h3><span>Essay · GS I · GS II</span></div>
    <div className="course-grid course-grid--three">{courses.filter(c=>c.track==="72nd-mains").map(c=><CourseCard key={c.track+"/"+c.slug} course={c}/>)}</div>
   </section>
   <section id="73rd" className="course-group" aria-labelledby="next-group-title">
    <div className="course-group-heading"><h3 id="next-group-title">73rd BPSC</h3><a href={courseTelegram.bpsc73} target="_blank" rel="noopener noreferrer">Join 73rd Telegram ↗</a></div>
    <div className="course-grid course-grid--two">{courses.filter(c=>c.track!=="72nd-mains").map(c=><CourseCard key={c.track+"/"+c.slug} course={c}/>)}</div>
   </section>
   <p className="course-date-note">Launch dates are planned and may adjust if the exam schedule changes. Course materials and daily tasks will be released as each programme starts.</p>
  </section>
  <section className="course-method" aria-labelledby="course-method-title">
   <div className="course-method-image"><Image src="/images/courses/bpsc-method.webp" alt="Mind maps, recall cards and a revision calendar on a study desk" width={1000} height={667} sizes="(max-width: 760px) 100vw, 40vw"/></div>
   <div className="course-method-copy">
    <p className="course-kicker">THE ONESHOT METHOD</p><h2 id="course-method-title">Less searching.<br/>More remembering.</h2>
    <div className="course-method-items">
     <div><strong>One concise source</strong><p>Static + current + PYQ enrichment, with mind maps, memory cues and Bihar examples.</p></div>
     <div><strong>Know what to do every day</strong><p>Guided tasks and appropriate concept checks, then progressive timed practice.</p></div>
     <div><strong>Revise when it matters</strong><p>Active recall, spaced reviews (for example Day 1, 3 and 7) and error-driven re-tests instead of endless rereading.</p></div>
     <div><strong>Smarter priorities, not guesses</strong><p>Planned AI-assisted syllabus and PYQ trend analysis to identify areas worth revising. No guaranteed exam predictions.</p></div>
    </div>
   </div>
  </section>
  <section className="course-join"><div><h2>Start with a community, not a pile of books.</h2><p>Join for launch announcements, daily task updates and new resources.</p></div><TelegramAction/></section>
 </div>
}
