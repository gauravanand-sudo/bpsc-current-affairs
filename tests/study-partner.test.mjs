import {test} from "node:test";
import assert from "node:assert/strict";
import {rankCandidates,matchReasons} from "../src/partners/options.ts";
const me={id:"me",alias:"Aspirant A",exam:"bpsc",focus:"current-affairs",slot:"evening",goal:25};
const profile=(id,overrides={})=>({...me,id,alias:"Aspirant "+id,...overrides});
test("match same exam only, closest focus and timing first, daily target breaks ties",()=>{
 const candidates=[profile("wrong-exam",{exam:"upsc"}),profile("other-focus",{focus:"static-gs"}),profile("other-time",{slot:"morning"}),profile("far-goal",{goal:100}),profile("exact"),profile("flexible",{slot:"flexible",goal:50}),me];
 assert.deepEqual(rankCandidates(me,candidates).map(p=>p.id),["exact","flexible","far-goal","other-time","other-focus"]);
 assert.equal(candidates.length,7);
});
test("explain only actual alignment without artificial scores",()=>{
 assert.deepEqual(matchReasons(me,profile("exact")),["Same focus","Same study time","Same daily target"]);
 assert.deepEqual(matchReasons(me,profile("flex",{focus:"mixed",slot:"flexible",goal:100})),["Flexible timing"]);
 assert.deepEqual(matchReasons(me,profile("other",{focus:"mixed",slot:"morning",goal:100})),["Same exam"]);
 assert.deepEqual(matchReasons(me,profile("different",{exam:"upsc"})),[]);
});
const {cleanSharedName,partnerName,partnerInitials}=await import("../src/partners/options.ts");
test("study names are familiar, explicitly shared and never contact details",()=>{
 assert.equal(cleanSharedName("  Ananya   Singh  "),"Ananya Singh");
 assert.equal(cleanSharedName("कविता शर्मा"),"कविता शर्मा");
 assert.equal(cleanSharedName("someone@example.com"),undefined);
 assert.equal(cleanSharedName("+91 9000000000"),undefined);
 assert.equal(cleanSharedName(null),null);
 assert.equal(partnerName({...me,displayName:"Ananya Singh"}),"Ananya Singh");
 assert.equal(partnerInitials({...me,displayName:"Ananya Singh"}),"AS");
 assert.equal(partnerName({...me,displayName:null}),"Name pending");
});
