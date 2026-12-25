"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {getLearnerId,readSession,saveSession,sessionKey,SKIP,gotoQuestion,selectAnswer,submitPractice,toggleReview,finishSession,answerCount,type QuizSession,type Mode,type Filter,type Format} from "./quiz-session";
import type {Question} from "./catalog";
import {EMPTY,readStudy,saveStudy,recordAnswer,toggleBookmark,score,scoreBpsc,shuffle,type Study} from "./study-store";

type Item={q:Question;order:number[]};
type Attempt={item:Item;selected:number;correct:boolean};
type Counts={correct:number;wrong:number};
type Community={counts:Record<string,Counts>;highestScore:number|null;error:boolean};
const EMPTY_COMMUNITY:Community={counts:{},highestScore:null,error:false};
const num=(n:number)=>n.toLocaleString("en-IN");
function CommunityLine({counts,error}:{counts?:Counts;error:boolean}){return <p className="community-line" title="First submitted answers per browser; skipped answers are not counted.">{counts?<><span>Community</span><span className="community-correct"><strong>{num(counts.correct)}</strong> correct</span><span className="community-wrong"><strong>{num(counts.wrong)}</strong> wrong</span></>:error?"Community stats unavailable":"Community stats loading…"}</p>}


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
function QuestionPalette({session,navigate}:{session:QuizSession;navigate:(index:number)=>void}){
 const gridRef=useRef<HTMLDivElement>(null),activeRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const grid=gridRef.current,active=activeRef.current;if(!grid||!active)return;const g=grid.getBoundingClientRect(),a=active.getBoundingClientRect();if(a.bottom>g.bottom)grid.scrollTop+=a.bottom-g.bottom+4;else if(a.top<g.top)grid.scrollTop+=a.top-g.top-4},[session.index]);
 return <details className="question-palette" open>
  <summary><span>Questions</span><span>{answerCount(session)} / {session.items.length} answered</span></summary>
  <div className="palette-grid" ref={gridRef} role="group" aria-label="Navigate to question">{session.items.map((item,i)=>{
   const answer=session.answers[i],status=answer!==null&&answer!==SKIP?"answered":answer===SKIP?"skipped":session.drafts[i]!==null?"draft":"unanswered",marked=session.marked[i],active=session.index===i;
   return <button key={item.id} type="button" ref={active?activeRef:null} className={`palette-cell ${status}${marked?" marked":""}${active?" current":""}`} aria-current={active?"step":undefined} aria-label={`Question ${i+1}, ${status}${marked?", marked for review":""}`} onClick={()=>navigate(i)}>{i+1}{marked&&<i aria-hidden="true"/>}</button>
  })}</div>
  <div className="palette-legend"><span><i className="legend-answered"/>Answered</span><span><i/>Unanswered</span><span><i className="legend-marked"/>Review</span><span><i className="legend-current"/>Current</span>{session.mode==="practice"&&session.drafts.some(v=>v!==null)&&<span><i className="legend-draft"/>Draft</span>}{session.answers.includes(SKIP)&&<span><i className="legend-skipped"/>Skipped</span>}</div>
 </details>
}
export default function QuizEngine({questions,title,bankId,initialFilter="all",variant="upsc"}:{questions:Question[];title:string;bankId:string;initialFilter?:Filter;variant?:"upsc"|"bpsc"}){
 const bpsc=variant==="bpsc";
 const [study,setStudy]=useState<Study>(EMPTY),[ready,setReady]=useState(false),[studyOK,setStudyOK]=useState(true),[sessionOK,setSessionOK]=useState(true);
 const [setupMode,setMode]=useState<Mode>("practice"),[setupNegative,setNegative]=useState(true),[setupFilter,setFilter]=useState<Filter>(initialFilter),[setupTopic,setTopic]=useState("all"),[setupLimit,setLimit]=useState("25");
 const [session,setSession]=useState<QuizSession|null>(null),[community,setCommunity]=useState<Community>(EMPTY_COMMUNITY),[confirmFinish,setConfirmFinish]=useState(false);
 const sessionRef=useRef<QuizSession|null>(null),titleRef=useRef<HTMLHeadingElement>(null),panelRef=useRef<HTMLElement>(null);
 const key=sessionKey(bankId,initialFilter);
 const questionMap=useMemo(()=>new Map(questions.map(q=>[q.id,q])),[questions]);
 const mode=session?.mode??setupMode,negative=session?.negative??setupNegative,filter=session?.filter??setupFilter,topic=session?.topic??setupTopic,limit=session?.limit??setupLimit;
 const phase=session?.phase??"setup",index=session?.index??0,selected=session?(session.answers[index]??session.drafts[index]):null;
 const items:Item[]=session?.items.map(item=>({q:questionMap.get(item.id)!,order:item.order}))??[];
 const attempts:Attempt[]=session?.answers.flatMap((answer,i)=>answer===null?[]:[{item:items[i],selected:answer,correct:answer!==SKIP&&answer===items[i].q.answer}])??[];
 useEffect(()=>{
  setStudy(readStudy());const restored=readSession(key,questions,bpsc);sessionRef.current=restored;setSession(restored);
  if(restored){setMode(restored.mode);setNegative(restored.negative);setFilter(restored.filter);setTopic(restored.topic);setLimit(restored.limit)}
  setCommunity(EMPTY_COMMUNITY);setReady(true);
  const update=()=>setStudy(readStudy());window.addEventListener("storage",update);return()=>window.removeEventListener("storage",update);
 },[key,questions,bpsc]);
 useEffect(()=>{if(phase!=="setup"){titleRef.current?.focus({preventScroll:true});panelRef.current?.scrollIntoView({block:"start"})}},[phase,index]);
 useEffect(()=>{
  if(phase!=="running")return;
  const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=""};
  window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);
 },[phase]);
 useEffect(()=>{
  if(!session)return;
  const done=session.phase==="done";
  if(!done&&(session.mode!=="practice"||session.answers[session.index]===null))return;
  const answers=done?session.answers.map((selected,i)=>({questionId:session.items[i].id,selected})):[{questionId:session.items[session.index].id,selected:session.answers[session.index]}];
  let cancelled=false;
  async function fetchStats(){
   try{
    const response=await fetch("/api/quiz-stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({bankId,learnerId:session!.learnerId,action:done?"finish":"answer",mode:session!.mode,negative:session!.negative,topic:session!.topic,format:session!.format,answers}),cache:"no-store",credentials:"same-origin"});
    if(!response.ok)throw Error("Community stats unavailable");
    const data=await response.json();
    if(!data.counts||typeof data.counts!=="object")throw Error("Community stats unavailable");
    if(!cancelled)setCommunity(previous=>({counts:{...previous.counts,...data.counts},highestScore:done&&typeof data.highestScore==="number"?data.highestScore:previous.highestScore,error:false}));
   }catch{if(!cancelled)setCommunity(previous=>({...previous,error:true}))}
  }
  void fetchStats();return()=>{cancelled=true};
 },[session,bankId]);
 const topics=[...new Set(questions.map(q=>q.topic))];
 const candidates=questions.filter(q=>(topic==="all"||q.topic===topic)&&(filter==="all"||(filter==="unattempted"?!study.results[q.id]:filter==="mistakes"?study.results[q.id]?.lastCorrect===false:study.bookmarks.includes(q.id))));
 const attempted=questions.filter(q=>study.results[q.id]).length,mistakes=questions.filter(q=>study.results[q.id]?.lastCorrect===false).length,bookmarks=questions.filter(q=>study.bookmarks.includes(q.id)).length;
 const count=bpsc&&limit!=="all"?Math.min(Number(limit),candidates.length):candidates.length;
 function persist(next:Study){setStudy(next);setStudyOK(saveStudy(next))}
 function commit(next:QuizSession|null){sessionRef.current=next;setSessionOK(saveSession(key,next));setSession(next)}
 function start(pool:Question[],respectLimit=true,retry?:Format){
  if(!pool.length)return;setConfirmFinish(false);
  const picked=shuffle(pool).slice(0,bpsc&&respectLimit&&limit!=="all"?Number(limit):pool.length);
  const next:QuizSession={version:2,id:crypto.randomUUID(),learnerId:sessionRef.current?.learnerId??getLearnerId(),mode:retry?"practice":mode,negative,filter,format:retry??filter,topic,limit,items:picked.map(q=>({id:q.id,order:bpsc?[...q.options.map((_,i)=>i),SKIP]:shuffle(q.options.map((_,i)=>i))})),answers:picked.map(()=>null),drafts:picked.map(()=>null),marked:picked.map(()=>false),index:0,phase:"running"};
  setCommunity(EMPTY_COMMUNITY);if(retry)setMode("practice");commit(next);
 }
 function reset(){setConfirmFinish(false);setCommunity(EMPTY_COMMUNITY);commit(null)}
 function choose(original:number|null){const current=sessionRef.current;if(current)commit(selectAnswer(current,original))}
 function navigate(to:number){setConfirmFinish(false);const current=sessionRef.current;if(current)commit(gotoQuestion(current,to))}
 function mark(){const current=sessionRef.current;if(current)commit(toggleReview(current))}
 function finish(){
  const current=sessionRef.current;if(!current||current.phase!=="running")return;
  setConfirmFinish(false);const done=finishSession(current);
  if(current.mode==="exam")persist(done.answers.reduce<Study>((data,a,i)=>a===SKIP||a===null?data:recordAnswer(data,done.items[i].id,a===questionMap.get(done.items[i].id)?.answer),studyOK?readStudy():study));
  commit(done);
 }
 function submit(){
  const current=sessionRef.current;if(!current)return;
  const next=submitPractice(current);if(next===current)return;
  const q=questionMap.get(next.items[next.index].id),answer=next.answers[next.index];
  if(q&&answer!==SKIP&&answer!==null)persist(recordAnswer(studyOK?readStudy():study,q.id,answer===q.answer));
  commit(next);
 }
 const warning=!studyOK||!sessionOK?<p className="notice" role="alert">Browser storage is unavailable. Your progress may be lost if you leave or refresh.</p>:null;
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
  return <section className="quiz-panel" ref={panelRef}>{warning}
   <div className="panel-head"><h2 tabIndex={-1} ref={titleRef}>Test complete</h2><span>{mode==="exam"?"Exam":"Practice"}</span></div>
   <div className="score-grid"><div><strong>{result.correct}/{attempts.length}</strong><span>Correct answers</span></div><div><strong>{result.accuracy}%</strong><span>Accuracy</span></div><div><strong>{Number(result.marks.toFixed(2))}/{attempts.length*(bpsc?1:2)}</strong><span>Marks</span></div></div>
   <div className="community-best"><span>Highest score · same test format</span><strong>{community.highestScore===null?(community.error?"Unavailable":"—"):Number(community.highestScore.toFixed(2))+" / "+(attempts.length*(bpsc?1:2))}</strong></div>
   <p>{result.wrong} incorrect{" · "+skips.length+" skipped"} · {mode==="exam"&&negative?"Negative marking applied":"No negative marking"}</p>
   <div className="button-row">{incorrect.length>0&&<button className="primary" onClick={()=>start(incorrect,false,"retry-incorrect")}>Retry incorrect ({incorrect.length})</button>}{skips.length>0&&<button className="secondary" onClick={()=>start(skips,false,"retry-skipped")}>Retry skipped ({skips.length})</button>}<button className="secondary" onClick={reset}>Choose another test</button></div>
   <h3>Review answers</h3><div className="review-list">{attempts.map((a,i)=><details key={a.item.q.id}><summary>{i+1}. {a.item.q.topic} — {outcome(a)}</summary><p className={bpsc?"bpsc-question":undefined}>{a.item.q.question}</p>{a.item.q.statements.length>0&&<ol>{a.item.q.statements.map((st,j)=><li key={j}>{st}</li>)}</ol>}<p><strong>Your answer:</strong> {a.selected===SKIP?"Skipped":a.item.q.options[a.selected]}</p><Explain attempt={a} bpsc={bpsc} community={community}/></details>)}</div>
  </section>
 }
 const item=items[index],q=item.q,answer=session!.answers[index],submitted=mode==="practice"&&answer!==null;
 const current:Attempt|undefined=submitted?{item,selected:answer!,correct:answer!==SKIP&&answer===q.answer}:undefined;
 const answered=answerCount(session!);
 return <section className="quiz-panel" aria-label="Question paper" ref={panelRef}>
  {warning}<div className="panel-head"><span>{mode==="practice"?"Practice":"Exam"} · {index+1} / {items.length}</span><button className="text-button" aria-pressed={study.bookmarks.includes(q.id)} onClick={()=>persist(toggleBookmark(study,q.id))}>{study.bookmarks.includes(q.id)?"Saved ✓":"Bookmark +"}</button></div>
  <progress className="question-progress" aria-label="Answered questions" value={answered} max={items.length}/>
  <QuestionPalette session={session!} navigate={navigate}/>
  <p className="eyebrow topic">{q.topic}{q.difficulty?" · "+q.difficulty:""}</p>
  <h2 className={"question-title"+(bpsc?" bpsc-question":"")} tabIndex={-1} ref={titleRef}>{q.question}</h2>
  {q.statements.length>0&&<ol className="statements">{q.statements.map((s,i)=><li key={i}>{s}</li>)}</ol>}
  <fieldset className="options"><legend className="sr-only">Select one answer</legend>{item.order.map((original,display)=><label key={original} className={"option "+(selected===original?"selected ":"")+(submitted?(original===q.answer?"correct-option":selected===original&&original!==SKIP?"wrong-option":""):"")}><input type="radio" name="answer" value={original} checked={selected===original} onChange={()=>choose(original)} disabled={submitted}/><span className="letter">{String.fromCharCode(65+display)}.</span><span>{original===SKIP?"Skip / Do not attempt":q.options[original]}</span>{submitted&&original===q.answer&&<strong className="option-indicator">Correct</strong>}</label>)}</fieldset>
  <div className="quiz-tools"><button className="text-button review-toggle" aria-pressed={session!.marked[index]} onClick={mark}>{session!.marked[index]?"✓ Marked for review":"Mark for review"}</button>{!submitted&&selected!==null&&<button className="text-button neutral" onClick={()=>choose(null)}>Clear answer</button>}</div>
  {current&&<Explain attempt={current} bpsc={bpsc} community={community}/>}
  <div className="quiz-actions"><button className="secondary" onClick={()=>navigate(index-1)} disabled={index===0}>← Previous</button>{mode==="practice"&&!submitted&&<button className="primary" onClick={submit} disabled={selected===null}>Submit answer</button>}<button className={mode==="exam"||submitted?"primary":"secondary"} onClick={()=>navigate(index+1)} disabled={index===items.length-1}>Next →</button></div>
  <div className="quiz-bottom"><button className="text-button neutral" onClick={()=>{if(window.confirm("Exit and discard this saved test? Submitted practice answers remain in your progress; unfinished exam answers are discarded."))reset()}}>Exit test</button>{sessionOK&&<span className="saved-session">Progress auto-saved</span>}<button className="secondary finish-test" aria-expanded={confirmFinish} onClick={()=>setConfirmFinish(v=>!v)}>Finish test</button></div>
  {confirmFinish&&<section className="finish-confirm" aria-label="Confirm submission"><h3>Submit this test?</h3><p>{answered} answered · {items.length-answered} not attempted · {session!.marked.filter(Boolean).length} marked for review</p><p>{mode==="exam"?"You cannot change answers after submission.":"Unsubmitted choices will be skipped."}</p><div className="quiz-actions"><button className="secondary" onClick={()=>setConfirmFinish(false)}>Continue test</button><button className="primary" onClick={finish}>Submit test</button></div></section>}
 </section>
}
