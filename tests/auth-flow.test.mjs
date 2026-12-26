import {test} from "node:test";
import assert from "node:assert/strict";
import {registerHooks} from "node:module";
registerHooks({resolve(specifier,context,nextResolve){return nextResolve(specifier==="./options"&&context.parentURL?.endsWith("/auth-flow.ts")?"./options.ts":specifier,context)}});
const {canonicalAccountURL,parsePending}=await import("../src/partners/auth-flow.ts");
test("apex account page routes to the same origin as OAuth fallback",()=>{
 assert.equal(canonicalAccountURL("oneshotgs.com","/partner",{exam:"bpsc"}),"https://www.oneshotgs.com/partner?exam=bpsc");
 assert.equal(canonicalAccountURL("oneshotgs.com","/partner/chat",{exam:"upsc",code:"test",next:"https://evil.example"}),"https://www.oneshotgs.com/partner/chat?exam=upsc&code=test");
 assert.equal(canonicalAccountURL("www.oneshotgs.com","/profile",{}),null);
 assert.equal(canonicalAccountURL("preview.vercel.app","/profile",{}),null);
});
test("OAuth pending route preserves only known internal destinations and current requests",()=>{
 const now=1000000;
 assert.deepEqual(parsePending(JSON.stringify({exam:"bpsc",destination:"/partner/chat",at:now}),now),{exam:"bpsc",destination:"/partner/chat",at:now});
 assert.equal(parsePending(JSON.stringify({exam:"upsc",destination:"https://evil.example",at:now}),now).destination,"/partner");
 assert.equal(parsePending(JSON.stringify({exam:"bad",at:now}),now),null);
 assert.equal(parsePending(JSON.stringify({exam:"bpsc",at:now-1200001}),now),null);
 assert.equal(parsePending(JSON.stringify({exam:"bpsc",at:now+2000}),now),null);
});
