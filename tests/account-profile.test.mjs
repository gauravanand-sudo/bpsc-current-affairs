import {test} from "node:test";
import assert from "node:assert/strict";
import {registerHooks} from "node:module";
registerHooks({resolve(specifier,context,nextResolve){return nextResolve(specifier==="./options"&&context.parentURL?.endsWith("/profile.ts")?"./options.ts":specifier,context)}});
const {defaultPlan,cleanPlan,initials,summarizeStudy}=await import("../src/partners/profile.ts");
test("account plan validates every field and trims display name",()=>{
 const x=defaultPlan("bpsc");assert.deepEqual(cleanPlan({...x,display_name:"  Aspirant  "}),{...x,display_name:"Aspirant"});
 for(const invalid of [{exam:"invalid"},{focus:"bad"},{slot:"invalid"},{goal:1},{target_year:2026},{target_year:"2027"},{language:"other"},{stage:"other"},{display_name:"x".repeat(61)},{display_name:"bad\nname"}])assert.equal(cleanPlan({...x,...invalid}),null);
 assert.equal(cleanPlan(null),null);assert.equal(cleanPlan({}),null);
});
test("initials are private and display safely",()=>{assert.equal(initials(""),"OS");assert.equal(initials("First Last"),"FL");assert.equal(initials("नमस्ते दुनिया"),"नद")});
test("device statistics use actual valid attempts and deduplicate bookmarks",()=>{
 assert.deepEqual(summarizeStudy({results:{a:{attempts:3,correct:2,lastCorrect:true},b:{attempts:1,correct:0,lastCorrect:false},c:{attempts:0,correct:20}},bookmarks:["a","a","b"]}),{questions:2,attempts:4,accuracy:50,mistakes:1,bookmarks:2});
 assert.deepEqual(summarizeStudy(null),{questions:0,attempts:0,accuracy:null,mistakes:0,bookmarks:0});
});
