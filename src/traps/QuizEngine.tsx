"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {isDue} from "@/learning/metrics";
import {trackEvent} from "@/learning/telemetry";
import Share from "@/learning/Share";
import ReportQuestion from "@/learning/ReportQuestion";
import {getLearnerId,readSession,saveSession,sessionKey,SKIP,gotoQuestion,selectAnswer,submitPractice,toggleReview,finishSession,answerCount,pauseSession,resumeSession,restartSession,sameSession,type QuizSession,type Mode,type Filter,type Format} from "./quiz-session";
import type {Question} from "./catalog";
import {EMPTY,readStudy,saveStudy,recordAnswer,toggleBookmark,score,scoreBpsc,shuffle,type Study} from "./study-store";

type Item={q:Question;order:number[]};
type Attempt={item:Item;selected:number;correct:boolean};
type Counts={correct:number;wrong:number};
type Community={counts:Record<string,Counts>;highestScore:number|null;error:boolean};
const EMPTY_COMMUNITY:Community={counts:{},highestScore:null,error:false};
const num=(n:number)=>n.toLocaleString("en-IN");
function CommunityLine({counts,error}:{counts?:Counts;error:boolean}){return <p className="community-line" title="First submitted answers per browser; skipped answers are not counted.">{counts?<><span>Community ({num(counts.correct+counts.wrong)} {counts.correct+counts.wrong===1?"response":"responses"})</span><span className="community-correct"><strong>{num(counts.correct)}</strong> correct</span><span className="community-wrong"><strong>{num(counts.wrong)}</strong> wrong</span></>:error?"Community stats unavailable":"Community stats loading…"}</p>}


function outcome(a:Attempt){return a.selected===SKIP?"Skipped":a.correct?"Correct":"Incorrect"}
function Explain({attempt,bpsc,community}:{attempt:Attempt;bpsc:boolean;community:Community}){
 const {q}=attempt.item;
 return <section className="explanation">
  <p className={attempt.selected===SKIP?"feedback neutral":attempt.correct?"feedback good":"feedback bad"} role="status">{outcome(attempt)} — correct answer: {q.options[q.answer]}</p>
  <CommunityLine counts={community.counts[q.id]} error={community.error}/>
  {bpsc?<>{q.explanations.length>0?<><h3>Explanation</h3>{q.explanations.map((text,i)=><p key={i}>{text}</p>)}</>:<p className="reference">The supplied PDF provides the answer key only for this question.</p>}</>:<>
   <h3>Statement-wise explanation</h3><ol>{q.explanations.map((text,i)=><li key={i}>{text}</li>)}</ol>
   <div className="trap"><h3>The trap</h3><p>{q.trap}</p></div><h3>Revision takeaway</h3><p>{q.takeaway}</p>
  </>}
  <p className="reference">Source: <a href={q.reference.url} title={q.reference.label} target="_blank" rel="noopener noreferrer">{bpsc?"Original PDF":q.reference.label} ↗</a></p>
 </section>
}
// Only render one expanded explanation and 20 review rows at a time, even for full banks.
function ReviewResults({attempts,marked,bpsc,community}:{attempts:Attempt[];marked:boolean[];bpsc:boolean;community:Community}){
 const [filter,setFilter]=useState("all"),[page,setPage]=useState(0),[open,setOpen]=useState<number|null>(null);
 const rows=attempts.map((a,i)=>({a,i})).filter(({a,i})=>filter==="all"||(filter==="incorrect"&&!a.correct&&a.selected!==SKIP)||(filter==="skipped"&&a.selected===SKIP)||(filter==="marked"&&marked[i]));
 const pages=Math.max(1,Math.ceil(rows.length/20)),safePage=Math.min(page,pages-1);
 const changePage=(next:number)=>{setPage(next);setOpen(null)};
 return <section className="result-review" aria-label="Review answers"><div className="review-head"><h3>Review answers</h3><label className="sr-only" htmlFor="review-filter">Review filter</label><select id="review-filter" value={filter} onChange={e=>{setFilter(e.target.value);changePage(0)}}><option value="all">All questions ({attempts.length})</option><option value="incorrect">Incorrect ({attempts.filter(a=>!a.correct&&a.selected!==SKIP).length})</option><option value="skipped">Skipped ({attempts.filter(a=>a.selected===SKIP).length})</option><option value="marked">Marked for review ({marked.filter(Boolean).length})</option></select></div>
  <div className="review-list">{rows.slice(safePage*20,(safePage+1)*20).map(({a,i})=><div className="review-row" key={a.item.q.id}><button type="button" className="review-summary" aria-expanded={open===i} onClick={()=>setOpen(open===i?null:i)}><span>{i+1}. {a.item.q.topic}{marked[i]?" · Review":""}</span><span className={a.selected===SKIP?"neutral":a.correct?"good":"bad"}>{outcome(a)} <span aria-hidden="true">{open===i?"▴":"▾"}</span></span></button>{open===i&&<div className="review-detail"><p className={bpsc?"bpsc-question":undefined}>{a.item.q.question}</p>{a.item.q.statements.length>0&&<ol>{a.item.q.statements.map((st,j)=><li key={j}>{st}</li>)}</ol>}<p><strong>Your answer:</strong> {a.selected===SKIP?"Skipped":a.item.q.options[a.selected]}</p><Explain attempt={a} bpsc={bpsc} community={community}/><ReportQuestion questionId={a.item.q.id}/></div>}</div>)}</div>
  {!rows.length&&<p className="notice">No matching questions.</p>}{pages>1&&<div className="review-pages"><button className="secondary" disabled={safePage===0} onClick={()=>changePage(safePage-1)}>← Previous</button><span>{safePage*20+1}–{Math.min((safePage+1)*20,rows.length)} of {rows.length}</span><button className="secondary" disabled={safePage===pages-1} onClick={()=>changePage(safePage+1)}>Next →</button></div>}
 </section>;
}
function QuestionPalette({session,navigate}:{session:QuizSession;navigate:(index:number)=>void}){
 const gridRef=useRef<HTMLDivElement>(null),activeRef=useRef<HTMLButtonElement>(null);
 function showCurrent(){const grid=gridRef.current,active=activeRef.current;if(!grid||!active||!grid.clientHeight)return;const g=grid.getBoundingClientRect(),a=active.getBoundingClientRect();if(a.bottom>g.bottom)grid.scrollTop+=a.bottom-g.bottom+4;else if(a.top<g.top)grid.scrollTop+=a.top-g.top-4}
 useEffect(showCurrent,[session.index]);
 return <details className="question-palette" onToggle={e=>{if(e.currentTarget.open)showCurrent()}}>
  <summary><span>Questions</span><span>{answerCount(session)} / {session.items.length} answered</span></summary>
  <div className="palette-grid" ref={gridRef} role="group" aria-label="Navigate to question">{session.items.map((item,i)=>{
   const answer=session.answers[i],status=answer!==null&&answer!==SKIP?"answered":answer===SKIP?"skipped":session.drafts[i]!==null?"draft":"unanswered",marked=session.marked[i],active=session.index===i;
   return <button key={item.id} type="button" ref={active?activeRef:null} className={`palette-cell ${status}${marked?" marked":""}${active?" current":""}`} aria-current={active?"step":undefined} aria-label={`Question ${i+1}, ${status}${marked?", marked for review":""}`} onClick={()=>navigate(i)}>{i+1}{marked&&<i aria-hidden="true"/>}</button>
  })}</div>
  <div className="palette-legend"><span><i className="legend-answered"/>Answered</span><span><i/>Unanswered</span><span><i className="legend-marked"/>Review</span><span><i className="legend-current"/>Current</span>{session.mode==="practice"&&session.drafts.some(v=>v!==null)&&<span><i className="legend-draft"/>Draft</span>}{session.answers.includes(SKIP)&&<span><i className="legend-skipped"/>Skipped</span>}</div>
 </details>
}
export default function QuizEngine({questions,title,bankId,initialFilter="all",variant="upsc",fixed=false,durationSeconds}:{questions:Question[];title:string;bankId:string;initialFilter?:Filter;variant?:"upsc"|"bpsc";fixed?:boolean;durationSeconds?:number}){
 const bpsc=variant==="bpsc";
 const [study,setStudy]=useState<Study>(EMPTY),[ready,setReady]=useState(false),[studyOK,setStudyOK]=useState(true),[sessionOK,setSessionOK]=useState(true);
 const [setupMode,setMode]=useState<Mode>(durationSeconds?"exam":"practice"),[setupNegative,setNegative]=useState(true),[setupFilter,setFilter]=useState<Filter>(initialFilter),[setupTopic,setTopic]=useState("all");
 const [clock,setClock]=useState(0);
 const [session,setSession]=useState<QuizSession|null>(null),[community,setCommunity]=useState<Community>(EMPTY_COMMUNITY),[confirmFinish,setConfirmFinish]=useState(false),[storageNotice,setStorageNotice]=useState(false);
 const sessionRef=useRef<QuizSession|null>(null),storageOKRef=useRef(true),titleRef=useRef<HTMLHeadingElement>(null),panelRef=useRef<HTMLElement>(null),finishRef=useRef<HTMLElement>(null);
 const key=sessionKey(bankId,initialFilter);
 useEffect(()=>{trackEvent("bank_view",bankId)},[bankId]);
 const questionMap=useMemo(()=>new Map(questions.map(q=>[q.id,q])),[questions]);
 const mode=session?.mode??setupMode,negative=session?.negative??setupNegative,filter=session?.filter??setupFilter,topic=session?.topic??setupTopic;
 const phase=session?.phase??"setup",index=session?.index??0,selected=session?(session.answers[index]??session.drafts[index]):null;
 const items:Item[]=session?.items.map(item=>({q:questionMap.get(item.id)!,order:item.order}))??[];
 const attempts:Attempt[]=session?.answers.flatMap((answer,i)=>answer===null?[]:[{item:items[i],selected:answer,correct:answer!==SKIP&&answer===items[i].q.answer}])??[];
 useEffect(()=>{
  function restore(initial=false){
   const restored=readSession(key,questions,bpsc),previous=sessionRef.current;
   setStudy(readStudy());if(!initial&&(!storageOKRef.current||sameSession(restored,previous)))return;
   sessionRef.current=restored;setSession(restored);setConfirmFinish(false);setCommunity(EMPTY_COMMUNITY);
   if(restored){setMode(restored.mode);setNegative(restored.negative);setFilter(restored.filter);setTopic(restored.topic)}
   if(!initial)setStorageNotice(true);
  }
  restore(true);setReady(true);
  const update=(event:StorageEvent)=>{if(event.key===key||event.key===null)restore();else if(event.key==="oneshotgs:traps:v1")setStudy(readStudy())};
  const visible=()=>{if(document.visibilityState==="visible")restore()};
  const pageShow=(event:PageTransitionEvent)=>{if(event.persisted)restore()};
  const syncStudy=()=>setStudy(readStudy());window.addEventListener("oneshotgs-study-changed",syncStudy);window.addEventListener("storage",update);window.addEventListener("pageshow",pageShow);document.addEventListener("visibilitychange",visible);
  return()=>{window.removeEventListener("oneshotgs-study-changed",syncStudy);window.removeEventListener("storage",update);window.removeEventListener("pageshow",pageShow);document.removeEventListener("visibilitychange",visible)};
 },[key,questions,bpsc]);
 useEffect(()=>{if(ready){titleRef.current?.focus({preventScroll:true});panelRef.current?.scrollIntoView({block:"start",behavior:"auto"})}},[phase,index,session?.id,ready]);
 useEffect(()=>{if(confirmFinish)finishRef.current?.scrollIntoView({block:"nearest",behavior:"auto"})},[confirmFinish]);
 useEffect(()=>{
  if(phase!=="running")return;
  const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=""};
  window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);
 },[phase]);
 useEffect(()=>{
  if(!session)return;
  const done=session.phase==="done";
  if(!done&&(session.phase!=="running"||session.mode!=="practice"||session.answers[session.index]===null))return;
  const answers=done?session.answers.map((selected,i)=>({questionId:session.items[i].id,selected})):[{questionId:session.items[session.index].id,selected:session.answers[session.index]}];
  let cancelled=false;
  async function fetchStats(){
   try{
    const response=await fetch("/api/quiz-stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({bankId,learnerId:session!.learnerId,action:done?"finish":"answer",mode:session!.mode,negative:session!.negative,topic:session!.topic,format:session!.format,answers}),cache:"no-store",credentials:"same-origin"});
    if(!response.ok)throw Error("Community stats unavailable");
    const data=await response.json();
    if(!data.counts||typeof data.counts!=="object")throw Error("Community stats unavailable");
    if(!cancelled&&sessionRef.current?.id===session!.id)setCommunity(previous=>({counts:{...previous.counts,...data.counts},highestScore:done&&typeof data.highestScore==="number"?data.highestScore:previous.highestScore,error:false}));
   }catch{if(!cancelled&&sessionRef.current?.id===session!.id)setCommunity(previous=>({...previous,error:true}))}
  }
  void fetchStats();return()=>{cancelled=true};
 },[session,bankId]);
 const topics=[...new Set(questions.map(q=>q.topic))];
 const candidates=questions.filter(q=>(topic==="all"||q.topic===topic)&&(filter==="all"||(filter==="unattempted"?!study.results[q.id]:filter==="mistakes"?study.results[q.id]?.lastCorrect===false:filter==="due"?isDue(study.results[q.id]):study.bookmarks.includes(q.id))));
 const attempted=questions.filter(q=>study.results[q.id]).length,mistakes=questions.filter(q=>study.results[q.id]?.lastCorrect===false).length,bookmarks=questions.filter(q=>study.bookmarks.includes(q.id)).length;
 const count=candidates.length;
 function persist(next:Study){setStudy(next);setStudyOK(saveStudy(next))}
 function commit(next:QuizSession|null){if(next)next={...next,updatedAt:Date.now()};sessionRef.current=next;storageOKRef.current=saveSession(key,next);setSessionOK(storageOKRef.current);setSession(next);setStorageNotice(false)}
 // A click from a stale duplicate tab must not overwrite the latest saved attempt.
 function checkLatest(){
  if(!storageOKRef.current)return true;
  const saved=readSession(key,questions,bpsc);if(sameSession(saved,sessionRef.current))return true;
  sessionRef.current=saved;setSession(saved);setStudy(readStudy());setCommunity(EMPTY_COMMUNITY);setConfirmFinish(false);setStorageNotice(true);
  if(saved){setMode(saved.mode);setNegative(saved.negative);setFilter(saved.filter);setTopic(saved.topic)}
  return false;
 }
 function start(pool:Question[],retry?:Format){
  if(!checkLatest()||!pool.length||sessionRef.current?.phase==="running"||sessionRef.current?.phase==="paused")return;setConfirmFinish(false);
  const picked=fixed&&!retry?pool:shuffle(pool);
  const next:QuizSession={version:2,...(durationSeconds&&!retry?{durationSeconds,deadline:Date.now()+durationSeconds*1000}:{}),id:crypto.randomUUID(),learnerId:sessionRef.current?.learnerId??getLearnerId(),mode:retry?"practice":mode,negative,filter,format:retry??filter,topic,limit:"all",items:picked.map(q=>({id:q.id,order:bpsc?[...q.options.map((_,i)=>i),SKIP]:shuffle(q.options.map((_,i)=>i))})),answers:picked.map(()=>null),drafts:picked.map(()=>null),marked:picked.map(()=>false),index:0,phase:"running"};
  setCommunity(EMPTY_COMMUNITY);if(retry)setMode("practice");commit(next);trackEvent(retry?"mistakes_retried":"quiz_start",bankId,next.id);
 }
 function reattempt(){if(!checkLatest())return;const current=sessionRef.current;if(current?.phase!=="done")return;setConfirmFinish(false);setCommunity(EMPTY_COMMUNITY);const next=restartSession(current,crypto.randomUUID());commit(next);trackEvent("quiz_start",bankId,next.id)}
 function reset(){if(!checkLatest())return;setConfirmFinish(false);setCommunity(EMPTY_COMMUNITY);setFilter(initialFilter);setMode(durationSeconds?"exam":"practice");setTopic("all");setStudy(readStudy());commit(null)}
 function pause(){if(!checkLatest())return;const current=sessionRef.current;if(current?.phase==="running"&&!current.deadline){setConfirmFinish(false);commit(pauseSession(current));trackEvent("quiz_paused",bankId,current.id)}}
 function resume(){if(!checkLatest())return;const current=sessionRef.current;if(current?.phase==="paused"){commit(resumeSession(current));trackEvent("resume_succeeded",bankId,current.id)}}
 function choose(original:number|null){if(!checkLatest())return;const current=sessionRef.current;if(current){if(current.deadline&&Date.now()>=current.deadline){finish();return}commit(selectAnswer(current,original))}}
 function navigate(to:number){if(!checkLatest())return;setConfirmFinish(false);const current=sessionRef.current;if(current)commit(gotoQuestion(current,to))}
 function mark(){if(!checkLatest())return;const current=sessionRef.current;if(current)commit(toggleReview(current))}
 function finish(){
  if(!checkLatest())return;const current=sessionRef.current;if(!current||current.phase!=="running")return;
  setConfirmFinish(false);const done=finishSession(current);
  if(current.mode==="exam")persist(done.answers.reduce<Study>((data,a,i)=>a===SKIP||a===null?data:recordAnswer(data,done.items[i].id,a===questionMap.get(done.items[i].id)?.answer),studyOK?readStudy():study));
  commit(done);trackEvent("quiz_completed",bankId,done.id);
 }
 function submit(){
  if(!checkLatest())return;const current=sessionRef.current;if(!current)return;
  const next=submitPractice(current);if(next===current)return;
  const q=questionMap.get(next.items[next.index].id),answer=next.answers[next.index];
  if(q&&answer!==SKIP&&answer!==null)persist(recordAnswer(studyOK?readStudy():study,q.id,answer===q.answer));
  commit(next);if(answer!==SKIP)trackEvent("question_submitted",bankId,next.id+":"+next.items[next.index].id);
 }
 const finishLatest=useRef(finish);finishLatest.current=finish;
 useEffect(()=>{if(phase!=="running"||!session?.deadline)return;const deadline=session.deadline;function tick(){const now=Date.now();setClock(now);if(now>=deadline)finishLatest.current()}tick();const tid=window.setInterval(tick,1000);return()=>window.clearInterval(tid)},[phase,session?.deadline]);
 const remaining=session?.deadline?Math.max(0,Math.ceil((session.deadline-(clock||Date.now()))/1000)):null;
 const warning=!studyOK||!sessionOK?<p className="notice" role="alert">Browser storage is unavailable. Your progress may be lost if you leave or refresh.</p>:storageNotice?<p className="notice" role="status">Restored the latest saved test.</p>:null;
 if(!ready)return <section className="quiz-panel quiz-loading" role="status">Loading your saved test…</section>;
 if(phase==="paused")return <section className="quiz-panel" ref={panelRef} aria-label="Paused test">{warning}<div className="panel-head"><h2 tabIndex={-1} ref={titleRef}>Test saved</h2><span>{mode==="exam"?"Exam":"Practice"}</span></div><p>{answerCount(session!)} / {items.length} answered · Question {index+1}</p><div className="button-row"><button className="primary" onClick={resume}>Resume test →</button><button className="secondary" onClick={()=>{if(window.confirm("Discard this unfinished test and choose a new one?"))reset()}}>Discard &amp; start new</button></div></section>;
 if(phase==="setup")return <section className="quiz-panel" aria-label={title+" practice settings"} ref={panelRef}>
  {warning}<div className="panel-head"><h2 tabIndex={-1} ref={titleRef}>Practice test</h2><span>{questions.length} questions</span></div>
  <div className="progress-line"><span>{attempted} attempted</span><progress value={attempted} max={questions.length}/><span>{mistakes} mistakes · {bookmarks} saved</span></div>
  <div className="settings">
   {!fixed&&<><label>Topic<select aria-label="Topic" value={topic} onChange={e=>setTopic(e.target.value)}><option value="all">All topics</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label>
   <label>Question selection<select aria-label="Question selection" value={filter} onChange={e=>setFilter(e.target.value as Filter)}><option value="all">All questions</option>{bpsc&&<option value="unattempted">Unattempted ({questions.length-attempted})</option>}<option value="mistakes">Mistake notebook ({mistakes})</option><option value="bookmarks">Bookmarks ({bookmarks})</option><option value="due">Due for revision ({questions.filter(q=>isDue(study.results[q.id])).length})</option></select></label></>}
   <fieldset><legend>Mode</legend>{!durationSeconds&&<label className="radio-label"><input type="radio" name="mode" checked={mode==="practice"} onChange={()=>setMode("practice")}/> Practice — immediate {bpsc?"answers":"explanations"}</label>}<label className="radio-label"><input type="radio" name="mode" checked={mode==="exam"} onChange={()=>setMode("exam")}/> Exam — review after finishing</label>{mode==="exam"&&<label className="radio-label"><input type="checkbox" checked={negative} onChange={e=>setNegative(e.target.checked)}/> Negative marking ({bpsc?"−⅓":"−⅔"} for wrong answers)</label>}</fieldset>
  </div>
  {durationSeconds&&<p className="reference">Timed test · {Math.ceil(durationSeconds/60)} minutes. The clock keeps running if you leave or refresh.</p>}<button className="primary" onClick={()=>start(candidates)} disabled={!candidates.length}>Begin {mode==="exam"?"test":"practice"} ({count}) →</button>
  {ready&&!candidates.length&&<p className="notice">{filter==="due"?"Nothing due for revision right now. Return after more practice.":filter==="mistakes"?"No matching mistakes yet. Choose All questions to practise.":filter==="bookmarks"?"No matching saved questions yet. Bookmark questions during practice.":filter==="unattempted"?"All matching questions have been attempted. Try All questions or the mistake notebook.":"No questions match these filters yet. Choose a different selection."} <button className="text-button" onClick={()=>{setFilter("all");setTopic("all")}}>Show all questions</button></p>}
 </section>;
 if(phase==="done"){
  const result=bpsc?scoreBpsc(attempts,mode==="exam"&&negative):score(attempts,mode==="exam"&&negative);
  const incorrect=attempts.filter(a=>!a.correct&&a.selected!==SKIP).map(a=>a.item.q),skips=attempts.filter(a=>a.selected===SKIP).map(a=>a.item.q);
  return <section className="quiz-panel" ref={panelRef}>{warning}
   <div className="panel-head"><h2 tabIndex={-1} ref={titleRef}>Test complete</h2><span>{mode==="exam"?"Exam":"Practice"}</span></div>
   <div className="score-grid"><div><strong>{result.correct}/{attempts.length}</strong><span>Correct answers</span></div><div><strong>{result.accuracy}%</strong><span>Accuracy</span></div><div><strong>{Number(result.marks.toFixed(2))}/{attempts.length*(bpsc?1:2)}</strong><span>Marks</span></div></div>
   <div className="community-best"><span>Community best · self-practice</span><strong>{community.highestScore===null?(community.error?"Unavailable":"—"):Number(community.highestScore.toFixed(2))+" / "+(attempts.length*(bpsc?1:2))}</strong></div>
   <p>{result.wrong} incorrect{" · "+skips.length+" skipped"} · {mode==="exam"&&negative?"Negative marking applied":"No negative marking"}</p>
   <div className="button-row"><button className="primary" onClick={reattempt}>Reattempt test</button>{incorrect.length>0&&<button className="secondary" onClick={()=>start(incorrect,"retry-incorrect")}>Retry incorrect ({incorrect.length})</button>}{skips.length>0&&<button className="secondary" onClick={()=>start(skips,"retry-skipped")}>Retry skipped ({skips.length})</button>}<button className="secondary" onClick={reset}>Choose another test</button></div>
   <div className="result-share"><Share title={title} text={"I scored "+result.correct+"/"+attempts.length+" on OneShotGS. Try this test."}/></div><ReviewResults key={session!.id} attempts={attempts} marked={session!.marked} bpsc={bpsc} community={community}/>

  </section>
 }
 const item=items[index],q=item.q,answer=session!.answers[index],submitted=mode==="practice"&&answer!==null;
 const current:Attempt|undefined=submitted?{item,selected:answer!,correct:answer!==SKIP&&answer===q.answer}:undefined;
 const answered=answerCount(session!);
 return <section className="quiz-panel" aria-label="Question paper" ref={panelRef}>
  {warning}<div className="panel-head"><span>{mode==="practice"?"Practice":"Exam"} · {index+1} / {items.length}</span>{remaining!==null&&<strong className="quiz-timer" role="timer">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</strong>}<button className="text-button" aria-pressed={study.bookmarks.includes(q.id)} onClick={()=>persist(toggleBookmark(study,q.id))}>{study.bookmarks.includes(q.id)?"Saved ✓":"Bookmark +"}</button></div>
  <progress className="question-progress" aria-label="Answered questions" value={answered} max={items.length}/>
  <QuestionPalette session={session!} navigate={navigate}/>
  <p className="eyebrow topic">{q.topic}{q.difficulty?" · "+q.difficulty:""}</p>
  <h2 className={"question-title"+(bpsc?" bpsc-question":"")} tabIndex={-1} ref={titleRef}>{q.question}</h2>
  {q.statements.length>0&&<ol className="statements">{q.statements.map((s,i)=><li key={i}>{s}</li>)}</ol>}
  <fieldset className="options"><legend className="sr-only">Select one answer</legend>{item.order.map((original,display)=><label key={original} className={"option "+(selected===original?"selected ":"")+(submitted?(original===q.answer?"correct-option":selected===original&&original!==SKIP?"wrong-option":""):"")}><input type="radio" name="answer" value={original} checked={selected===original} onChange={()=>choose(original)} disabled={submitted}/><span className="letter">{String.fromCharCode(65+display)}.</span><span>{original===SKIP?"Skip / Do not attempt":q.options[original]}</span>{submitted&&original===q.answer&&<strong className="option-indicator">Correct</strong>}</label>)}</fieldset>
  <div className="quiz-tools"><button className="text-button review-toggle" aria-pressed={session!.marked[index]} onClick={mark}>{session!.marked[index]?"✓ Marked for review":"Mark for review"}</button>{!submitted&&selected!==null&&<button className="text-button neutral" onClick={()=>choose(null)}>Clear answer</button>}</div>
  {current&&<Explain attempt={current} bpsc={bpsc} community={community}/>}
  <div className="quiz-actions"><button className="secondary" onClick={()=>navigate(index-1)} disabled={index===0}>← Previous</button>{mode==="practice"&&!submitted&&<button className="primary" onClick={submit} disabled={selected===null}>Submit answer</button>}<button className={mode==="exam"||submitted?"primary":"secondary"} onClick={()=>index===items.length-1?setConfirmFinish(true):navigate(index+1)}>{index===items.length-1?"Finish →":"Next →"}</button></div>
  <div className="quiz-bottom">{session!.deadline?<span className="reference">Timer continues</span>:<button className="text-button neutral" onClick={pause}>Pause test</button>}{sessionOK&&<span className="saved-session">Progress auto-saved</span>}<button className="secondary finish-test" aria-expanded={confirmFinish} onClick={()=>setConfirmFinish(v=>!v)}>Finish test</button></div>
  <ReportQuestion key={q.id} questionId={q.id}/>{confirmFinish&&<section className="finish-confirm" aria-label="Confirm submission" ref={finishRef}><h3>Submit this test?</h3><p>{answered} answered · {items.length-answered} not attempted · {session!.marked.filter(Boolean).length} marked for review</p><p>{mode==="exam"?"You cannot change answers after submission.":"Unsubmitted choices will be skipped."}</p><div className="quiz-actions"><button className="secondary" onClick={()=>setConfirmFinish(false)}>Continue test</button><button className="primary" onClick={finish}>Submit test</button></div></section>}
 </section>
}


