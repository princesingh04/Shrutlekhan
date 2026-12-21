import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,statSync} from "node:fs";
import {samples} from "../lib/lessons.ts";
import {guideCopy,guideSteps} from "../lib/guide-copy.ts";
import {bundledAudio} from "../lib/bundled-audio.ts";
test("all starter words and guide instructions have bundled audio",()=>{
 const paths=new Set<string>();
 for(const lesson of samples)for(const word of lesson.words){
  const clip=bundledAudio(word,lesson.lang);
  assert.ok(clip);paths.add(clip);
 }
 for(const lang of ["hi","en"] as const)for(const step of ["welcome",...guideSteps] as const){
  const clip=bundledAudio(guideCopy[lang][step].join(". "),lang==="hi"?"hi-IN":"en-IN");
  assert.ok(clip);paths.add(clip);
 }
 assert.equal(paths.size,80);
 for(const clip of paths){assert.ok(existsSync("public"+clip));assert.ok(statSync("public"+clip).size>1000);}
 assert.equal(bundledAudio("constructor","en-IN"),undefined);
 assert.equal(bundledAudio("  APPLE  ","en-IN"),"/audio/en/word-01.mp3");
});
