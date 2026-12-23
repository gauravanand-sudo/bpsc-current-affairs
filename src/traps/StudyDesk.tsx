"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {EMPTY,readStudy} from "./study-store";
export type DeskChapter={title:string;href:string;ids:string[]};
export default function StudyDesk({chapters}:{chapters:DeskChapter[]}){
 const [study,setStudy]=useState(EMPTY);
 useEffect(()=>{const update=()=>setStudy(readStudy());update();window.addEventListener("storage",update);window.addEventListener("pageshow",update);window.addEventListener("focus",update);return()=>{window.removeEventListener("storage",update);window.removeEventListener("pageshow",update);window.removeEventListener("focus",update)}},[]);
 const ids=[...new Set(chapters.flatMap(c=>c.ids))],attempted=ids.filter(id=>study.results[id]).length,mistakes=ids.filter(id=>study.results[id]?.lastCorrect===false).length,saved=ids.filter(id=>study.bookmarks.includes(id)).length;
 const next=chapters.find(c=>c.ids.some(id=>!study.results[id]));
 const recommended=mistakes?{label:"Retry recent mistakes",href:"/traps/revision?filter=mistakes",detail:mistakes+" question"+(mistakes===1?"":"s")+" to revisit"}:next?{label:(next.ids.some(id=>study.results[id])?"Continue ":"Start ")+next.title,href:next.href,detail:next.ids.filter(id=>!study.results[id]).length+" unattempted questions"}:{label:"Mixed revision",href:"/traps/revision",detail:"Refresh all completed topics"};
 return <section className="study-desk" aria-label="Your practice desk"><div className="desk-top"><h2>Your practice desk</h2><span>UPSC · POLITY</span></div><div className="desk-progress"><div><strong>{attempted}<small> / {ids.length}</small></strong><span>questions attempted</span></div><span className="desk-percent">{ids.length?Math.round(attempted/ids.length*100):0}%</span></div><progress aria-label="Question bank progress" value={attempted} max={ids.length||1}/><div className="desk-stats"><Link href="/traps/revision?filter=mistakes" prefetch={false}><strong>{mistakes}</strong><span>Mistakes to revisit <b aria-hidden>↗</b></span></Link><Link href="/traps/revision?filter=bookmarks" prefetch={false}><strong>{saved}</strong><span>Saved questions <b aria-hidden>↗</b></span></Link></div><Link href={recommended.href} prefetch={false} className="desk-next"><div><small>RECOMMENDED NEXT</small><strong>{recommended.label}</strong><span>{recommended.detail}</span></div><span aria-hidden className="desk-arrow">→</span></Link></section>
}
