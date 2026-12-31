import Image from "next/image";
import Link from "next/link";
import {launchLabel,syllabusUrl,type Course} from "./courses";
import {TelegramAction} from "./CourseHub";

export default function CourseDetail({course}:{course:Course}){
 const group=course.track==="72nd-mains"?"72nd-mains":"73rd";
 return <div className="course-hub course-detail">
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/bpsc">BPSC</Link> / <Link href={"/bpsc#"+group}>{course.exam}</Link> / <span aria-current="page">{course.name}</span></nav>
  <header className="course-detail-hero">
   <div><p className="course-kicker">{course.exam.toUpperCase()} · {course.tag}</p><h1>{course.name}</h1><h2>{course.promise}</h2><p>{course.summary}</p><div className="course-actions"><TelegramAction course={course}/><Link className="course-button course-button--outline" href="/bpsc#course-catalogue">All courses</Link></div></div>
   <div className="course-launch"><span>PLANNED START</span><time dateTime={course.launch}>{launchLabel(course)}</time><p>Join Telegram for the confirmed launch and material release schedule.</p></div>
  </header>
  <section className="course-detail-section"><h2>What this course will include</h2><div className="course-feature-grid">{course.features.map(f=><article key={f.title}><h3>{f.title}</h3><p>{f.description}</p></article>)}</div></section>
  <section className="course-detail-section course-day"><div><p className="course-kicker">A TYPICAL STUDY DAY</p><h2>Learn. Retrieve. Apply. Improve.</h2><div className="course-day-steps">{course.daily.map((s,i)=><div key={s.title}><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span><div><h3>{s.title}</h3><p>{s.description}</p></div></div>)}</div></div><Image src="/images/courses/bpsc-method.webp" alt="Study calendar and mind-map notebook illustrating the planned revision method" width={1000} height={667} sizes="(max-width: 760px) 100vw, 42vw"/></section>
  <section className="course-detail-section"><h2>Focus areas</h2><ul className="course-topics">{course.curriculum.map(t=><li key={t}>{t}</li>)}</ul><p className="course-date-note">The syllabus focus is based on the <a href={syllabusUrl} target="_blank" rel="noopener noreferrer">published BPSC Combined Competitive Examination syllabus ↗</a>; topics and dates may be adjusted for the relevant notification.</p></section>
  {course.resource&&<section className="course-resources course-detail-resource"><div><span className="course-resource-now"><span aria-hidden="true"></span> AVAILABLE NOW</span><strong>Start today with existing resources.</strong></div><Link href={course.resource.href}>{course.resource.label} <span aria-hidden="true">→</span></Link></section>}
  <section className="course-join"><div><h2>Ready to study with a plan?</h2><p>Join the community for launch updates. No enrolment or payment is collected on this page.</p></div><TelegramAction course={course}/></section>
 </div>
}
