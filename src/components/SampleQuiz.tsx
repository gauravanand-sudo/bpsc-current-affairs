"use client";
import {useState} from "react";
type Item={question:string;options:string[];answer:number;explanation:string};
export default function SampleQuiz({items,exam}:{items:Item[];exam:string}){
 const [selected,setSelected]=useState<Record<number,number>>({});const [checked,setChecked]=useState(false);
 const count=items.filter((x,i)=>selected[i]===x.answer).length;
 return <section className="v3-section os-quiz" id="sample-test"><div className="v3-heading"><div className="v3-eyebrow">TRY THE METHOD · FREE</div><h2>Four-question concept check</h2><p>Attempt these original {exam} practice items. This sample uses one point per correct answer, not full exam scoring.</p></div>
 <div className="os-quiz-questions">{items.map((item,i)=><fieldset key={i} className="os-quiz-item"><legend>{i+1}. {item.question}</legend><div className="os-quiz-options">{item.options.map((opt,j)=><label key={j} className={checked?(j===item.answer?"os-quiz-correct":selected[i]===j?"os-quiz-wrong":""):""}><input type="radio" name={"q"+i} value={j} checked={selected[i]===j} disabled={checked} onChange={()=>setSelected(prev=>({...prev,[i]:j}))}/><span>{String.fromCharCode(65+j)}. {opt}</span></label>)}</div>{checked&&<div className="os-quiz-feedback"><strong>{selected[i]===item.answer?"Correct":"Review this concept"}</strong><p>{item.explanation}</p></div>}</fieldset>)}</div>
 <div className="os-quiz-summary" aria-live="polite">{checked?<><strong>{count} / {items.length} correct</strong><p>Review the explanations and revisit missed concepts tomorrow.</p><button type="button" className="v3-btn v3-outline" onClick={()=>{setSelected({});setChecked(false)}}>Try again</button></>:<><span>{Object.keys(selected).length} of {items.length} answered</span><button type="button" disabled={Object.keys(selected).length!==items.length} className="v3-btn v3-blue" onClick={()=>setChecked(true)}>Check my answers →</button></>}</div>
 </section>
}
