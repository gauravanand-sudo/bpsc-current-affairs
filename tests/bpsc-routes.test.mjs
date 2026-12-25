import assert from "node:assert/strict";
import {test} from "node:test";
import {bpscQuizIds,bpscQuizPath,bpscQuizParams,bpscPaths,bpscSections} from "../src/bpsc/catalog.ts";
test("every BPSC quiz is in its existing resource folder",()=>{
 const scopes=["bihar","national","surveyNational","surveyBihar","budgetNational","budgetBihar"];
 const ids=[];
 for(const scope of scopes){const params=bpscQuizParams(scope);assert.equal(params.length,bpscSections[scope].resources.length);for(const {bank} of params){ids.push(bank);assert.equal(bpscQuizPath(bank),bpscPaths[scope]+"/quiz/"+bank);}}
 assert.deepEqual(ids.slice().sort(),[...bpscQuizIds].sort());assert.equal(new Set(ids).size,9);
});
