import type {Metadata} from "next";
import Link from "next/link";
import {bpscPaths,bpscSections,bpscPdf,type BpscSectionId} from "./catalog";

export function bpscMetadata(id:BpscSectionId):Metadata {
 const {title,description}=bpscSections[id];
 return {title,description,alternates:{canonical:bpscPaths[id]}};
}

export default function BpscSection({id}:{id:BpscSectionId}) {
 const section=bpscSections[id];
 const next=section.next;
 return <div className="content bpsc-content">
   <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>{section.parent.map(parent=><span key={parent}> / <Link href={bpscPaths[parent]}>{bpscSections[parent].title}</Link></span>)} / <span aria-current="page">{id==="bihar"?"Bihar":section.title}</span></nav>
   <h1 className="page-title">{section.title}</h1>
   {next?<div className="directory"><Link className="directory-row" href={bpscPaths[next]}><div><h2>{next==="bihar"?"Bihar":bpscSections[next].title}</h2></div><span><b aria-hidden="true">→</b></span></Link></div>:<article className="bpsc-resource" aria-labelledby="bihar-pdf-title">
      <div><p className="eyebrow">72ND BPSC PRELIMS · MCQ BANK</p><h2 id="bihar-pdf-title">{bpscPdf.title}</h2><p className="bpsc-meta">{bpscPdf.questions} MCQs · {bpscPdf.pages} pages · PDF</p></div>
      <div className="bpsc-resource-actions"><a className="primary" href={bpscPdf.url} target="_blank" rel="noopener noreferrer">Open PDF ↗</a><a className="secondary" href={bpscPdf.url} download>Download PDF ↓</a></div>
      <p className="bpsc-source">Answers follow the source compilation identified in the PDF. Reported 2026 current affairs claims have not been independently verified.</p>
    </article>}
 </div>;
}
