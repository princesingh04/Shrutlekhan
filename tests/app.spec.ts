import {test,expect} from "@playwright/test";
test.beforeEach(async ({page})=>{
 await page.addInitScript(()=>{
  const voices=[{name:"Hindi test voice",lang:"hi-IN",voiceURI:"hi",localService:true},{name:"English test voice",lang:"en-IN",voiceURI:"en",localService:true}];
  class TestUtterance { text:string; lang=""; rate=1; voice:unknown; onend:((event:Event)=>void)|null=null; onerror:((event:Event)=>void)|null=null; constructor(text:string){this.text=text;} }
  Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:TestUtterance});
  let timer=0;
  const calls:string[]=[];
  Object.defineProperty(window,"__dictationCalls",{value:calls});
  Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{
   getVoices:()=>voices,cancel:()=>clearTimeout(timer),addEventListener:()=>{},removeEventListener:()=>{},
   speak:(u:SpeechSynthesisUtterance)=>{calls.push(u.text);timer=window.setTimeout(()=>u.onend?.(new Event("end") as SpeechSynthesisEvent),60);}
  }});
 });
});
test("real onboarding uses the form and practice without persisting tutorial data",async({page})=>{
 const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("/");
 const guide=page.locator("#tour-coach");
 await expect(guide).toBeVisible();
 await guide.getByRole("button",{name:"English",exact:true}).click();
 await guide.getByRole("button",{name:"Start with audio"}).click();
 await expect(guide).toContainText("Create a word list");
 await page.getByRole("button",{name:"Create a word list +",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Create a word list",exact:true})).toBeVisible();
 await guide.getByRole("button",{name:"Fill example"}).click();
 await expect(page.locator("#list-words")).toHaveValue("garden");
 await page.getByRole("button",{name:"Save word list"}).click();
 await page.locator('[data-id="suno-likho-tour-example"]').click();
 await expect(page.getByRole("heading",{name:/Guide example/})).toBeVisible();
 await page.locator(".speaker").click();
 await expect(guide).toContainText("Ready to check?");
 await expect(page.locator(".countdown")).toHaveText("Write the word in your notebook.");
 await page.getByRole("button",{name:"Review answers"}).click();
 await expect(page.locator(".review-word")).toHaveText("garden");
 await page.getByRole("button",{name:"Correct"}).click();
 await page.getByRole("button",{name:"Save results"}).click();
 await expect(page.locator(".result-score")).toHaveText("1/1");
 await expect(page.locator(".practice")).toContainText("Tutorial complete");
 await expect(page.locator(".earned-star")).toHaveCount(0);
 await page.getByRole("button",{name:"View progress"}).click();
 await expect(page.getByRole("heading",{name:"No practice yet"})).toBeVisible();
 await guide.getByRole("button",{name:"Finish guide"}).click();
 await expect(guide).toHaveCount(0);
 const raw=await page.evaluate(()=>localStorage.getItem("shrutlekhan.v1"));expect(raw).toBeNull();
 const spoken=await page.evaluate(()=> (window as unknown as {__dictationCalls:string[]}).__dictationCalls);expect(spoken).toContain("garden");
 expect(errors).toEqual([]);
});
test("legacy saved lists survive migration and real scores persist",async({page})=>{
 await page.addInitScript(()=>{
  if(!localStorage.getItem("shrutlekhan.v1"))localStorage.setItem("shrutlekhan.v1",JSON.stringify({lists:[{id:"legacy",name:"My old list",lang:"en-IN",words:["apple","garden"]}],history:[],difficult:[],settings:{rate:.85,interval:8}}));
  localStorage.setItem("shrutlekhan.guide.v3",JSON.stringify({seen:true,lang:"en"}));
 });
 await page.goto("/");await expect(page.getByRole("heading",{name:"My old list"})).toBeVisible();
 await page.locator('[data-id="legacy"]').click();
 await page.locator(".speaker").click();await expect(page.locator(".countdown")).toHaveText("Write the word in your notebook.");
 await page.getByRole("button",{name:"Next word"}).click();
 await page.getByRole("button",{name:"Review answers"}).click();
 await page.getByRole("button",{name:"Correct"}).first().click();
 await page.getByRole("button",{name:"Retry"}).nth(1).click();
 await page.getByRole("button",{name:"Save results"}).click();
 await expect(page.locator(".result-score")).toHaveText("1/2");
 await page.reload();
 await page.getByRole("link",{name:"Progress",exact:true}).click();
 await expect(page.getByText("My old list",{exact:true})).toBeVisible();await expect(page.getByText("garden",{exact:true})).toBeVisible();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("shrutlekhan.v1")!));expect(saved.history).toHaveLength(1);expect(saved.difficult[0].word).toBe("garden");expect(saved.lists[0].id).toBe("legacy");
});
test("static HTML includes language-specific headings, words and canonical metadata",async({request})=>{
 const response=await request.get("/hindi-dictation/");expect(response.ok()).toBe(true);const html=await response.text();
 expect(html).toContain("Hindi dictation");expect(html).toContain("कमल");expect(html).toContain("मात्राओं का अभ्यास");expect(html).toContain('rel="canonical"');
 const english=await (await request.get("/english-dictation/")).text();expect(english).toContain("English dictation for kids");expect(english).toContain("Tricky spellings");
 expect((await (await request.get("/sitemap.xml")).text())).toContain("/hindi-dictation/");
});
test("mobile layout has no horizontal overflow and custom lists can be created and edited",async({page})=>{
 await page.addInitScript(()=>localStorage.setItem("shrutlekhan.guide.v3",JSON.stringify({seen:true,lang:"en"})));
 await page.goto("/");await expect(page.getByRole("heading",{name:"Choose a lesson"})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Create a word list +",exact:true}).click();
 await page.getByLabel("List name").fill("Friday words");
 await page.getByLabel("Words or short phrases").fill("कमल\nफूल");
 await page.getByRole("button",{name:"Save word list"}).click();
 const card=page.locator(".list-card").filter({hasText:"Friday words"});await expect(card).toBeVisible();
 await card.getByRole("button",{name:"Edit"}).click();await page.getByLabel("List name").fill("Monday words");await page.getByRole("button",{name:"Save word list"}).click();await expect(page.getByRole("heading",{name:"Monday words"})).toBeVisible();
});
test("child-first language buttons work and the mascot is bundled",async({page})=>{
 await page.addInitScript(()=>localStorage.setItem("shrutlekhan.guide.v3",JSON.stringify({seen:true,lang:"en"})));
 await page.goto("/");
 await expect(page.getByRole("heading",{name:"Ready to listen and write?"})).toBeVisible();
 await expect(page.locator(".kid-hero .mithu")).toBeVisible();
 expect(await page.locator(".kid-hero .mithu").evaluate((image:HTMLImageElement)=>image.complete&&image.naturalWidth>0)).toBe(true);
 await page.getByRole("button",{name:/Hindi practice/}).click();
 await expect(page.getByRole("heading",{name:"हिंदी श्रुतलेख"})).toBeVisible();
 await expect(page.getByRole("progressbar",{name:"Practice progress"})).toHaveAttribute("aria-valuemax","10");
 await page.getByRole("button",{name:"Listen to word",exact:true}).click();
 await expect(page.locator(".countdown")).toHaveText("Write the word in your notebook.");
 await page.getByRole("button",{name:"Next word"}).click();
 await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow","2");
 page.once("dialog",dialog=>dialog.accept());
 await page.getByRole("link",{name:"← End practice"}).click();
 await page.getByRole("button",{name:/English practice/}).click();
 await expect(page.getByRole("heading",{name:"Everyday English"})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("stars and stickers represent real completion, including a retry",async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem("shrutlekhan.guide.v3",JSON.stringify({seen:true,lang:"en"}));
  if(!localStorage.getItem("shrutlekhan.v1"))localStorage.setItem("shrutlekhan.v1",JSON.stringify({
    lists:[{id:"star-test",name:"One word",lang:"en-IN",words:["apple"]}],
    history:[],difficult:[],settings:{rate:.85,interval:8}
  }));
 });
 await page.goto("/");
 await page.locator('[data-id="star-test"]').click();
 await page.getByRole("button",{name:"Review answers"}).click();
 await page.getByRole("button",{name:"Retry"}).click();
 await page.getByRole("button",{name:"Save results"}).click();
 await expect(page.locator(".result-score")).toHaveText("0/1");
 await expect(page.getByText("You earned a practice star!")).toBeVisible();
 await page.getByRole("button",{name:"View progress"}).click();
 await expect(page.locator(".sticker-card.earned")).toHaveCount(1);
 await expect(page.locator(".sticker-card.earned")).toContainText("First steps");
 await expect(page.locator(".star-total")).toContainText("1");
});

test("bundled Hindi audio plays when the browser has no compatible voice",async({page})=>{
 await page.addInitScript(()=>localStorage.setItem("shrutlekhan.guide.v3",JSON.stringify({seen:true,lang:"hi"})));
 await page.goto("/");
 await page.evaluate(()=>{
  Object.defineProperty(window.speechSynthesis,"getVoices",{value:()=>[]});
  Object.defineProperty(window.speechSynthesis,"speak",{value:()=>{throw Error("No voices installed");}});
 });
 await page.getByRole("button",{name:/Hindi practice/}).click();
 const first=page.waitForResponse(response=>response.url().endsWith("/audio/hi/word-01.mp3"));
 await page.getByRole("button",{name:"Listen to word"}).click();
 expect((await first).ok()).toBe(true);
 await expect(page.locator(".countdown")).toHaveText("Write the word in your notebook.",{timeout:10000});
 const second=page.waitForResponse(response=>response.url().endsWith("/audio/hi/word-02.mp3"));
 await page.getByRole("button",{name:"Next word"}).click();
 expect((await second).ok()).toBe(true);
 await expect(page.locator(".countdown")).toHaveText("Write the word in your notebook.",{timeout:10000});
 await page.getByRole("button",{name:"Slow voice"}).click();
 await expect(page.locator(".countdown")).toHaveText("Write the word in your notebook.",{timeout:10000});
});

test("failed browser synthesis falls back to real English audio",async({page})=>{
 await page.addInitScript(()=>localStorage.setItem("shrutlekhan.guide.v3",JSON.stringify({seen:true,lang:"en"})));
 await page.goto("/");
 await page.evaluate(()=>{
  window.speechSynthesis.speak=(u:SpeechSynthesisUtterance)=>queueMicrotask(()=>u.onerror?.(new Event("error") as SpeechSynthesisErrorEvent));
 });
 await page.getByRole("button",{name:/English practice/}).click();
 const response=page.waitForResponse(r=>r.url().endsWith("/audio/en/word-01.mp3"));
 await page.getByRole("button",{name:"Listen to word"}).click();
 expect((await response).ok()).toBe(true);
 await expect(page.locator(".countdown")).toHaveText("Write the word in your notebook.",{timeout:10000});
});

test("a missing device voice does not break the narrated guide",async({page})=>{
 await page.goto("/");
 await page.evaluate(()=>Object.defineProperty(window,"speechSynthesis",{configurable:true,value:undefined}));
 const coach=page.locator("#tour-coach");
 const response=page.waitForResponse(r=>r.url().endsWith("/audio/hi/guide-create.mp3"));
 await coach.getByRole("button",{name:"आवाज़ के साथ शुरू करें"}).click();
 expect((await response).ok()).toBe(true);
 await expect(coach).toContainText("नई सूची बनाएँ");
 await coach.getByRole("button",{name:"गाइड छोड़ें"}).click();
 await expect(coach).toHaveCount(0);
});
