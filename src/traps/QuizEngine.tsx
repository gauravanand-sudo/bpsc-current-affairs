"use client";
import {useEffect,useRef,useState} from "react";
import type {Question} from "./catalog";
import {EMPTY,readStudy,saveStudy,recordAnswer,toggleBookmark,score,scoreBpsc,shuffle,type Study} from "./study-store";

type Item={q:Question;order:number[]};
type Attempt={item:Item;selected:number;correct:boolean};
type Mode="practice"|"exam";
type Filter="all"|"unattempted"|"mistakes"|"bookmarks";
const SKIP=-1;

function outcome(a:Attempt){return a.selected===SKIP?"Skipped":a.correct?"Correct":"Incorrect"}
function Explain({attempt,bpsc}:{attempt:Attempt;bpsc:boolean}){
 const {q}=attempt.item;
 return <section className="explanation">
  <p className={attempt.selected===SKIP?"feedback neutral":attempt.correct?"feedback good":"feedback bad"} role="status">{outcome(attempt)} — correct answer: {q.options[q.answer]}</p>
  {bpsc?<>{q.explanations.length>0?<><h3>Explanation</h3>{q.explanations.map((text,i)=><p key={i}>{text}</p>)}</>:<p className="reference">The supplied PDF provides the answer key only for this question.</p>}</>:<>
   <h3>Statement-wise explanation</h3><ol>{q.explanations.map((text,i)=><li key={i}>{text}</li>)}</ol>
   <div className="trap"><h3>The trap</h3><p>{q.trap}</p></div><h3>Revision takeaway</h3><p>{q.takeaway}</p>
  </>}
  <p className="reference">Source: <a href={q.reference.url} title={q.reference.label} target="_blank" rel="noopener noreferrer">{bpsc?"Original PDF":q.reference.label} ↗</a>{bpsc&&" · PDF answer key; not independently fact-checked."}</p>
 </section>
}
export default function QuizEngine({questions,title,initialFilter="all",variant="upsc"}:{questions:Question[];title:string;initialFilter?:Filter;variant?:"upsc"|"bpsc"}){
 const bpsc=variant==="bpsc";
 const [study,setStudy]=useState<Study>(EMPTY),[ready,setReady]=useState(false),[storageOK,setStorageOK]=useState(true);
 const [mode,setMode]=useState<Mode>("practice"),[negative,setNegative]=useState(true),[filter,setFilter]=useState<Filter>(initialFilter),[topic,setTopic]=useState("all"),[limit,setLimit]=useState("25");
 const [items,setItems]=useState<Item[]>([]),[attempts,setAttempts]=useState<Attempt[]>([]),[index,setIndex]=useState(0),[selected,setSelected]=useState<number|null>(null),[phase,setPhase]=useState<"setup"|"running"|"done">("setup");
 const titleRef=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{setStudy(readStudy());setReady(true);const update=()=>setStudy(readStudy());window.addEventListener("storage",update);return()=>window.removeEventListener("storage",update)},[]);
 useEffect(()=>{if(phase!=="setup")titleRef.current?.focus()},[phase,index]);
 const topics=[...new Set(questions.map(q=>q.topic))];
 const candidates=questions.filter(q=>(topic==="all"||q.topic===topic)&&(filter==="all"||(filter==="unattempted"?!study.results[q.id]:filter==="mistakes"?study.results[q.id]?.lastCorrect===false:study.bookmarks.includes(q.id))));
 const attempted=questions.filter(q=>study.results[q.id]).length,mistakes=questions.filter(q=>study.results[q.id]?.lastCorrect===false).length,bookmarks=questions.filter(q=>study.bookmarks.includes(q.id)).length;
 const count=bpsc&&limit!=="all"?Math.min(Number(limit),candidates.length):candidates.length;
 function persist(next:Study){setStudy(next);setStorageOK(saveStudy(next))}
 function start(pool:Question[],respectLimit=true){
  if(!pool.length)return;
  const picked=shuffle(pool).slice(0,bpsc&&respectLimit&&limit!=="all"?Number(limit):pool.length);
  setItems(picked.map(q=>({q,order:bpsc?[...q.options.map((_,i)=>i),SKIP]:shuffle(q.options.map((_,i)=>i))})));
  setAttempts([]);setIndex(0);setSelected(null);setPhase("running")
 }
 function reset(){setPhase("setup");setItems([]);setAttempts([]);setIndex(0);setSelected(null)}
 function submit(){
  if(selected===null||attempts.length!==index||!items[index])return;
  const item=items[index],attempt={item,selected,correct:selected!==SKIP&&selected===item.q.answer},next=[...attempts,attempt];
  setAttempts(next);
  if(mode==="practice"&&selected!==SKIP)persist(recordAnswer(study,item.q.id,attempt.correct));
  if(mode==="exam")advance(next)
 }
 function advance(current:Attempt[]){
  if(index+1>=items.length){
   if(mode==="exam")persist(current.reduce((data,a)=>a.selected===SKIP?data:recordAnswer(data,a.item.q.id,a.correct),study));
   setPhase("done")
  }else{setIndex(i=>i+1);setSelected(null)}
 }
 const warning=!storageOK?<p className="notice" role="alert">Local storage is unavailable. Progress is kept for this session only.</p>:null;
 if(phase==="setup")return <section className="quiz-panel" aria-label={title+" practice settings"}>
  {warning}<div className="panel-head"><h2>Practice test</h2><span>{questions.length} questions</span></div>
  <div className="progress-line"><span>{attempted} attempted</span><progress value={attempted} max={questions.length}/><span>{mistakes} mistakes · {bookmarks} saved</span></div>
  <div className="settings">
   <label>Topic<select aria-label="Topic" value={topic} onChange={e=>setTopic(e.target.value)}><option value="all">All topics</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label>
   <label>Question selection<select aria-label="Question selection" value={filter} onChange={e=>setFilter(e.target.value as Filter)}><option value="all">All questions</option>{bpsc&&<option value="unattempted">Unattempted ({questions.length-attempted})</option>}<option value="mistakes">Mistake notebook ({mistakes})</option><option value="bookmarks">Bookmarks ({bookmarks})</option></select></label>
   {bpsc&&<label>Questions per test<select aria-label="Questions per test" value={limit} onChange={e=>setLimit(e.target.value)}><option value="10">10 questions</option><option value="25">25 questions</option><option value="50">50 questions</option><option value="all">All matching questions</option></select></label>}
   <fieldset><legend>Mode</legend><label className="radio-label"><input type="radio" name="mode" checked={mode==="practice"} onChange={()=>setMode("practice")}/> Practice — immediate {bpsc?"answers":"explanations"}</label><label className="radio-label"><input type="radio" name="mode" checked={mode==="exam"} onChange={()=>setMode("exam")}/> Exam — review after finishing</label>{mode==="exam"&&<label className="radio-label"><input type="checkbox" checked={negative} onChange={e=>setNegative(e.target.checked)}/> Negative marking ({bpsc?"−⅓":"−⅔"} for wrong answers)</label>}</fieldset>
  </div>
  <button className="primary" onClick={()=>start(candidates)} disabled={!ready||!candidates.length}>Begin {mode==="exam"?"test":"practice"} ({count}) →</button>
  {ready&&!candidates.length&&<p className="notice">{filter==="mistakes"?"No matching mistakes yet. Choose All questions to practise.":filter==="bookmarks"?"No matching saved questions yet. Bookmark questions during practice.":filter==="unattempted"?"All matching questions have been attempted. Try All questions or the mistake notebook.":"No questions match these filters yet. Choose a different selection."}</p>}
 </section>;
 if(phase==="done"){
  const result=bpsc?scoreBpsc(attempts,mode==="exam"&&negative):score(attempts,mode==="exam"&&negative);
  const incorrect=attempts.filter(a=>!a.correct&&a.selected!==SKIP).map(a=>a.item.q),skips=attempts.filter(a=>a.selected===SKIP).map(a=>a.item.q);
  return <section className="quiz-panel">{warning}
   <div className="panel-head"><h2 tabIndex={-1} ref={titleRef}>Test complete</h2><span>{mode==="exam"?"Exam":"Practice"}</span></div>
   <div className="score-grid"><div><strong>{result.correct}/{attempts.length}</strong><span>Correct answers</span></div><div><strong>{result.accuracy}%</strong><span>Accuracy</span></div><div><strong>{Number(result.marks.toFixed(2))}/{attempts.length*(bpsc?1:2)}</strong><span>Marks</span></div></div>
   <p>{result.wrong} incorrect{bpsc?" · "+skips.length+" skipped":""} · {mode==="exam"&&negative?"Negative marking applied":"No negative marking"}</p>
   <div className="button-row">{incorrect.length>0&&<button className="primary" onClick={()=>{setMode("practice");start(incorrect,false)}}>Retry incorrect ({incorrect.length})</button>}{bpsc&&skips.length>0&&<button className="secondary" onClick={()=>{setMode("practice");start(skips,false)}}>Retry skipped ({skips.length})</button>}<button className="secondary" onClick={reset}>Choose another test</button></div>
   <h3>Review answers</h3><div className="review-list">{attempts.map((a,i)=><details key={a.item.q.id}><summary>{i+1}. {a.item.q.topic} — {outcome(a)}</summary><p className={bpsc?"bpsc-question":undefined}>{a.item.q.question}</p>{a.item.q.statements.length>0&&<ol>{a.item.q.statements.map((st,j)=><li key={j}>{st}</li>)}</ol>}<p><strong>Your answer:</strong> {a.selected===SKIP?"Skipped":a.item.q.options[a.selected]}</p><Explain attempt={a} bpsc={bpsc}/></details>)}</div>
  </section>
 }
 const item=items[index],q=item.q,current=attempts[index],submitted=!!current;
 return <section className="quiz-panel" aria-label="Question paper">
  {warning}<div className="panel-head"><span>{mode==="practice"?"Practice":"Exam"} · {index+1} / {items.length}</span><button className="text-button" aria-pressed={study.bookmarks.includes(q.id)} onClick={()=>persist(toggleBookmark(study,q.id))}>{study.bookmarks.includes(q.id)?"Saved ✓":"Bookmark +"}</button></div>
  <progress className="question-progress" value={index+(submitted?1:0)} max={items.length}/>
  <p className="eyebrow topic">{q.topic}{q.difficulty?" · "+q.difficulty:""}</p>
  <h2 className={"question-title"+(bpsc?" bpsc-question":"")} tabIndex={-1} ref={titleRef}>{q.question}</h2>
  {q.statements.length>0&&<ol className="statements">{q.statements.map((s,i)=><li key={i}>{s}</li>)}</ol>}
  <fieldset className="options"><legend className="sr-only">Select one answer</legend>{item.order.map((original,display)=><label key={original} className={"option "+(selected===original?"selected ":"")+(submitted&&mode==="practice"?(original===q.answer?"correct-option":selected===original&&original!==SKIP?"wrong-option":""):"")}><input type="radio" name="answer" value={original} checked={selected===original} onChange={()=>setSelected(original)} disabled={submitted}/><span className="letter">{String.fromCharCode(65+display)}.</span><span>{original===SKIP?"Skip / Do not attempt":q.options[original]}</span>{submitted&&mode==="practice"&&original===q.answer&&<strong className="option-indicator">Correct</strong>}</label>)}</fieldset>
  {!submitted?<button className="primary" onClick={submit} disabled={selected===null}>{mode==="exam"&&index===items.length-1?"Finish test":"Submit answer"} →</button>:<><Explain attempt={current} bpsc={bpsc}/><button className="primary" onClick={()=>advance(attempts)}>{index+1===items.length?"See results":"Next question"} →</button></>}
  <div className="quiz-bottom"><button className="text-button neutral" onClick={()=>{if(window.confirm("Leave this test? Submitted practice answers are retained; unfinished exam answers are not."))reset()}}>Exit test</button></div>
 </section>
}
