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
