import assert from 'node:assert/strict';
import {test} from 'node:test';
import {parseSession,gotoQuestion,selectAnswer,submitPractice,toggleReview,finishSession,answerCount,SKIP} from '../src/traps/quiz-session.ts';
import {score,scoreBpsc} from '../src/traps/study-store.ts';
const questions=Array.from({length:4},(_,i)=>({id:`q${i}`,options:['a','b','c','d'],answer:0}));
const uuid='12345678-1234-4234-8234-123456789abc';
function session(mode='exam',bpsc=false){return {version:2,id:uuid,learnerId:uuid,mode,negative:true,filter:'all',format:'all',topic:'all',limit:'25',items:questions.map(q=>({id:q.id,order:bpsc?[0,1,2,3,-1]:[3,2,1,0]})),answers:questions.map(()=>null),drafts:questions.map(()=>null),marked:questions.map(()=>false),index:0,phase:'running'}}
const roundtrip=(s,bpsc=false)=>parseSession(JSON.stringify(s),questions,bpsc);
test('exam navigation preserves choices, can edit and clear before finish; review state survives reload',()=>{
 let s=selectAnswer(session(),0);s=toggleReview(s);s=gotoQuestion(s,3);s=selectAnswer(s,1);s=gotoQuestion(s,0);s=roundtrip(s);
 assert.deepEqual(s.answers,[0,null,null,1]);assert.equal(s.marked[0],true);assert.equal(answerCount(s),2);s=selectAnswer(s,2);s=gotoQuestion(s,3);s=selectAnswer(s,null);
 assert.deepEqual(s.answers,[2,null,null,null]);s=finishSession(s);assert.deepEqual(s.answers,[2,-1,-1,-1]);assert.equal(s.phase,'done');assert.deepEqual(selectAnswer(s,0),s);assert.deepEqual(roundtrip(s),s);
});
test('practice keeps independent unsubmitted drafts; submits once, never overwrites graded answer',()=>{
 let s=selectAnswer(session('practice'),1);s=gotoQuestion(s,2);s=selectAnswer(s,0);s=submitPractice(s);s=gotoQuestion(s,0);s=roundtrip(s);
 assert.deepEqual(s.answers,[null,null,0,null]);assert.deepEqual(s.drafts,[1,null,null,null]);assert.equal(answerCount(s),1);s=submitPractice(s);s=selectAnswer(s,3);assert.equal(s.answers[0],1);assert.equal(s.drafts[0],null);assert.equal(submitPractice(s),s);s=gotoQuestion(s,1);s=selectAnswer(s,3);s=finishSession(s);assert.deepEqual(s.answers,[1,-1,0,-1]);assert.deepEqual(s.drafts,[null,null,null,null]);
});
test('migrates old exam selected answer and completed practice session without losing order',()=>{
 const {drafts,marked,...base}=session();let v1={...base,version:1,answers:[0],index:1,selected:2};let s=roundtrip(v1);assert.deepEqual(s.answers,[0,2,null,null]);assert.deepEqual(s.items,base.items);assert.equal(s.index,1);
 v1={...base,version:1,mode:'practice',answers:[0,1],index:1,selected:1};s=roundtrip(v1);assert.deepEqual(s.answers,[0,1,null,null]);assert.deepEqual(s.drafts,[null,null,null,null]);
 v1={...base,version:1,mode:'practice',answers:[0],index:1,selected:1};s=roundtrip(v1);assert.deepEqual(s.answers,[0,null,null,null]);assert.deepEqual(s.drafts,[null,1,null,null]);
 v1={...base,version:1,answers:[0,1,2,3],index:3,selected:3,phase:'done'};s=roundtrip(v1);assert.deepEqual(s.answers,[0,1,2,3]);assert.equal(s.phase,'done');
});
test('skip is zero marks in both modes, with accuracy based on attempted questions',()=>{
 let s=selectAnswer(session('exam',true),SKIP);assert.equal(answerCount(s),0);assert.deepEqual(roundtrip(s,true),s);
 const attempts=[{selected:0,correct:true},{selected:1,correct:false},{selected:SKIP,correct:false}];assert.deepEqual(score(attempts,true),{correct:1,wrong:1,accuracy:50,marks:2-2/3});assert.deepEqual(scoreBpsc(attempts,true),{correct:1,wrong:1,skipped:1,accuracy:50,marks:1-1/3});
});
test('invalid storage is rejected, out of range navigation is ignored',()=>{
 assert.equal(roundtrip({...session(),answers:[99,null,null,null]}),null);assert.equal(roundtrip({...session(),phase:'done'}),null);assert.equal(roundtrip({...session(),marked:[]}),null);assert.equal(roundtrip({...session(),drafts:[1,null,null,null]}),null);const s=session();assert.equal(gotoQuestion(s,-1),s);assert.equal(gotoQuestion(s,4),s);
});


test('pause, reopen and reattempt preserve or clear the right state',async()=>{
 const {pauseSession,resumeSession,restartSession}=await import('../src/traps/quiz-session.ts');
 let original=selectAnswer(session(),2);original=toggleReview(original);original=gotoQuestion(original,2);original=pauseSession(original);
 const restored=roundtrip(original);assert.equal(restored.phase,'paused');assert.equal(restored.answers[0],2);assert.equal(restored.marked[0],true);assert.equal(restored.index,2);assert.equal(selectAnswer(restored,1),restored);
 const done=finishSession(resumeSession(restored));const newId='12345678-1234-4234-8234-123456789abd';const fresh=restartSession(done,newId);
 assert.equal(fresh.id,newId);assert.equal(fresh.phase,'running');assert.equal(fresh.index,0);assert.deepEqual(fresh.items,done.items);assert.deepEqual(fresh.answers,[null,null,null,null]);assert.deepEqual(fresh.drafts,[null,null,null,null]);assert.deepEqual(fresh.marked,[false,false,false,false]);assert.equal(answerCount(fresh),0);
 assert.deepEqual(roundtrip(fresh),fresh);assert.equal(done.answers[0],2);
});
test('durable recovery, migration, discard tombstone and storage fallback',async()=>{
 const {readSession,saveSession,sessionKey}=await import('../src/traps/quiz-session.ts');
 const previousLocal=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),previousTab=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
 const use=(name,value)=>Object.defineProperty(globalThis,name,{value,configurable:true,writable:true});
 const local=store(),tab=store(),key=sessionKey('bank','all');
 try{
  use('localStorage',local);use('sessionStorage',tab);const saved=selectAnswer(session(),3);tab.setItem(key,JSON.stringify(saved));assert.deepEqual(readSession(key,questions,false),saved);assert.equal(tab.getItem(key),null);
  use('sessionStorage',store());assert.deepEqual(readSession(key,questions,false),saved);assert(saveSession(key,null));tab.setItem(key,JSON.stringify(saved));use('sessionStorage',tab);assert.equal(readSession(key,questions,false),null);
  use('localStorage',{getItem:()=>{throw Error('blocked')},setItem:()=>{throw Error('blocked')}});assert(saveSession(key,saved));assert.deepEqual(readSession(key,questions,false),saved);
  assert(saveSession(key,null));assert.equal(readSession(key,questions,false),null);
 }finally{if(previousLocal)Object.defineProperty(globalThis,'localStorage',previousLocal);else delete globalThis.localStorage;if(previousTab)Object.defineProperty(globalThis,'sessionStorage',previousTab);else delete globalThis.sessionStorage}
});
