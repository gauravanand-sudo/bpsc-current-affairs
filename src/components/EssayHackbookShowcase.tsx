import Image from "next/image";
import Link from "next/link";
import {essayHackbook as book} from "@/bpsc/essayHackbook";
export default function EssayHackbookShowcase({coursePage=false}:{coursePage?:boolean}){
 return <section className="v3-section v3-proof os-essay-showcase" id="essay-hackbook-preview">
  <a className="v3-proof-art" href={book.pdf} target="_blank" rel="noopener noreferrer" aria-label="Open the original Essay 300 Hackbook PDF preview"><div className="v3-proof-cover"><Image src={book.cover} alt="Original Essay 300 Hackbook cover" width={750} height={1061} sizes="(max-width:540px) 136px, 174px"/><Image src={book.sample} alt="Actual argument-map page from the Essay 300 Hackbook" width={750} height={1061} sizes="(max-width:540px) 136px, 174px"/></div><span>{book.pages}-page opening extract · Click to read the PDF</span></a>
  <div className="v3-proof-copy"><div className="v3-eyebrow">FEATURED FREE STUDY MATERIAL · BPSC MAINS</div><h2>Essay 300 — The Hackbook</h2><p>Go beyond memorised essays. Explore our original essay-writing toolkit: decode the topic, generate arguments and develop a structured response, with visual maps and examples.</p><ul><li>Actual pages from the previously published Hackbook</li><li>Topic decoding, introductions and argument frameworks</li><li>Visual structure for organising your ideas under time pressure</li></ul>
    <div className="v3-actions"><a className="v3-btn v3-red" href={book.pdf} target="_blank" rel="noopener noreferrer">Read free 18-page PDF ↗</a>{coursePage?<a className="v3-text-link" href={book.pdf} download>Download Hackbook ↓</a>:<Link className="v3-text-link" href={book.course}>Explore Essay 300 course →</Link>}</div>
    <p className="os-essay-caption">Original Hackbook opening extract, not the full book or the separate five-page course prospectus.</p>
  </div>
 </section>
}
export function EssayHackbookLink({className="v3-text-link",label="Free Essay Hackbook PDF ↗"}:{className?:string;label?:string}){return <a href={book.pdf} className={className} target="_blank" rel="noopener noreferrer">{label}</a>}
