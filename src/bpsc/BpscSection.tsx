import type {Metadata} from "next";
import Link from "next/link";
import {bpscPaths,bpscSections,isBpscQuizId,bpscQuizPath,type BpscSectionId} from "./catalog";

export function bpscMetadata(id:BpscSectionId):Metadata {
 const {title,description}=bpscSections[id];
 return {title,description,alternates:{canonical:bpscPaths[id]}};
}

export default function BpscSection({id}:{id:BpscSectionId}) {
 const section=bpscSections[id];
 return <div className="content bpsc-content">
   <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>{section.parent.map(parent=><span key={parent}> / <Link href={bpscPaths[parent]}>{bpscSections[parent].label}</Link></span>)} / <span aria-current="page">{section.label}</span></nav>
   <h1 className="page-title">{section.title}</h1>
   {section.children.length>0&&<div className="directory">{section.children.map(child=><Link className="directory-row" href={bpscPaths[child]} key={child}><div><h2>{bpscSections[child].label}</h2></div><span><b aria-hidden="true">→</b></span></Link>)}</div>}
   {section.resources.map(pdf=><article className="bpsc-resource" aria-labelledby={pdf.id+"-title"} key={pdf.id}>
      <div><p className="eyebrow">{isBpscQuizId(pdf.id)?"INTERACTIVE MCQ BANK":"MCQ BANK"}</p><h2 id={pdf.id+"-title"}>{pdf.title}</h2><p className="bpsc-meta">{pdf.questions} MCQs{isBpscQuizId(pdf.id)?" · Practice / Exam":" · "+pdf.pages+" pages · PDF"}</p>{pdf.description&&<p className="bpsc-meta">{pdf.description}</p>}</div>
      <div className="bpsc-resource-actions">{isBpscQuizId(pdf.id)&&<Link className="primary" href={bpscQuizPath(pdf.id)}>Start Quiz →</Link>}<a className={isBpscQuizId(pdf.id)?"secondary":"primary"} href={pdf.url} target="_blank" rel="noopener noreferrer">Open PDF ({pdf.pages} pages) ↗</a><a className="secondary" href={pdf.url} download>Download PDF ↓</a></div>
      <p className="bpsc-source">{pdf.sourceNote??"Answers follow the source compilation identified in the PDF. Reported 2026 current affairs claims have not been independently verified."}</p>
    </article>)}
 </div>;
}
