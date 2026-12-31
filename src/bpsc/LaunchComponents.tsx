import Image from "next/image";
import Link from "next/link";
import {courses,coursePath,launchLabel,courseTelegram,telegramFor,type Course} from "@/bpsc/courses";
import {programmeContent} from "@/bpsc/ProgrammeContent";

export function BCPIdentity({small=false}:{small?:boolean}){
 return <Link className={"bcp-identity"+(small?" bcp-identity-small":"")} href="/bcp"><Image src="/images/brand/bcp.webp" alt="BPSC Connection Point logo" width={1536} height={1536} sizes="(max-width: 760px) 58px, 72px"/><span><strong>BPSC Connection Point</strong><span>by OneShot GS</span></span></Link>
}
const outcomes=[
 {title:"One topic. One revision-ready note.",copy:"Static concepts, current affairs, Bihar examples and previous-question patterns in one place, with visual recall cues."},
 {title:"Know exactly what to do next.",copy:"A guided sequence of study, retrieval, practice and spaced re-tests. No more deciding from scratch every morning."},
 {title:"Learn to apply, not just remember.",copy:"Concept traps for Prelims; structured, evidence-led answers and timed writing for Mains."},
 {title:"Make your revision more selective.",copy:"Designed around published syllabus demands and PYQ trends, with planned AI-assisted topic prioritisation—not a promise of exact questions."}
];
export function LearningPromise(){
 return <section className="launch-section launch-promise" id="method"><div className="launch-section-heading"><p className="launch-kicker">THE ONESHOT GS METHOD</p><h2>Less material. More mastery.</h2><p>Our programme design connects syllabus coverage, revision and assessment.</p></div><div className="launch-promise-grid">{outcomes.map((o,i)=><article key={o.title}><span className="launch-outcome-index" aria-hidden="true">{["◎","↗","✓","⟲"][i]}</span><h3>{o.title}</h3><p>{o.copy}</p></article>)}</div></section>
}
const positioning:Record<string,string>={
 "essay":"Write with clarity, even on an unfamiliar topic.",
 "gs-1":"Turn history, culture and data into marks-worthy answers.",
 "gs-2":"Connect concepts, governance and Bihar-specific evidence.",
 "73rd-prelims":"Build accuracy through a daily study-and-test routine.",
 "73rd-mains":"Start answer writing early, improve progressively."
};
function CourseCard({course}:{course:Course}){
 const info=programmeContent(course);
 return <article className="institution-course-row"><div className="institution-course-name"><p>{info.paper}</p><h3><Link href={coursePath(course)}>{course.name}</Link></h3><span>{positioning[course.track==="72nd-mains"?course.slug:course.track]}</span></div><ul>{course.highlights.map(h=><li key={h}>{h}</li>)}</ul><div className="institution-batch-date"><small>Planned start</small><time dateTime={course.launch}>{launchLabel(course)}</time></div><div className="institution-course-actions"><Link aria-label={"Explore "+course.name} href={coursePath(course)} className="launch-button launch-button-navy">View course →</Link><a aria-label={"Admission details for "+course.name} href={telegramFor(course)} target="_blank" rel="noopener noreferrer" className="launch-text-link">Admission details ↗</a></div></article>
}
export function ProgrammeCatalogue({intro=true}:{intro?:boolean}){
 return <section className="launch-section institution-catalogue" id="course-catalogue">{intro&&<div className="launch-section-heading launch-split-heading"><div><p className="launch-kicker">BPSC PROGRAMMES</p><h2>Upcoming batches</h2><p>Choose your examination and paper.</p></div><Link href="/admissions" className="launch-text-link">Admission information →</Link></div>}<div className="institution-stage-links"><a href="#72nd-mains">72nd Mains ↓</a><a href="#73rd">73rd BPSC ↓</a></div><section className="institution-batch" id="72nd-mains"><div className="institution-batch-header"><div><h3>72nd BPSC Mains</h3><p>Essay · GS I · GS II</p></div><span>3 programmes · 300 marks per paper</span></div>{courses.filter(c=>c.track==="72nd-mains").map(c=><CourseCard course={c} key={c.slug}/>)}</section><section className="institution-batch" id="73rd"><div className="institution-batch-header"><div><h3>73rd BPSC</h3><p>Daily Guided Courses</p></div><span>Prelims &amp; Mains</span></div>{courses.filter(c=>c.track!=="72nd-mains").map(c=><CourseCard course={c} key={c.track}/>)}</section><p className="launch-note">Planned starts are after the 72nd Prelims. Confirmed batch schedules, fees and registration details will be announced through the official Telegram communities.</p></section>
}
export function LaunchSamples(){
 return <section className="launch-section" id="free-resources"><div className="launch-section-heading launch-split-heading"><div><p className="launch-kicker">TRY BEFORE YOU DECIDE</p><h2>See what you will learn with.</h2><p>Real OneShot GS materials available to explore now.</p></div><Link href="/bpsc/72nd-prelims-mcq" className="launch-text-link">All BPSC practice resources →</Link></div><div className="launch-samples"><Link className="launch-sample" href="/bpsc/72nd-mains/essay"><div className="launch-sample-art"><Image src="/images/courses/essay-cover.webp" width={750} height={1061} sizes="150px" alt="Essay 300 Hackbook cover"/><Image src="/images/courses/essay-map.webp" width={750} height={1061} sizes="150px" alt="Actual essay idea map sample"/></div><div><p className="launch-kicker">MAINS · PDF SAMPLE</p><h3>Essay 300 Hackbook</h3><p>Build multidimensional arguments with a repeatable framework and visual idea maps.</p><strong>Read free sample →</strong></div></Link><Link className="launch-sample launch-sample-single" href="/bpsc/72nd-prelims-mcq"><div className="launch-sample-art"><Image src="/images/courses/mcq-preview.webp" alt="Actual OneShot GS MCQ sample" width={750} height={1061} sizes="160px"/></div><div><p className="launch-kicker">PRELIMS · FREE PRACTICE</p><h3>Concept to question</h3><p>Practise current affairs, Bihar special, budgets, economic surveys and previous-exam questions.</p><strong>Start free practice →</strong></div></Link></div></section>
}
export function BCPCallout(){
 return <section className="institution-bcp-callout"><BCPIdentity/><div><h2>BPSC Connection Point</h2><p>A dedicated preparation division of OneShot GS, built for Bihar civil services aspirants.</p></div><Link href="/bcp" className="launch-button launch-button-navy">About BCP →</Link></section>
}
export function LaunchFAQ(){
 const items=[
 {q:"Can I begin before the batch starts?",a:"Yes. Use the existing Essay Hackbook extract, BPSC current affairs, Economic Survey and Budget MCQs, and previous-exam practice while awaiting the new batches."},
 {q:"Do I need separate books for Static, Current Affairs and PYQs?",a:"The planned course method connects those elements in compact exam-led notes. You can still use standard books and official sources for reference and deeper study."},
 {q:"Will BCP guarantee questions or selection?",a:"No. BCP is built to help prioritise topics, practise effectively and revise systematically. Future AI-assisted trend mapping is intended to support preparation, not forecast exact papers or guarantee outcomes."},
 {q:"How do I get admission details?",a:"Select the course for your target attempt, then join the relevant official OneShot GS Telegram channel. Fees and confirmed registration steps will be shared there. Joining a channel is free and is not paid enrolment."}];
 return <section className="launch-section launch-faq" id="faq"><div className="launch-section-heading"><h2>Before you join</h2></div><div>{items.map(x=><details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div></section>
}
export function FinalCTA(){
 return <section className="launch-final institution-final"><div><h2>Take the next step towards your target.</h2><p>Get programme information and confirmed registration updates for your BPSC attempt.</p></div><div className="launch-actions"><Link href="/admissions" className="launch-button launch-button-primary">Admission information →</Link><a className="launch-button launch-button-white" href={courseTelegram.general} target="_blank" rel="noopener noreferrer">Join Telegram ↗</a></div></section>
}
export function ResourceDirectory(){
 const links=[{name:"Bihar Current Affairs",href:"/bpsc/72nd-prelims-mcq/current-affairs/bihar",detail:"Bihar-focused MCQ banks"},{name:"National Current Affairs",href:"/bpsc/72nd-prelims-mcq/current-affairs/national",detail:"Monthly current affairs"},{name:"Economic Survey",href:"/bpsc/72nd-prelims-mcq/economic-survey",detail:"National & Bihar"},{name:"Budget",href:"/bpsc/72nd-prelims-mcq/budget",detail:"Union & Bihar"},{name:"Previous exam practice",href:"/bpsc/72nd-prelims-mcq/previous-exam-practice",detail:"Selected exam questions"},{name:"Essay 300 Hackbook",href:"/bpsc/72nd-mains/essay",detail:"Free writing resource"}];
 return <section className="launch-section institution-resource-directory" id="resource-directory"><div className="launch-section-heading launch-split-heading"><div><p className="launch-kicker">AVAILABLE NOW</p><h2>Free study resources</h2></div><Link href="/bpsc/72nd-prelims-mcq" className="launch-text-link">View all practice resources →</Link></div><div className="institution-resource-grid">{links.map(r=><Link key={r.href} href={r.href}><span><strong>{r.name}</strong><small>{r.detail}</small></span><span aria-hidden="true">→</span></Link>)}</div></section>
}
