import type {PracticePage} from "../lib/seo";
import {langName,type WordList,type LearningData} from "../lib/model";
import {Button,Stats} from "./shared";
import type {GuideStep} from "../lib/guide-copy";
import Mithu from "./Mithu";
export type Filter="all"|"hi-IN"|"en-IN"|"custom"|"revision";
type Props={landing?:PracticePage;lists:WordList[];data:LearningData;storageOK:boolean;filter:Filter;search:string;setFilter:(v:Filter)=>void;setSearch:(v:string)=>void;onNew:()=>void;onStart:(id:string)=>void;onEdit:(id:string)=>void;guide:GuideStep|null;demoId:string;onHistory:()=>void;onAbout:()=>void};
const filters:[Filter,string][]=[["all","All"],["hi-IN","हिंदी"],["en-IN","English"],["custom","My lists"],["revision","Revision"]];
const lessonLooks:Record<string,{icon:string;tone:string}>={
  "sample-hi":{icon:"🪷",tone:"peach"},
  "sample-en":{icon:"🍎",tone:"blue"},
  "hi-matra":{icon:"🌻",tone:"yellow"},
  "hi-advanced":{icon:"📖",tone:"mint"},
  "en-school":{icon:"🎒",tone:"lilac"},
  "en-tricky":{icon:"✏️",tone:"pink"},
};
function lessonLook(list:WordList){
  if(list.retry)return {icon:"🔁",tone:"yellow"};
  return lessonLooks[list.id]??{icon:list.lang==="hi-IN"?"📗":"📘",tone:list.lang==="hi-IN"?"mint":"blue"};
}
export default function Home(p:Props){
  const q=p.search.trim().toLowerCase();
  const items=p.lists.filter(l=>(p.filter==="all"||p.filter===l.lang||p.filter==="custom"&&!l.sample&&!l.retry||p.filter==="revision"&&l.retry)&&(!q||[l.name,l.category||"",...l.words].join(" ").toLowerCase().includes(q)));
  return <>
    <section className="kid-hero" aria-labelledby="welcome-heading">
      <div className="kid-hero-copy">
        <p className="mascot-greeting"><span aria-hidden="true">✦</span> Hi, I'm Mithu!</p>
        <h1 id="welcome-heading">{p.landing?p.landing.heading:<>Ready to <span>listen</span><br/>and write?</>}</h1>
        <p>{p.landing?p.landing.intro:"Pick a language, listen to a word, and write it in your notebook."}</p>
        {!p.landing&&<p className="hindi-helper" lang="hi">सुनो, लिखो और सीखो!</p>}
      </div>
      <div className="kid-hero-art"><span className="mascot-orbit" aria-hidden="true"/><Mithu/><span className="hero-sparkle sparkle-one" aria-hidden="true">✦</span><span className="hero-sparkle sparkle-two" aria-hidden="true">✧</span></div>
      <div className="kid-language-choice" aria-label="Start a language lesson">
        <button type="button" className="language-card hindi" onClick={()=>p.onStart("sample-hi")}><span className="lang-symbol" lang="hi">अ</span><span className="language-label"><strong lang="hi">हिंदी सीखें</strong><small>Hindi practice</small></span><span className="lang-arrow" aria-hidden="true">›</span></button>
        <button type="button" className="language-card english" onClick={()=>p.onStart("sample-en")}><span className="lang-symbol">Aa</span><span className="language-label"><strong>Learn English</strong><small>English practice</small></span><span className="lang-arrow" aria-hidden="true">›</span></button>
      </div>
    </section>
    <div className="parent-band">
      <div className="parent-band-copy"><span className="parent-band-icon" aria-hidden="true">✎</span><div><strong>For parents &amp; teachers</strong><p>Use your child's school words or make a custom lesson.</p></div></div>
      <Button onClick={p.onNew} highlight={p.guide==="create"} action="new">Create a word list +</Button>
    </div>
    <section id="library" aria-labelledby="library-heading">
      <div className="section-head"><div><h2 id="library-heading">Choose a lesson</h2><p>Pick a word adventure.</p></div><Button onClick={p.onNew}>+ New list</Button></div>
      <div className="library-toolbar"><div className="filters" role="group" aria-label="Filter word lists">{filters.map(([v,name])=><button type="button" className={"filter"+(p.filter===v?" selected":"")} key={v} aria-pressed={p.filter===v} onClick={()=>p.setFilter(v)}>{name}</button>)}</div><label className="search-label"><span className="sr-only">Search word lists</span><span aria-hidden="true">⌕</span><input type="search" id="list-search" placeholder="Find a word list" value={p.search} onChange={e=>p.setSearch(e.target.value)}/></label></div>
      <div className="library-count" aria-live="polite">{items.length} list{items.length!==1?"s":""}</div>
      <div className="grid" id="library-grid">
        {items.length?items.map(l=>{
          const look=lessonLook(l);
          return <article className={"card list-card kid-lesson"+(l.retry?" revision-card":"")} data-tone={look.tone} key={l.id}>
            <div className="lesson-picture" aria-hidden="true"><span>{look.icon}</span><span className="lesson-sparkle">✦</span></div>
            <div className="lesson-body">
              <div className="lesson-meta"><span className="tag">{l.retry?"Revision":l.sample?l.level||"Starter":"Your list"}</span><span>{langName(l.lang)}</span></div>
              <h3 lang={l.lang}>{l.name}</h3>
              <p className="lesson-count">{l.words.length} {l.words.length===1?"word":"words"}</p>
              <div className="word-preview" lang={l.lang}>{l.words.slice(0,3).join(" · ")}{l.words.length>3?" …":""}</div>
              <div className="actions"><Button variant="primary" action="start" id={l.id} onClick={()=>p.onStart(l.id)} highlight={p.guide==="start"&&l.id===p.demoId}>Start practice <span aria-hidden="true">→</span></Button>{!l.sample&&!l.retry&&<Button onClick={()=>p.onEdit(l.id)}>Edit</Button>}</div>
            </div>
          </article>;
        }):<div className="card empty library-empty"><h3>No matching lists</h3><p>Try a different search or create your own list.</p><Button onClick={p.onNew} variant="primary">Create a word list</Button></div>}
      </div>
    </section>
    <section className="how-strip kid-how" aria-label="How it works">{[["🎧","Listen","Tap the speaker"],["✏️","Write","Use your notebook"],["✓","Check","Review together"]].map(([n,t,d])=><div key={t}><b aria-hidden="true">{n}</b><span><strong>{t}</strong><small>{d}</small></span></div>)}</section>
    <div className="section-head"><div><h2>Your learning journey</h2></div><a className="text-link" href="#history" onClick={e=>{e.preventDefault();p.onHistory();}}>View progress →</a></div>
    {p.data.history.length?<><div className="star-summary"><span aria-hidden="true">⭐</span><div><strong>{p.data.history.length} practice {p.data.history.length===1?"star":"stars"}</strong><p>One star for every completed practice.</p></div><a href="#history" className="text-link" onClick={e=>{e.preventDefault();p.onHistory();}}>See stickers →</a></div><Stats data={p.data}/></>:<div className="first-practice"><span aria-hidden="true">⭐</span><div><strong>Earn your first practice star!</strong><p>Every finished lesson deserves a little celebration.</p></div><a href="#library" className="text-link">Start →</a></div>}
    {!p.storageOK&&<div className="notice">Local storage unavailable or invalid. Progress may not survive a reload.</div>}
    <div className="parent-note"><div className="parent-icon" aria-hidden="true">♡</div><div><h3>More handwriting, less screen time.</h3><p>Children listen and write on paper. You check the answers together. Practice data stays in this browser.</p></div><a href="#about" className="text-link" onClick={e=>{e.preventDefault();p.onAbout();}}>Learn more →</a></div>
    <div className="seo-links"><a href="/hindi-dictation/">Hindi dictation practice · हिंदी श्रुतलेख</a><a href="/english-dictation/">English dictation practice</a></div>
  </>;
}
