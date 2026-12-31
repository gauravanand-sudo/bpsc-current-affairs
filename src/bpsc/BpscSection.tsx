import type {Metadata} from "next";
import Link from "next/link";
import DailyUpdate from "@/components/DailyUpdate";
import {bpscPaths,bpscSections,isBpscQuizId,bpscQuizPath,type BpscSectionId} from "./catalog";

export function bpscMetadata(id:BpscSectionId):Metadata {
 const {title,description}=bpscSections[id];
 return {title,description,openGraph:{title,description,images:[{url:"/bpsc/opengraph-image",width:1200,height:630}]},alternates:{canonical:bpscPaths[id]}};
}

export default function BpscSection({id}:{id:BpscSectionId}) {
 const section=bpscSections[id];
 const notes=[...new Set(section.resources.map(pdf=>pdf.sourceNote==="Figures and answers follow the dates, estimates and source references stated in the PDF. No additional verification was performed during upload."
   ?"Figures and answers follow the dates and estimates in the source PDFs."
   :pdf.sourceNote??"Answers follow the source PDFs."))];
 return <div className="content bpsc-content">
   <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>{section.parent.map(parent=><span key={parent}> / <Link href={bpscPaths[parent]}>{bpscSections[parent].label}</Link></span>)} / <span aria-current="page">{section.label}</span></nav>
   <h1 className="page-title">{section.title}</h1>
   {(id==="mains"||id==="essay")&&<p className="lede"><Link href="/bpsc#72nd-mains">Explore the planned 72nd Mains courses: Essay, GS I and GS II →</Link></p>}
   <div className="hub-community directory-community"><DailyUpdate/><Link className="partner-shortcut" href="/study?exam=bpsc">Study Desk →</Link><Link className="partner-shortcut" href="/partner?exam=bpsc">Find a study partner <span aria-hidden="true">↗</span></Link></div>
   {section.children.length>0&&<div className="directory">{section.children.map(child=><Link className="directory-row" href={bpscPaths[child]} key={child}><div><h2>{bpscSections[child].label}</h2></div><span><b aria-hidden="true">→</b></span></Link>)}</div>}
   {section.resources.map(pdf=><article className="bpsc-resource" aria-labelledby={pdf.id+"-title"} key={pdf.id}>
      <div><h2 id={pdf.id+"-title"}>{pdf.title}</h2><p className="bpsc-meta">{pdf.questions!==undefined?pdf.questions+" MCQs"+(isBpscQuizId(pdf.id)?"":" · "):""}{!isBpscQuizId(pdf.id)&&pdf.pages+" pages · PDF"}</p>{pdf.description&&<p className="bpsc-meta">{pdf.description}</p>}</div>
      <div className="bpsc-resource-actions">{isBpscQuizId(pdf.id)&&<Link className="primary" href={bpscQuizPath(pdf.id)}>Start quiz →</Link>}<a className={isBpscQuizId(pdf.id)?"secondary":"primary"} href={pdf.url} target="_blank" rel="noopener noreferrer">Open PDF ↗</a><a className="secondary" href={pdf.url} download aria-label={"Download "+pdf.title+" PDF"}>Download ↓</a></div>
    </article>)}
   {notes.length>0&&<aside className="bpsc-section-note" aria-label="Source information">{notes.map(note=><p key={note}>{note}</p>)}</aside>}
 </div>;
}


