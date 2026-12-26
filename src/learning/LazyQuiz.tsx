"use client";
import {useEffect,useState} from "react";
import type {Question} from "@/traps/catalog";
import type {Filter} from "@/traps/quiz-session";
import QuizEngine from "@/traps/QuizEngine";
export default function LazyQuiz({bankId,title,variant,initialFilter="all"}:{bankId:string;title:string;variant:"bpsc"|"upsc";initialFilter?:Filter}){
 const [questions,setQuestions]=useState<Question[]|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{const abort=new AbortController();setError(false);fetch("/api/learning-bank/"+encodeURIComponent(bankId),{signal:abort.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{if(!Array.isArray(data.questions)||!data.questions.length)throw Error();setQuestions(data.questions)}).catch(()=>{if(!abort.signal.aborted)setError(true)});return()=>abort.abort()},[bankId,retry]);
 if(error)return <section className="quiz-panel"><p role="alert">Could not load the questions. Your saved test has not been changed.</p><button className="primary" onClick={()=>setRetry(v=>v+1)}>Try again</button></section>;
 if(!questions)return <section className="quiz-panel quiz-loading" role="status">Loading questions…</section>;
 return <QuizEngine questions={questions} bankId={bankId} title={title} variant={variant} initialFilter={initialFilter}/>;
}
