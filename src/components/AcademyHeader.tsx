"use client";
import Image from "next/image";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {courseTelegram} from "@/bpsc/courses";
import {essayHackbook as book} from "@/bpsc/essayHackbook";

const nav=[
 {title:"BPSC · BCP",href:"/bpsc",items:[["All BPSC courses","/bpsc"],["72nd Prelims · Free practice","/bpsc/72nd-prelims-mcq"],["72nd Mains · Essay, GS I & II","/bpsc#72nd-mains"],["Essay 300 — Hackbook preview",book.library],["73rd Prelims & Mains","/bpsc#73rd"],["AEDO · Prelims and Mains","/courses/aedo"],["TRE 4.0 · Teacher recruitment","/courses/tre"],["About BCP","/bcp"]]},
 {title:"UPSC 2027",href:"/upsc",items:[["UPSC programmes","/upsc"],["Prelims Trap Series","/traps"],["Mistake-based revision","/traps/revision"],["Enriched notes","/notes"]]},
 {title:"Free Study Material",href:"/resources",items:[["All free course previews","/courses"],["Resource library","/resources"],["Bihar current affairs","/bpsc/72nd-prelims-mcq/current-affairs/bihar"],["National current affairs","/bpsc/72nd-prelims-mcq/current-affairs/national"],["Budget & Economic Survey","/resources#economy"],["Essay 300 Hackbook · free preview",book.library]]},
 {title:"Tests & Practice",href:"/exam-lab",items:[["Free Recall Lab","/exam-lab"],["BPSC MCQ banks","/bpsc/72nd-prelims-mcq"],["UPSC Trap Series","/traps"],["Study Desk","/study"]]},
 {title:"Our Method",href:"/method",items:[["The OneShot method","/method"],["Exam Intelligence","/method#exam-intelligence"],["Learning research","/method#research"]]}
];
export default function AcademyHeader(){
 const [menu,setMenu]=useState<string|null>(null),[mobile,setMobile]=useState(false);
 const navRef=useRef<HTMLElement>(null);
 const close=()=>{setMenu(null);setMobile(false)};
 useEffect(()=>{const outside=(e:PointerEvent)=>{if(!navRef.current?.contains(e.target as Node)){setMenu(null);setMobile(false)}};document.addEventListener("pointerdown",outside);return()=>document.removeEventListener("pointerdown",outside)},[]);
 return <header ref={navRef} className="academy-header launch-header v3-header" onKeyDown={e=>{if(e.key==="Escape")close()}}>
 <div className="v3-utility"><div className="v3-wrap"><span>Exam-led preparation · BPSC, UPSC &amp; State PSCs</span><div><a className="os-essay-utility" href={book.pdf} target="_blank" rel="noopener noreferrer">Essay 300 PDF ↗</a><Link href="/contact" onClick={close} className="os-header-contact">Contact</Link><Link href="/profile" onClick={close}>My profile</Link><a href={courseTelegram.general} target="_blank" rel="noopener noreferrer">Telegram ↗</a></div></div></div>
 <div className="v3-masthead v3-wrap"><div className="academy-brand-pair"><Link href="/" className="academy-brand" aria-label="OneShot GS home" onClick={close}><Image src="/logo4.png" alt="OneShot GS" width={1162} height={403} sizes="(max-width:640px) 130px, 184px" preload/></Link><Link href="/bcp" className="academy-bcp-brand" aria-label="BCP — BPSC Connection Point" onClick={close}><Image src="/images/brand/bcp.webp" alt="BPSC Connection Point" width={1536} height={1536} sizes="(max-width:760px) 44px, 60px" preload/></Link></div>
 <div className="v3-masthead-actions"><Link href="/study" className="v3-student-link" onClick={close}>My Study Desk <span aria-hidden="true">↗</span></Link><Link href="/admissions" className="v3-btn v3-red" onClick={close}>Admissions <span aria-hidden="true">→</span></Link><button className="v3-mobile-toggle" aria-expanded={mobile} aria-controls="academy-menu" aria-label={mobile?"Close navigation":"Open navigation"} onClick={()=>{setMobile(!mobile);setMenu(null)}}>{mobile?"×":"☰"}</button></div></div>
 <div className={"v3-nav-outer"+(mobile?" is-open":"")}><nav id="academy-menu" className="v3-nav v3-wrap" aria-label="Main navigation"><Link className="v3-home-nav" href="/" onClick={close}>Home</Link>{nav.map(n=><div className="v3-nav-group" key={n.title}><div className="v3-nav-trigger"><Link href={n.href} onClick={close}>{n.title}</Link><button aria-label={"Show "+n.title+" menu"} aria-expanded={menu===n.title} onClick={()=>setMenu(menu===n.title?null:n.title)}>⌄</button></div>{menu===n.title&&<div className="v3-dropdown">{n.items.map(([label,href])=><Link href={href} key={href} onClick={close}>{label}<span aria-hidden="true">→</span></Link>)}</div>}</div>)}<Link href="/courses" onClick={close}>All courses</Link><Link className="v3-nav-cta" href="/admissions" onClick={close}>Find a batch →</Link></nav></div>
 </header>
}
