"use client";
import {useEffect,useRef,useState} from "react";
import {useLearning} from "../lib/store";
import {useSpeech} from "../lib/use-speech";
import {samples} from "../lib/lessons";
import {bundledAudio} from "../lib/bundled-audio";
import {guideCopy,type GuideLanguage,type GuideStep} from "../lib/guide-copy";
import {defaultData,DEMO_ID,GUIDE_KEY,makeSession,makeResult,recordResult,revisionLists,uid,type WordList,type Session,type Result,type Language,type Settings,type Mark} from "../lib/model";
import type {PracticePage} from "../lib/seo";
import Home,{type Filter} from "./Home";
import Editor,{type Draft} from "./Editor";
import {Practice,Review} from "./Practice";
import {About,History,ResultView} from "./Progress";
import Guide from "./Guide";
type Page="home"|"library"|"new"|"practice"|"review"|"result"|"history"|"about"| `edit/${string}`;
const isHome=(p:Page)=>p==="home"||p==="library";
function readPage():Page{
  const hash=window.location.hash.slice(1);
  return /^[a-z]+$/.test(hash)&&["home","library","new","practice","review","result","history","about"].includes(hash)?hash as Page:hash.startsWith("edit/")?hash as Page:"home";
}
function readGuide(){
  try{for(const k of [GUIDE_KEY,"shrutlekhan.guide.v2","shrutlekhan.guide.v1"]){const v=localStorage.getItem(k);if(v)return JSON.parse(v) as {seen?:boolean;lang?:GuideLanguage};}}catch{}return null;
}
export default function SunoApp({landing}:{landing?:PracticePage}){
  const {data,ready,storageOK,hydrate,update}=useLearning();
  const audio=useSpeech();
  const [page,setPage]=useState<Page>("home");const pageRef=useRef<Page>("home");
  const [filter,setFilter]=useState<Filter>(landing?.lang||"all");const [search,setSearch]=useState("");
  const [draft,setDraft]=useState<Draft>({name:"",lang:landing?.lang||"hi-IN",words:""});
  const [session,setSessionState]=useState<Session|null>(null);const sessionRef=useRef<Session|null>(null);
  const [result,setResult]=useState<Result|null>(null);
  const [demo,setDemo]=useState<WordList|null>(null);
  const [guide,setGuideState]=useState<GuideStep|null>(null);const guideRef=useRef<GuideStep|null>(null);
  const [guideLang,setGuideLang]=useState<GuideLanguage>("hi");const langRef=useRef<GuideLanguage>("hi");
  const [guideAudio,setGuideAudio]=useState(false);const narrationRef=useRef(false);
  const [guideNotice,setGuideNotice]=useState("");
  const [status,setStatus]=useState("Ready when you are.");const [voiceError,setVoiceError]=useState("");
  const [toast,setToast]=useState("");const toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const timer=useRef<ReturnType<typeof setInterval>|null>(null);const playToken=useRef(0);
  const [scrollVersion,setScrollVersion]=useState(0);
  const lists=[...(demo?[demo]:[]),...revisionLists(data),...data.lists,...samples];
  const editing=page.startsWith("edit/")?data.lists.find(l=>l.id===page.slice(5)):undefined;
  function assignSession(next:Session|null){sessionRef.current=next;setSessionState(next);}
  function assignGuide(next:GuideStep|null){guideRef.current=next;setGuideState(next);setGuideNotice("");}
  function setNarration(value:boolean){narrationRef.current=value;setGuideAudio(value);}
  function stopPlayback(){
    playToken.current++;if(timer.current)clearInterval(timer.current);timer.current=null;audio.stop();
  }
  function notify(message:string){if(toastTimer.current)clearTimeout(toastTimer.current);setToast(message);toastTimer.current=setTimeout(()=>setToast(""),4500);}
  function go(next:Page,replace=false){
    if(!["practice","review"].includes(next)){stopPlayback();assignSession(null);}
    pageRef.current=next;setPage(next);setScrollVersion(x=>x+1);
    if(window.location.hash!=="#"+next)window.history[replace?"replaceState":"pushState"](null,"","#"+next);
  }
  function remember(){try{localStorage.setItem(GUIDE_KEY,JSON.stringify({seen:true,lang:langRef.current}));}catch{}}
  function closeGuide(goHome=false){
    if(!guideRef.current)return;
    const hadDemo=!!demo||sessionRef.current?.demo||result?.demo;
    assignGuide(null);setNarration(false);stopPlayback();remember();setDemo(null);
    if(sessionRef.current?.demo)assignSession(null);
    if(result?.demo)setResult(null);
    if(goHome||hadDemo&&["practice","review","result"].includes(pageRef.current))go("home");
  }
  function guard(allowed:GuideStep[]){
    const current=guideRef.current;if(!current)return true;
    if(current==="welcome"){closeGuide();return true;}
    if(allowed.includes(current))return true;
    setGuideNotice(guideCopy[langRef.current].hint);
    setScrollVersion(x=>x+1);return false;
  }
  function narrate(step:GuideStep){
    if(!narrationRef.current)return;
    const lang=langRef.current;setGuideNotice("");
    void audio.speak(guideCopy[lang][step].join(". "),lang==="hi"?"hi-IN":"en-IN",.87,"",45000).then(outcome=>{
      if(outcome==="error"&&guideRef.current===step)setGuideNotice(guideCopy[lang].noAudio);
    });
  }
  function advance(step:GuideStep,withNarration=true){assignGuide(step);if(withNarration)narrate(step);}
  function openGuide(){
    if(guideRef.current){setScrollVersion(x=>x+1);return;}
    if(!isHome(pageRef.current)&&!window.confirm("Go to home to start the guide? Unsaved practice will be discarded."))return;
    const prev=readGuide();const language=prev?.lang==="en"?"en":"hi";langRef.current=language;setGuideLang(language);setNarration(false);setDemo(null);assignGuide("welcome");go("home");
  }
  function beginGuide(withAudio:boolean){setNarration(withAudio);setFilter("all");setSearch("");setDemo(null);go("home");advance("create");}
  function newList(){
    if(!ready||!guard(["create"]))return;
    const guided=guideRef.current==="create",lang=guided?(langRef.current==="hi"?"hi-IN":"en-IN"):landing?.lang||"hi-IN";
    setDraft({name:guided?(lang==="hi-IN"?"Guide · Hindi":"Guide · English"):"",lang,words:""});
    go("new");if(guided)advance("form");
  }
  function editList(id:string){
    if(!ready||!guard([]))return;const item=data.lists.find(l=>l.id===id);if(!item)return;
    setDraft({name:item.name,lang:item.lang,words:item.words.join("\n")});go(`edit/${id}`);
  }
  function saveList(name:string,lang:Language,words:string[]){
    if(!ready)return;
    if(guideRef.current==="form"){
      const item:WordList={id:DEMO_ID,name:(langRef.current==="hi"?"गाइड का उदाहरण · ":"Guide example · ")+name,lang,words:words.slice(0,1),sample:true,level:"Guide"};
      setDemo(item);setFilter("all");setSearch("");go("home");advance("start");return;
    }
    const item:WordList={id:editing?.id||uid(),name,lang,words};
    update(d=>({...d,lists:editing?d.lists.map(l=>l.id===editing.id?item:l):[item,...d.lists]}));
    setFilter("all");setSearch("");go("home");notify("Word list saved");
  }
  function deleteList(){if(editing&&guard([])&&window.confirm("Delete this word list?")){update(d=>({...d,lists:d.lists.filter(l=>l.id!==editing.id)}));go("home");}}
  function start(id:string){
    if(!ready||!guard(["start"]))return;
    if(guideRef.current==="start"&&id!==DEMO_ID){setGuideNotice(guideCopy[langRef.current].hint);return;}
    const list=lists.find(l=>l.id===id);if(!list)return;stopPlayback();
    assignSession(makeSession(list,id===DEMO_ID));setStatus("Ready when you are.");setVoiceError("");go("practice");
    if(id===DEMO_ID)advance("listen");
  }
  function quit(){
    if(!guard([]))return;
    if(window.confirm("End this practice? Unreviewed progress will not be saved."))go("home");
  }
  function jumpWord(next:Session,delta:number){
    stopPlayback();
    const index=next.index+delta;
    if(index<0)return;
    if(index>=next.list.words.length){
      assignSession({...next,auto:false});go("review");
      if(guideRef.current==="next")advance("mark");return;
    }
    const updated={...next,index};assignSession(updated);playWord(updated,false);
  }
  function playWord(current:Session,slow:boolean){
    stopPlayback();const token=playToken.current;
    const settings=useLearning.getState().data.settings;
    setVoiceError("");setStatus("Listening…");
    void audio.speak(current.list.words[current.index],current.list.lang,slow ? .65 : settings.rate,settings.voices[current.list.lang]||"").then(outcome=>{
      if(token!==playToken.current||!sessionRef.current||pageRef.current!=="practice")return;
      if(outcome==="cancelled")return;
      if(outcome==="error"){
        assignSession({...sessionRef.current,auto:false});setStatus("Ready when you are.");setVoiceError(bundledAudio(current.list.words[current.index],current.list.lang)
          ? "Audio could not play. Check your media volume and connection, then tap the speaker again."
          : current.list.lang==="hi-IN"
            ? "इस शब्द के लिए हिंदी आवाज़ चाहिए। डिवाइस की टेक्स्ट-टू-स्पीच सेटिंग में हिंदी आवाज़ जोड़ें, या हिंदी का तैयार पाठ आज़माएँ।"
            : "This custom word needs an English device voice. Choose or install a voice in your device’s text-to-speech settings, or try a built-in lesson.");return;
      }
      setStatus("Write the word in your notebook.");
      if(sessionRef.current.auto){
        const deadline=Date.now()+useLearning.getState().data.settings.interval*1000;
        const tick=()=>{
          if(token!==playToken.current||!sessionRef.current||!sessionRef.current.auto){if(timer.current)clearInterval(timer.current);timer.current=null;return;}
          const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));setStatus("Writing time · "+left+"s");
          if(left===0)jumpWord(sessionRef.current,1);
        };
        tick();timer.current=setInterval(tick,250);
      }
    });
  }
  function listen(slow:boolean){
    if(!sessionRef.current||!guard(["listen","next"]))return;
    if(guideRef.current==="listen")advance("next",false);
    playWord(sessionRef.current,slow);
  }
  function nextWord(){if(sessionRef.current&&guard(["next"]))jumpWord(sessionRef.current,1);}
  function previousWord(){if(sessionRef.current&&guard([])&&sessionRef.current.index>0)jumpWord(sessionRef.current,-1);}
  function autoToggle(){
    const current=sessionRef.current;if(!current||!guard([]))return;
    const next={...current,auto:!current.auto};assignSession(next);
    if(next.auto)playWord(next,false);else{stopPlayback();setStatus("Auto-play paused");}
  }
  function settingsChange(patch:Partial<Settings>){if(guard([]))update(d=>({...d,settings:{...d.settings,...patch}}));}
  function mark(index:number,value:Exclude<Mark,null>){
    const current=sessionRef.current;if(!current||!guard(["mark","save"]))return;
    const marks=current.marks.map((v,i)=>i===index?value:v);
    assignSession({...current,marks});
    if(guideRef.current==="mark"&&marks.every(m=>m!==null))advance("save");
  }
  function finish(){
    const current=sessionRef.current;if(!current||!guard(["save"]))return;
    const next=makeResult(current);if(!next)return;
    if(!current.demo)update(d=>recordResult(d,current,next));
    setResult(next);go("result");if(current.demo)advance("result");
  }
  function history(){if(!guard(["result"]))return;go("history");if(guideRef.current==="result")advance("progress");}
  function home(){if(guard([]))go("home");}
  function library(){if(guard([]))go("library");}
  function about(){if(guard([]))go("about");}
  function reset(){if(ready&&guard([])&&window.confirm("Permanently remove all saved lists and practice history?")){update(()=>defaultData());go("home");notify("Local data reset");}}
  function fillExample(){const lang=langRef.current==="hi"?"hi-IN":"en-IN";setDraft({name:lang==="hi-IN"?"My Hindi words":"My English words",lang,words:lang==="hi-IN"?"कमल":"garden"});setGuideNotice(lang==="hi-IN"?"अब Save word list दबाएँ।":"Now tap Save word list.");}
  // Restore legacy hash links and data after hydration; the initial HTML contains useful public content.
  const initialized=useRef(false);
  useEffect(()=>{
    if(initialized.current)return;initialized.current=true;hydrate();
    const requested=readPage();let initial=requested;
    if(["practice","review","result"].includes(initial))initial="home";
    if(initial.startsWith("edit/")){
      const item=useLearning.getState().data.lists.find(l=>l.id===initial.slice(5));
      if(item)setDraft({name:item.name,lang:item.lang,words:item.words.join("\n")});else initial="home";
    }
    pageRef.current=initial;setPage(initial);
    if(initial!==requested)go(initial,true);
    const previous=readGuide();const language=previous?.lang==="en"?"en":"hi";langRef.current=language;setGuideLang(language);
    let newGuide=true;try{newGuide=!JSON.parse(localStorage.getItem(GUIDE_KEY)||"null")?.seen;}catch{}
    if(newGuide&&isHome(initial))assignGuide("welcome");
  // Initial hydration only.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  const externalNavigate=useRef<()=>void>(()=>{});
  externalNavigate.current=()=>{
    let next=readPage();if(next===pageRef.current)return;
    if(guideRef.current){closeGuide();if(["practice","review","result"].includes(next))next="home";}
    if(next==="practice"||next==="review"){if(!sessionRef.current)next="home";}
    if(next==="result"&&!result)next="history";
    if(next==="new")setDraft({name:"",lang:landing?.lang||"hi-IN",words:""});
    if(next.startsWith("edit/")){const item=data.lists.find(l=>l.id===next.slice(5));if(item)setDraft({name:item.name,lang:item.lang,words:item.words.join("\n")});else next="home";}
    stopPlayback();if(sessionRef.current?.auto)assignSession({...sessionRef.current,auto:false});go(next,true);
  };
  useEffect(()=>{
    const navigate=()=>externalNavigate.current();window.addEventListener("hashchange",navigate);window.addEventListener("popstate",navigate);
    return()=>{window.removeEventListener("hashchange",navigate);window.removeEventListener("popstate",navigate);};
  },[]);
  const exitRef=useRef<()=>void>(()=>{});
  exitRef.current=()=>closeGuide(guideRef.current!=="welcome");
  useEffect(()=>{
    const pause=()=>{if(document.hidden){playToken.current++;if(timer.current)clearInterval(timer.current);timer.current=null;audio.stop();if(sessionRef.current?.auto){assignSession({...sessionRef.current,auto:false});setStatus("Auto-play paused");}setNarration(false);}};
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"&&guideRef.current){e.preventDefault();exitRef.current();}};
    document.addEventListener("visibilitychange",pause);document.addEventListener("keydown",escape);window.addEventListener("pagehide",audio.stop);
    return()=>{document.removeEventListener("visibilitychange",pause);document.removeEventListener("keydown",escape);window.removeEventListener("pagehide",audio.stop);if(timer.current)clearInterval(timer.current);if(toastTimer.current)clearTimeout(toastTimer.current);};
  },[audio.stop]);
  useEffect(()=>{
    const handle=requestAnimationFrame(()=>{
      const coach=document.getElementById("tour-coach");
      if(coach)document.documentElement.style.setProperty("--tour-height",coach.offsetHeight+"px");else document.documentElement.style.removeProperty("--tour-height");
      const highlight=document.querySelector<HTMLElement>(".tour-spotlight");
      if(guide&&highlight){const rect=highlight.getBoundingClientRect();const top=(coach?.getBoundingClientRect().bottom||0)+12;const bottom=(window.visualViewport?.height||window.innerHeight)-18;if(rect.top<top||rect.bottom>bottom)window.scrollBy({top:rect.top<top?rect.top-top:Math.min(rect.bottom-bottom,rect.top-top),behavior:"instant"});}
      else if(page==="library")document.getElementById("library")?.scrollIntoView({block:"start"});
      else window.scrollTo({top:0,behavior:"instant"});
    });
    return()=>cancelAnimationFrame(handle);
  },[page,guide,scrollVersion]);
  const nav=page==="history"?"history":page==="about"?"about":"home";
  return <><a className="skip" href="#main">Skip to content</a><header className="header"><div className="header-inner"><a href="#home" className="brand" aria-label="Suno Likho home" onClick={e=>{e.preventDefault();home();}}><span className="logo" lang="hi">अ</span><span>Suno <span className="brand-accent">Likho</span><small>सुनो · लिखो · सीखो</small></span></a><nav aria-label="Main navigation"><a href="#library" aria-current={nav==="home"?"page":undefined} onClick={e=>{e.preventDefault();library();}}>Practice</a><a href="#history" aria-current={nav==="history"?"page":undefined} onClick={e=>{e.preventDefault();history();}}>Progress</a><a href="#about" aria-current={nav==="about"?"page":undefined} onClick={e=>{e.preventDefault();about();}}>About</a><button type="button" className="guide-help" aria-label="How to use Suno Likho" title="How to use Suno Likho" onClick={openGuide}>?</button></nav></div></header>
    {guide&&<Guide step={guide} lang={guideLang} audio={guideAudio} notice={guideNotice} onLang={l=>{langRef.current=l;setGuideLang(l);}} onBegin={beginGuide} onExit={()=>closeGuide(guide!=="welcome")} onSpeak={()=>{setNarration(true);narrate(guide);}} onMute={()=>{setNarration(false);audio.stop();}} onFill={fillExample} onFinish={()=>closeGuide()}/>}
    <main id="main" tabIndex={-1}>
      {isHome(page)&&<Home landing={landing} lists={lists} data={data} storageOK={storageOK} filter={filter} search={search} setFilter={v=>{if(guard([]))setFilter(v);}} setSearch={v=>{if(guard([]))setSearch(v);}} onNew={newList} onStart={start} onEdit={editList} guide={guide} demoId={DEMO_ID} onHistory={history} onAbout={about}/>}
      {(page==="new"||page.startsWith("edit/"))&&<Editor key={page} list={editing} draft={draft} onChange={setDraft} onSave={saveList} onDelete={deleteList} onBack={home} guided={guide==="form"}/>}
      {page==="practice"&&session&&<Practice session={session} settings={data.settings} voices={audio.voices} native={audio.native} supported={audio.supported} speaking={audio.speaking&&(!guide||guide==="next")} status={status} error={voiceError} guide={guide} onSpeak={listen} onPrevious={previousWord} onNext={nextWord} onAuto={autoToggle} onSettings={settingsChange} onQuit={quit}/>}
      {page==="review"&&session&&<Review session={session} guide={guide} onMark={mark} onFinish={finish} onQuit={quit}/>}
      {page==="result"&&result&&<ResultView result={result} guide={guide} onHome={home} onHistory={history} onStart={start}/>}
      {page==="history"&&<History data={data} guide={guide} onStart={start} onHome={home}/>}
      {page==="about"&&<About onReset={reset}/>}
    </main><footer><span>Made for little learners and their grown-ups.</span><span>Private by design · No account required</span></footer><div id="toast" className={toast?"show":""} role="status" aria-live="polite">{toast}</div></>;
}
