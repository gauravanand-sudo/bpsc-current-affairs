import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {scoreBpsc,EMPTY,recordAnswer} from "../src/traps/study-store.ts";
const counts={"bihar-sep-oct-2026":202,"national-nov-2026":359,"national-oct-2026":113,"national-sep-2026":108,"national-aug-2026":76,"surveyNational-mcq":54,"surveyBihar-mcq":55,"budgetNational-mcq":52,"budgetBihar-mcq":45};
const audit=JSON.parse(readFileSync(new URL("../data/bpsc/audit.json",import.meta.url)));
test("all nine PDF banks contain exactly the source question counts and valid keys",()=>{
 const ids=new Set();let total=0,notes=0;
 for(const [bank,count] of Object.entries(counts)){
  const qs=JSON.parse(readFileSync(new URL("../data/bpsc/"+bank+".json",import.meta.url)));
  assert.equal(qs.length,count);
  for(const [i,q] of qs.entries()){
   assert.equal(q.sourceNumber,i+1);assert(!ids.has(q.id));ids.add(q.id);assert.equal(q.chapter,bank);assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert(q.options.every(Boolean));assert(q.answer>=0&&q.answer<4);assert.equal(q.originalAnswer,"ABCD"[q.answer]);assert(q.question&&q.topic&&q.sourceCode);assert(q.reference.url.endsWith("#page="+q.pdfPage));assert(q.reference.url.startsWith("/pdfs/bpsc/"));assert(q.verification.status.includes("no independent fact verification"));if(q.explanations.length)notes++;
  }
  const report=audit.find(x=>x.bank===bank);assert.equal(report.parsed,count);assert(report.sequential);assert.deepEqual(report.errors,[]);assert.deepEqual(report.mismatches,[]);
  total+=count;
 }
 assert.equal(total,1064);assert.equal(notes,620);
});
test("BPSC scoring distinguishes wrong and skipped answers",()=>{const items=[{correct:true,selected:0},{correct:false,selected:3},{correct:false,selected:-1}];assert.deepEqual(scoreBpsc(items,false),{correct:1,wrong:1,skipped:1,accuracy:50,marks:1});assert.equal(scoreBpsc(items,true).marks,1-1/3);assert.deepEqual(scoreBpsc([{correct:false,selected:-1}],true),{correct:0,wrong:0,skipped:1,accuracy:0,marks:0});});
test("unique BPSC IDs do not collide with UPSC progress",()=>{const a=recordAnswer(EMPTY,"BPSC-BIHAR-SEP-OCT-2026-001",false);assert.equal(a.results["BPSC-BIHAR-SEP-OCT-2026-001"].lastCorrect,false);assert.equal(a.results["POL-FR-001"],undefined);});
