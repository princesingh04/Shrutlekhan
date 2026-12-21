import type {PracticePage} from "../lib/seo";
import {langName,type WordList,type LearningData} from "../lib/model";
import {Button,Stats} from "./shared";
import type {GuideStep} from "../lib/guide-copy";
export type Filter="all"|"hi-IN"|"en-IN"|"custom"|"revision";
type Props={landing?:PracticePage;lists:WordList[];data:LearningData;storageOK:boolean;filter:Filter;search:string;setFilter:(v:Filter)=>void;setSearch:(v:string)=>void;onNew:()=>void;onStart:(id:string)=>void;onEdit:(id:string)=>void;guide:GuideStep|null;demoId:string;onHistory:()=>void;onAbout:()=>void};
const filters:[Filter,string][]=[["all","All"],["hi-IN","हिंदी"],["en-IN","English"],["custom","My lists"],["revision","Revision"]];
export default function Home(p:Props){
  const q=p.search.trim().toLowerCase();
  const items=p.lists.filter(l=>(p.filter==="all"||p.filter===l.lang||p.filter==="custom"&&!l.sample&&!l.retry||p.filter==="revision"&&l.retry)&&(!q||[l.name,l.category||"",...l.words].join(" ").toLowerCase().includes(q)));
  return <>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> MADE FOR LITTLE LEARNERS</div>
        <h1>{p.landing?p.landing.heading:<>Little words.<br/><em>Big confidence.</em></>}</h1>
        <p>{p.landing?p.landing.intro:"Hindi & English dictation, made easy. Listen to school words, write in a notebook and review together."}</p>
        <div className="actions hero-actions"><Button onClick={p.onNew} variant="primary" highlight={p.guide==="create"} action="new">Create a word list +</Button><Button onClick={()=>p.onStart(p.landing?.lang==="en-IN"?"sample-en":"sample-hi")}>{p.landing?.lang==="en-IN"?"Try English":"Try Hindi · हिंदी"}</Button></div>
        <div className="hero-trust"><span>✓ No sign-up</span><span>✓ No ads</span><span>✓ Notebook friendly</span></div><p className="hindi-helper" lang="hi">सुनें, लिखें और मिलकर सीखें।</p>
      </div><div className="hero-art" aria-hidden="true"><div className="orbit"/><div className="art-card"><small>DAILY PRACTICE</small><b>Every little<br/>word counts.</b><i>✦</i></div><div className="notebook"><div className="notebook-top">MY SPELLING BOOK ✳</div>{["कमल","apple","किताब","friend"].map(w=><b key={w}>{w} <i>✓</i></b>)}<small>One word at a time.</small></div><div className="sound-bubble">♫</div><div className="art-label">हिंदी + English</div></div>
    </section>
    <section id="library" aria-labelledby="library-heading"><div className="section-head"><div><div className="eyebrow">FREE PRACTICE · श्रुतलेख</div><h2 id="library-heading">Choose a lesson</h2><p>Pick a pack and start in seconds.</p></div><Button onClick={p.onNew}>+ New list</Button></div>
      <div className="library-toolbar"><div className="filters" role="group" aria-label="Filter word lists">{filters.map(([v,name])=><button type="button" className={"filter"+(p.filter===v?" selected":"")} key={v} aria-pressed={p.filter===v} onClick={()=>p.setFilter(v)}>{name}</button>)}</div><label className="search-label"><span className="sr-only">Search word lists</span><span aria-hidden="true">⌕</span><input type="search" id="list-search" placeholder="Find a word list" value={p.search} onChange={e=>p.setSearch(e.target.value)}/></label></div>
      <div className="library-count" aria-live="polite">{items.length} list{items.length!==1?"s":""}</div>
      <div className="grid" id="library-grid">{items.length?items.map(l=><article className={"card list-card"+(l.retry?" revision-card":"")} key={l.id}><div className="card-top"><span className={"pack-icon"+(l.lang==="en-IN"?" english":"")} aria-hidden="true">{l.retry?"↻":l.lang==="hi-IN"?"अ":"Aa"}</span><span className={"tag"+(l.lang==="en-IN"?" en":"")}>{l.retry?"Revision":l.sample?l.level||"Starter":"Your list"}</span></div><div><h3 lang={l.lang}>{l.name}</h3><p>{l.category||langName(l.lang)} · {l.words.length} words</p></div><div className="word-preview" lang={l.lang}>{l.words.slice(0,3).join(" · ")}{l.words.length>3?" …":""}</div><div className="actions"><Button variant="primary" action="start" id={l.id} onClick={()=>p.onStart(l.id)} highlight={p.guide==="start"&&l.id===p.demoId}>Start practice <span aria-hidden="true">→</span></Button>{!l.sample&&!l.retry&&<Button onClick={()=>p.onEdit(l.id)}>Edit</Button>}</div></article>):<div className="card empty library-empty"><h3>No matching lists</h3><p>Try a different search or create your own list.</p><Button onClick={p.onNew} variant="primary">Create a word list</Button></div>}</div>
    </section>
    <section className="how-strip" aria-label="How it works">{[["01","Choose your words","School list or our free packs"],["02","Listen & write","Use a real paper notebook"],["03","Review together","Revisit the tricky words"]].map(([n,t,d])=><div key={n}><b>{n}</b><span><strong>{t}</strong><small>{d}</small></span></div>)}</section>
    <div className="section-head"><div><div className="eyebrow">SMALL WINS</div><h2>Your learning journey</h2></div><a className="text-link" href="#history" onClick={e=>{e.preventDefault();p.onHistory();}}>View progress →</a></div>
    {p.data.history.length?<Stats data={p.data}/>:<div className="first-practice"><span aria-hidden="true">✦</span><div><strong>Your first little win awaits.</strong><p>Finish a lesson to see your accuracy and practice streak.</p></div><a href="#library" className="text-link">Start →</a></div>}
    {!p.storageOK&&<div className="notice">Local storage unavailable or invalid. Progress may not survive a reload.</div>}
    <div className="parent-note"><div className="parent-icon">♡</div><div><h3>More handwriting, less screen time.</h3><p>Children listen and write on paper. You check the answers together. Practice data stays in this browser.</p></div><a href="#about" className="text-link" onClick={e=>{e.preventDefault();p.onAbout();}}>Learn more →</a></div>
    <div className="seo-links"><a href="/hindi-dictation/">Hindi dictation practice · हिंदी श्रुतलेख</a><a href="/english-dictation/">English dictation practice</a></div>
  </>;
}
