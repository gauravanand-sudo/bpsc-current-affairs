import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {EMPTY,recordAnswer,toggleBookmark,score,shuffle,readStudy,saveStudy,STORAGE_KEY} from "../src/traps/study-store.ts";
const bank=JSON.parse(readFileSync(new URL("../data/traps/polity.json",import.meta.url)));
test("bank structure and unique IDs",()=>{const ids=new Set();for(const q of bank.questions){assert(!ids.has(q.id));ids.add(q.id);assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert(q.answer>=0&&q.answer<4);assert.equal(q.statements.length,q.explanations.length);assert(bank.chapters.some(c=>c.id===q.chapter&&c.topics.includes(q.topic)));assert(q.reference.url.startsWith("https://"));assert(q.verification.status.includes("approval pending"))}});
test("scoring and negative marking",()=>{assert.deepEqual(score([{correct:true},{correct:false}],false),{correct:1,wrong:1,accuracy:50,marks:2});assert.equal(score([{correct:true},{correct:false}],true).marks,2-2/3)});
test("mistakes clear on later correct answer, attempts accumulate",()=>{let data=recordAnswer(EMPTY,"q",false);assert(!data.results.q.lastCorrect);data=recordAnswer(data,"q",true);assert.equal(data.results.q.attempts,2);assert.equal(data.results.q.correct,1);assert.equal(data.results.q.lastCorrect,true);assert(data.results.q.dueAt>Date.now());assert.deepEqual(EMPTY.results,{})});
test("bookmark toggle and local storage roundtrip",()=>{const memory=new Map();globalThis.localStorage={getItem:key=>memory.get(key)||null,setItem:(key,value)=>memory.set(key,value)};let data=toggleBookmark(recordAnswer(EMPTY,"q",false),"q");assert(saveStudy(data));assert(memory.has(STORAGE_KEY));assert.deepEqual(readStudy(),data);assert.deepEqual(toggleBookmark(data,"q").bookmarks,[]);delete globalThis.localStorage});
test("shuffling preserves option mapping and membership",()=>{const source=[0,1,2,3];for(let i=0;i<30;i++){const shuffled=shuffle(source);assert.deepEqual([...shuffled].sort(),source)}assert.deepEqual(source,[0,1,2,3])});

