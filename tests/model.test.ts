import test from "node:test";
import assert from "node:assert/strict";
import {defaultData,parseData,splitWords,validateList,makeSession,makeResult,recordResult,revisionLists,calculateStats} from "../lib/model.ts";
const list={id:"k",name:"Hindi",lang:"hi-IN" as const,words:["कमल","किताब"]};
test("legacy storage keys and settings stay compatible",()=>{
 const old={lists:[list],history:[],difficult:[],settings:{rate:.65,interval:12}};
 const parsed=parseData(JSON.stringify(old)); assert.deepEqual(parsed.lists,[list]);assert.equal(parsed.settings.rate,.65);assert.deepEqual(parsed.settings.voices,{});
});
test("parse, deduplicate and validate word lists",()=>{assert.deepEqual(splitWords(" कमल, किताब; कमल\nफूल "),["कमल","किताब","फूल"]);assert.equal(validateList("x","hi-IN",["कमल"]),null);assert.ok(validateList("x","hi-IN",[]));assert.ok(validateList("x","invalid",["a"]));});
test("results update revision and progress; completing retry removes it",()=>{
 const marked={...makeSession(list),marks:["correct","retry"] as const};
 const session={...marked,marks:[...marked.marks]};
 const result=makeResult(session,"r","2026-12-21T12:00:00Z")!;
 const data=recordResult(defaultData(),session,result);
 assert.equal(data.history[0].correct,1);assert.equal(revisionLists(data)[0].words[0],"किताब");
 const retry={...makeSession(revisionLists(data)[0]),marks:["correct" as const]};
 const revised=recordResult(data,retry,makeResult(retry)!);assert.equal(revised.difficult.length,0);assert.equal(revised.history.length,2);
});
test("guide scores never enter real history",()=>{
 const s={...makeSession(list,true),marks:["correct","retry"] as ("correct"|"retry")[]};
 const data=defaultData();assert.equal(recordResult(data,s,makeResult(s)!),data);
});
test("incomplete reviews cannot finish",()=>assert.equal(makeResult(makeSession(list)),null));
test("accuracy and streak",()=>{
 const s={...makeSession(list),marks:["correct","retry"] as ("correct"|"retry")[]};
 const now=new Date(2026,11,21,12);
 const data=recordResult(defaultData(),s,makeResult(s,"id",now.toISOString())!);
 assert.deepEqual(calculateStats(data,now),{sessions:1,accuracy:50,streak:1,revision:1});
});
