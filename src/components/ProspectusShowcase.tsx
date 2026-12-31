import Image from "next/image";
import Link from "next/link";
import {prospectuses,pdfPath,previewPath,type Prospectus} from "@/bpsc/prospectuses";
import {essayHackbook as book} from "@/bpsc/essayHackbook";

export function ProspectusCard({p}:{p:Prospectus}){
 const isEssay=p.path===book.course;
 return <article className="os-prospectus-card">
  <a className="os-prospectus-art" href={isEssay?book.pdf:pdfPath(p)} target="_blank" rel="noopener noreferrer" aria-label={isEssay?"Open original Essay 300 Hackbook preview":"Open sample PDF for "+p.title}>
    <Image src={isEssay?book.cover:previewPath(p,"cover")} alt={isEssay?"Original Essay 300 Hackbook cover":p.title+" prospectus cover"} width={520} height={736} sizes="(max-width:700px) 126px, 175px" className="os-brochure-cover"/>
    <Image src={isEssay?book.sample:previewPath(p,"sample")} alt={isEssay?"Original Essay 300 argument-map page":p.topic+" integrated learning note"} width={520} height={736} sizes="(max-width:700px) 126px, 175px" className="os-brochure-note"/>
    <span>{isEssay?"Original 18-page Hackbook preview · free":"5-page preview · free"}</span>
  </a>
  <div className="os-prospectus-info"><div className="os-prospectus-meta">{p.group}</div>
   <h3><Link href={p.path}>{p.title}</Link></h3><p>{p.subtitle}</p>
   <div className="os-prospectus-date"><strong>{p.launch}</strong><small>{p.exam}</small></div>
   <div className="os-prospectus-actions"><Link href={p.path} className="v3-btn v3-blue">Course details →</Link>{isEssay?<a href={book.pdf} className="v3-text-link os-essay-pdf-link" target="_blank" rel="noopener noreferrer">Read Hackbook ↗</a>:<a href={pdfPath(p)} className="v3-text-link" target="_blank" rel="noopener noreferrer">Open free PDF ↗</a>}</div>{isEssay&&<a href={pdfPath(p)} className="os-essay-prospectus-link" target="_blank" rel="noopener noreferrer">5-page course prospectus ↗</a>}
  </div>
 </article>
}
export function ProspectusFeature({p}:{p:Prospectus}){
 return <section className="os-prospectus-feature v3-section" id="course-preview">
  <a className="os-feature-art" href={pdfPath(p)} target="_blank" rel="noopener noreferrer" aria-label={"View "+p.title+" sample PDF"}>
   <Image src={previewPath(p,"cover")} alt={p.title+" course cover"} width={520} height={736} sizes="(max-width:700px) 140px, 200px"/>
   <Image src={previewPath(p,"sample")} alt={"Actual sample note: "+p.topic} width={520} height={736} sizes="(max-width:700px) 140px, 200px"/>
  </a>
  <div className="os-feature-copy"><div className="v3-eyebrow">ACTUAL FREE COURSE SAMPLE</div><h2>{p.path===book.course?"Essay 300 course prospectus":"See exactly how you'll study."}</h2><p>Open the branded five-page preview: syllabus-aligned curriculum, an integrated concept note, dated current evidence, a paper connection, a memory map and four worked practice tasks.</p>
   <div className="os-note-layers"><span>Static concept</span><span>Current evidence</span><span>PYQ connection</span></div>
   <p className="os-sample-caption"><strong>Sample topic:</strong> {p.topic}</p>
   <div className="os-prospectus-actions"><a className="v3-btn v3-red" href={pdfPath(p)} target="_blank" rel="noopener noreferrer">Read full PDF ↗</a><a className="v3-text-link" href={pdfPath(p)} download>Download PDF ↓</a></div>
   <p className="v3-note">Free to open. The full batch and 105-assessment design are planned, not yet delivered.</p>
  </div>
 </section>
}
export function RecruitmentShowcase(){
 return <section className="v3-section os-recruitment" id="bihar-recruitment"><div className="v3-heading v3-heading-split"><div><div className="v3-eyebrow">BIHAR RECRUITMENT EXAMS</div><h2>OneShot GS beyond BPSC CCE.</h2><p>Exam-specific preparation, not a recycled GS course. Read actual free previews before joining.</p></div><Link href="/courses" className="v3-text-link">All courses &amp; previews →</Link></div>
 <div className="os-prospectus-grid">{prospectuses.filter(p=>p.group==="Bihar recruitment").map(p=><ProspectusCard key={p.slug} p={p}/>)}</div>
 </section>
}
