import Image from "next/image";
import Link from "next/link";
import {courses,coursePath,launchLabel,courseTelegram,type Course} from "@/bpsc/courses";
import {programmeContent} from "@/bpsc/ProgrammeContent";

export function starterPath(course?:Course){return course?"/bcp?course="+encodeURIComponent(course.track+"/"+course.slug)+"#starter-plan":"/bcp#starter-plan"}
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
 return <section className="launch-section launch-promise" id="method"><div className="launch-section-heading"><p className="launch-kicker">THE ONESHOT GS METHOD</p><h2>Less material. More mastery.</h2><p>A practical system designed for students who are tired of studying endlessly without feeling exam-ready.</p></div><div className="launch-promise-grid">{outcomes.map((o,i)=><article key={o.title}><span className="launch-outcome-index" aria-hidden="true">{["◎","↗","✓","⟲"][i]}</span><h3>{o.title}</h3><p>{o.copy}</p></article>)}</div></section>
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
 return <article className="launch-course-card"><div className="launch-course-top"><span>{info.paper}</span><time dateTime={course.launch}>{launchLabel(course)}</time></div><h3><Link href={coursePath(course)}>{course.name}</Link></h3><p>{positioning[course.track==="72nd-mains"?course.slug:course.track]}</p><ul>{course.highlights.map(h=><li key={h}>{h}</li>)}</ul><div className="launch-card-actions"><Link aria-label={"Explore "+course.name} className="launch-button launch-button-navy" href={coursePath(course)}>Explore course <span aria-hidden="true">→</span></Link><Link aria-label={"Try free plan for "+course.name} className="launch-text-link" href={starterPath(course)}>Try free plan</Link></div></article>
}
export function ProgrammeCatalogue({intro=true}:{intro?:boolean}){
 return <section className="launch-section launch-catalogue" id="course-catalogue">{intro&&<div className="launch-section-heading launch-split-heading"><div><p className="launch-kicker">UPCOMING BATCHES · BPSC</p><h2>Choose the right programme.</h2><p>Built around the paper you actually need to clear.</p></div><Link className="launch-text-link" href="/bcp#starter-plan">Not sure? Try a free starter plan →</Link></div>}<div className="launch-batch" id="72nd-mains"><div className="launch-batch-header"><div><h3>72nd BPSC Mains</h3><p>Three targeted programmes · 300 marks each</p></div><a href={courseTelegram.general} target="_blank" rel="noopener noreferrer">72nd batch updates ↗</a></div><div className="launch-course-grid">{courses.filter(c=>c.track==="72nd-mains").map(c=><CourseCard course={c} key={c.slug}/>)}</div></div><div className="launch-batch" id="73rd"><div className="launch-batch-header"><div><h3>73rd BPSC</h3><p>Daily guided preparation · Prelims and Mains</p></div><a href={courseTelegram.bpsc73} target="_blank" rel="noopener noreferrer">73rd batch updates ↗</a></div><div className="launch-course-grid launch-course-grid-two">{courses.filter(c=>c.track!=="72nd-mains").map(c=><CourseCard course={c} key={c.track}/>)}</div></div><p className="launch-note">Dates are planned course starts after the 72nd Prelims. Batch schedules and fees will be confirmed on Telegram.</p></section>
}
export function LaunchSamples(){
 return <section className="launch-section" id="free-resources"><div className="launch-section-heading launch-split-heading"><div><p className="launch-kicker">TRY BEFORE YOU DECIDE</p><h2>See what you will learn with.</h2><p>Real OneShot GS materials available to explore now.</p></div><Link href="/bpsc/72nd-prelims-mcq" className="launch-text-link">All BPSC practice resources →</Link></div><div className="launch-samples"><Link className="launch-sample" href="/bpsc/72nd-mains/essay"><div className="launch-sample-art"><Image src="/images/courses/essay-cover.webp" width={750} height={1061} sizes="150px" alt="Essay 300 Hackbook cover"/><Image src="/images/courses/essay-map.webp" width={750} height={1061} sizes="150px" alt="Actual essay idea map sample"/></div><div><p className="launch-kicker">MAINS · PDF SAMPLE</p><h3>Essay 300 Hackbook</h3><p>Build multidimensional arguments with a repeatable framework and visual idea maps.</p><strong>Read free sample →</strong></div></Link><Link className="launch-sample launch-sample-single" href="/bpsc/72nd-prelims-mcq"><div className="launch-sample-art"><Image src="/images/courses/mcq-preview.webp" alt="Actual OneShot GS MCQ sample" width={750} height={1061} sizes="160px"/></div><div><p className="launch-kicker">PRELIMS · FREE PRACTICE</p><h3>Concept to question</h3><p>Practise current affairs, Bihar special, budgets, economic surveys and previous-exam questions.</p><strong>Start free practice →</strong></div></Link></div></section>
}
export function BCPCallout(){
 return <section className="launch-bcp-callout"><BCPIdentity/><div><h2>Your BPSC preparation, connected.</h2><p>BCP is the dedicated BPSC identity we are building within OneShot GS. Start with a free, practical weekly plan.</p></div><Link href="/bcp#starter-plan" className="launch-button launch-button-white">Explore BCP →</Link></section>
}
export function LaunchFAQ(){
 const items=[
 {q:"Can I begin before the batch starts?",a:"Yes. The free seven-day starter plan, Essay sample and existing BPSC MCQ practice are available now. Choose your target and work through the starter tasks at your own pace."},
 {q:"Is the seven-day plan the complete paid course?",a:"No. It is an introductory plan to demonstrate the preparation workflow. The full batch calendar, delivery format and fee will be shared at launch."},
 {q:"Do I need separate books for Static, Current Affairs and PYQs?",a:"The planned course method connects those elements in compact exam-led notes. You can still use standard books and official sources for reference and deeper study."},
 {q:"Will BCP guarantee questions or selection?",a:"No. BCP is built to help prioritise topics, practise effectively and revise systematically. Future AI-assisted trend mapping is intended to support preparation, not forecast exact papers or guarantee outcomes."},
 {q:"How do I get admission details?",a:"Select the course for your target attempt, then join the relevant official OneShot GS Telegram channel. Fees and confirmed registration steps will be shared there. Joining a channel is free and is not paid enrolment."}];
 return <section className="launch-section launch-faq" id="faq"><div className="launch-section-heading"><h2>Before you join</h2></div><div>{items.map(x=><details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div></section>
}
export function FinalCTA(){
 return <section className="launch-final"><div><h2>Start with one focused week.</h2><p>Make your next seven days count. Choose your attempt and get the batch updates when registration opens.</p></div><div className="launch-actions"><Link href="/bcp#starter-plan" className="launch-button launch-button-primary">Start my free plan →</Link><a className="launch-button launch-button-white" href={courseTelegram.general} target="_blank" rel="noopener noreferrer">Join Telegram ↗</a></div></section>
}
