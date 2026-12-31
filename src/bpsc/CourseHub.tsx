import Image from "next/image";
import Link from "next/link";
import {courses,coursePath,launchLabel,courseTelegram,telegramFor,type Course} from "./courses";
import {programmeContent,officialCalendar} from "./ProgrammeContent";
import {bpscPaths} from "./catalog";

export function TelegramAction({course,secondary=false,label}:{course?:Course;secondary?:boolean;label?:string}){
 return <a className={"academy-btn "+(secondary?"academy-btn-outline":"academy-btn-primary")} href={telegramFor(course)} target="_blank" rel="noopener noreferrer">{label??(course&&course.track!=="72nd-mains"?"Join 73rd BPSC Telegram":"Join Telegram")} <span aria-hidden="true">↗</span></a>
}
function ProgrammeRow({course}:{course:Course}){
 const detail=programmeContent(course);
 return <article className="academy-programme-row">
  <div className="academy-programme-title"><p>{detail.paper}</p><h3><Link href={coursePath(course)}>{course.name}</Link></h3></div>
  <ul>{course.highlights.map(h=><li key={h}>{h}</li>)}</ul>
  <div className="academy-date"><span>Planned start</span><time dateTime={course.launch}>{launchLabel(course)}</time></div>
  <Link className="academy-btn academy-btn-navy" href={coursePath(course)}>View course →</Link>
 </article>
}
export function MaterialsPreview(){
 return <section className="academy-section academy-materials" aria-labelledby="materials-title">
   <div className="academy-section-heading"><h2 id="materials-title">See the OneShot GS material for yourself</h2><p>Actual pages from resources already available on the website.</p></div>
   <div className="academy-sample-grid">
     <Link className="academy-sample" href={bpscPaths.essay}><div className="academy-sample-image"><Image src="/images/courses/essay-map.webp" alt="Actual Essay Hackbook page showing a ten-dimension idea map" width={750} height={1061} sizes="(max-width: 760px) 90vw, 320px"/></div><div><span className="academy-subtle-label">MAINS · 18-page extract</span><h3>Essay 300 Hackbook</h3><p>Learn to build an argument with a visual idea map.</p><strong>Open free sample →</strong></div></Link>
     <Link className="academy-sample" href={bpscPaths.previousExams}><div className="academy-sample-image"><Image src="/images/courses/mcq-preview.webp" alt="Actual previous-exam MCQ compilation, with answers and enrichment" width={750} height={1061} sizes="(max-width: 760px) 90vw, 320px"/></div><div><span className="academy-subtle-label">PRELIMS · 103 practice MCQs</span><h3>2025–26 Exam Questions</h3><p>Selected cross-exam practice with explanations and enrichment.</p><strong>Open free sample →</strong></div></Link>
   </div>
 </section>
}
export default function CourseHub(){
 return <div className="academy-page academy-bpsc">
  <div className="academy-announcement"><span><strong>72nd BPSC Prelims:</strong> 17 January 2027</span><a href={officialCalendar} target="_blank" rel="noopener noreferrer">Official exam calendar ↗</a></div>
  <section className="academy-hero academy-bpsc-hero">
   <div className="academy-hero-copy"><p className="academy-eyebrow">BPSC 2027 · NEW PROGRAMMES</p><h1>72nd Mains.<br/>73rd BPSC.<br/><em>One focused plan.</em></h1><p>Exam-specific notes, Bihar-focused coverage, daily tasks and systematic testing. Prepare with one coherent system, not scattered sources.</p><div className="academy-actions"><TelegramAction label="Get batch updates"/><a className="academy-btn academy-btn-light" href="#course-catalogue">View courses ↓</a></div><div className="academy-hero-proof"><span>✓ Static + Current + PYQ</span><span>✓ Bihar Special</span><span>✓ Guided revision</span></div></div>
   <div className="academy-bpsc-art"><div className="academy-book-scene"><Image className="academy-book-map" src="/images/courses/essay-map.webp" alt="Sample essay idea-map page" width={750} height={1061} sizes="(max-width: 760px) 150px, 220px"/><Image className="academy-book-cover" src="/images/courses/essay-cover.webp" alt="OneShot GS Essay 300 Hackbook cover" width={750} height={1061} sizes="(max-width: 760px) 150px, 220px"/></div><Link className="academy-art-caption" href={bpscPaths.essay}>Actual study material · See free Essay sample ↗</Link></div>
  </section>
  <section id="free-resources" className="academy-quick-resources" aria-label="Free resources available now"><div><span className="academy-status academy-status-live">Available now</span><h2>Free practice resources</h2></div><Link href={bpscPaths.prelims}>72nd Prelims MCQs <span>→</span></Link><Link href={bpscPaths.previousExams}>2025–26 Exam Practice <span>→</span></Link><Link href={bpscPaths.essay}>Essay PDF <span>→</span></Link></section>
  <section id="course-catalogue" className="academy-section academy-catalogue" aria-labelledby="courses-title">
   <div className="academy-section-heading academy-catalogue-head"><div><p className="academy-eyebrow academy-eyebrow-dark">UPCOMING BATCHES</p><h2 id="courses-title">Choose the course for your attempt</h2></div><div className="academy-jump-links"><a href="#72nd-mains">72nd Mains</a><a href="#73rd">73rd BPSC</a></div></div>
   <section id="72nd-mains" className="academy-stage"><header><div><h3>72nd BPSC Mains</h3><p>Descriptive preparation for the three 300-mark papers.</p></div><span className="academy-stage-chip">900 marks · GS I + GS II + Essay</span></header><div className="academy-programme-list">{courses.filter(c=>c.track==="72nd-mains").map(c=><ProgrammeRow key={c.slug} course={c}/>)}</div></section>
   <section id="73rd" className="academy-stage"><header><div><h3>73rd BPSC Preparation</h3><p>Daily guided programmes for Prelims and Mains.</p></div><a href={courseTelegram.bpsc73} target="_blank" rel="noopener noreferrer">Join 73rd BPSC Telegram ↗</a></header><div className="academy-programme-list">{courses.filter(c=>c.track!=="72nd-mains").map(c=><ProgrammeRow key={c.track} course={c}/>)}</div></section>
   <p className="academy-footnote">Planned launch dates are subject to the exam schedule and batch confirmation. Programmes will open after the 72nd Prelims. No fees have been announced on this page.</p>
  </section>
  <section className="academy-section academy-method"><div className="academy-section-heading"><h2>What makes OneShot GS different?</h2><p>Every planned programme follows an exam-led learning system.</p></div><div className="academy-method-grid">
   <article><h3>One integrated note</h3><p>Static, current affairs and PYQ patterns combined in compact notes with mind maps, diagrams and recall tricks.</p></article>
   <article><h3>Daily guided tasks</h3><p>Specific topic targets, Bihar-linked examples and the right practice at each stage—not another pile of PDFs.</p></article>
   <article><h3>Recall &amp; re-test</h3><p>Active retrieval, spaced review and mistake-based revision. Move from concept checks to mixed and timed practice.</p></article>
   <article><h3>AI-assisted prioritisation</h3><p>Planned syllabus and PYQ trend mapping to prioritise revision areas. It is not a guarantee of future questions.</p></article>
  </div></section>
  <MaterialsPreview/>
  <section className="academy-bottom-cta"><div><h2>Choose your attempt. Get the batch details.</h2><p>Join the appropriate Telegram community for launch announcements and upcoming programme details.</p></div><div className="academy-actions"><TelegramAction label="72nd / General Telegram"/><a className="academy-btn academy-btn-light" href={courseTelegram.bpsc73} target="_blank" rel="noopener noreferrer">73rd BPSC Telegram ↗</a></div></section>
  <div className="academy-study-links"><Link href="/study?exam=bpsc">Study Desk →</Link><Link href="/partner?exam=bpsc">Find a study partner →</Link><Link href="/profile?exam=bpsc">My profile →</Link></div>
 </div>
}
