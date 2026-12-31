import type {Metadata} from "next";
import Link from "next/link";
import Image from "next/image";
import {notFound} from "next/navigation";
import {getProspectus,prospectuses,pdfPath,quizItems} from "@/bpsc/prospectuses";
import {ProspectusFeature} from "@/components/ProspectusShowcase";
import SampleQuiz from "@/components/SampleQuiz";
import {CommunityCTA} from "@/components/AcademyV3";
export function generateStaticParams(){return prospectuses.filter(p=>p.group==="Bihar recruitment").map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=getProspectus(slug);if(!p||p.group!=="Bihar recruitment")return {};return{title:p.title+" — Course & Free Sample",description:p.hook+" Free course prospectus, curriculum and practice sample.",alternates:{canonical:p.path}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const p=getProspectus(slug);if(!p||p.group!=="Bihar recruitment")notFound();
 return <div className="academy-page v3-page v3-detail">
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/courses#recruitment">Bihar recruitment</Link> / {p.title}</nav>
  <section className="v3-detail-hero"><div className="v3-detail-main"><div className="v3-detail-brand"><Image src="/images/brand/bcp.webp" alt="BCP" width={56} height={56}/><div><strong>ONESHOT GS × BCP</strong><small>Bihar recruitment programmes</small></div></div><div className="v3-eyebrow">2027 · COURSE PREVIEW AVAILABLE</div><h1>{p.title}</h1><p className="v3-detail-promise">{p.subtitle}</p><p>{p.hook}</p><div className="v3-actions"><a href={pdfPath(p)} className="v3-btn v3-ghost" target="_blank" rel="noopener noreferrer">View free prospectus ↗</a><a href="#sample-test" className="v3-btn v3-ghost">Try sample test ↓</a></div></div><aside className="v3-detail-enrol"><div className="v3-eyebrow">EXAM &amp; BATCH INFORMATION</div><h3>{p.exam}</h3><p><strong>{p.launch}</strong></p><ul><li>Free integrated note &amp; sample test now</li><li>105 planned assessment tasks</li><li>Course admission updates via Telegram</li></ul><a href={p.telegram} className="v3-btn v3-red" target="_blank" rel="noopener noreferrer">Get admission updates ↗</a><p>Full course not launched yet. Fees, start date and enrolment details to be confirmed.</p></aside></section>
  <nav className="v3-mini-nav" aria-label="Course sections"><a href="#scheme">Exam pattern</a><a href="#curriculum">Curriculum</a><a href="#course-preview">Sample PDF</a><a href="#sample-test">Try test</a><a href="#assessment">Assessment design</a></nav>
  <section className="v3-section" id="scheme"><div className="v3-heading"><div className="v3-eyebrow">OFFICIAL EXAM SCOPE</div><h2>Prepare for the right examination.</h2><p>{p.scheme}</p></div><div className="v3-sources">{p.sources.map(([name,url])=><a href={url} key={url} target="_blank" rel="noopener noreferrer">{name} ↗</a>)}</div></section>
  <ProspectusFeature p={p}/>
  <section className="v3-section" id="curriculum"><div className="v3-heading"><h2>Course curriculum</h2><p>Planned modules are aligned to the notified exam and its subject areas.</p></div><div className="v3-curriculum">{p.modules.map(([name,desc],i)=><details key={name} open={i===0}><summary><span>Module {i+1}</span><strong>{name}</strong></summary><p>{desc}</p></details>)}</div></section>
  <SampleQuiz items={quizItems(p)} exam={p.title}/>
  <section className="v3-section" id="assessment"><div className="v3-heading"><h2>Testing that supports revision.</h2><p>105 planned practice assessments across the full programme. This target includes short checks, not 105 full-length mocks.</p></div><div className="os-assessment-grid">{[[60,"Topic and recall drills"],[25,"Spaced error re-tests"],[15,"Sectional assessments"],[5,"Timed mixed simulations"]].map(([num,label])=><article key={label}><strong>{num}</strong><span>{label}</span></article>)}</div><p className="v3-note">Planned design based on retrieval practice and distributed learning; no live full test series or guaranteed selection. Read the sample PDF for the detailed methodology.</p></section>
  <CommunityCTA/><div className="v3-detail-return"><Link href="/courses">← Browse all course previews</Link><Link href="/admissions">Admission updates →</Link></div></div>
}
