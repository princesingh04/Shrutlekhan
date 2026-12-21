import {langName,languages,type Result,type LearningData} from "../lib/model";
import {Back,Button,Stats} from "./shared";
import type {GuideStep} from "../lib/guide-copy";
import Mithu from "./Mithu";
export function ResultView({result,guide,onHome,onHistory,onStart}:{result:Result;guide:GuideStep|null;onHome:()=>void;onHistory:()=>void;onStart:(id:string)=>void}){
  return <div className="narrow"><Back onClick={onHome}/><div className="card practice celebration-card">
    <div className="celebration-art" aria-hidden="true">
      <Mithu/><span className="celebration-star">★</span>
      {["confetti-a","confetti-b","confetti-c","confetti-d","confetti-e","confetti-f"].map(c=><i className={"confetti "+c} key={c}/>)}
    </div>
    <div className="eyebrow">{result.demo?"Tutorial complete · not saved":"Practice complete"}</div>
    <h1 className="celebration-heading">{result.demo?"You did it!":"Great job, little learner!"}</h1>
    {!result.demo&&<div className="earned-star"><span aria-hidden="true">⭐</span> You earned a practice star!</div>}
    <div className="result-score">{result.correct}/{result.total}</div><p className="score-label">Words correct</p>
    <p>{result.retry.length?`You have ${result.retry.length} word${result.retry.length===1?"":"s"} to practise again. Every try helps you learn!`:"Every word marked correct. Great work!"}</p>
    {result.retry.length>0&&<div className="notice" lang={result.lang}>{result.retry.join(" · ")}</div>}
    <div className="actions">{!result.demo&&result.retry.length>0&&<Button variant="primary" onClick={()=>onStart("retry-"+result.lang)}>Revise difficult words</Button>}<Button onClick={onHistory} highlight={guide==="result"}>View progress</Button><Button onClick={onHome} variant={result.demo?"secondary":"primary"}>Home</Button></div>
  </div></div>;
}
const milestones=[{count:1,icon:"🌱",name:"First steps"},{count:5,icon:"🌈",name:"Word explorer"},{count:10,icon:"🏅",name:"Super listener"}] as const;
function Stickers({count}:{count:number}){
  return <section className="sticker-section" aria-label="Practice stickers"><div className="section-head"><div><h2>My stickers</h2><p>{count} practice {count===1?"star":"stars"} earned.</p></div><span className="star-total"><span aria-hidden="true">⭐</span> {count}</span></div><div className="sticker-grid">{milestones.map(m=><article className={"sticker-card"+(count>=m.count?" earned":"")} key={m.count}><span className="sticker-icon" aria-hidden="true">{m.icon}</span><strong>{m.name}</strong><small>{count>=m.count?"Earned!":`Complete ${m.count} practice${m.count===1?"":"s"}`}</small></article>)}</div></section>;
}
export function History({data,guide,onStart,onHome}:{data:LearningData;guide:GuideStep|null;onStart:(id:string)=>void;onHome:()=>void}){
  return <div className="narrow"><h1 className="page-title">Your progress</h1><p>Small steps make a big difference.</p><Stats data={data} highlight={guide==="progress"}/><Stickers count={data.history.length}/><div className="section-head"><h2>Practice history</h2></div><div className="card">{data.history.length?data.history.map(r=><div className="history-row" key={r.id}><div><strong>{r.name}</strong><span className="subtle">{new Date(r.date).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})} · {langName(r.lang)}</span></div><strong>{r.correct}/{r.total}</strong></div>):<div className="empty"><h3>No practice yet</h3><p>Complete your first dictation to see it here.</p><Button variant="primary" onClick={onHome}>Start practising</Button></div>}</div><div className="section-head"><h2>Words to revise</h2></div><div className="card">{data.difficult.length?languages.map(lang=>{const words=data.difficult.filter(x=>x.lang===lang);return words.length?<div key={lang} className="mb-4"><h3 className="small-title">{langName(lang)}</h3><p lang={lang} className="mb-3">{words.map(x=>x.word).join(" · ")}</p><Button variant="primary" onClick={()=>onStart("retry-"+lang)}>Practise these words</Button></div>:null;}):<p>No difficult words saved yet.</p>}</div></div>;
}
export function About({onReset}:{onReset:()=>void}){
  return <div className="narrow about"><h1 className="page-title">About Suno Likho</h1><div className="card form-card"><h2>Listen. Write. Learn.</h2><p>Suno Likho helps parents and tutors create custom dictation practice in Hindi and English. Children write answers in a physical notebook, then a grown-up reviews them.</p><h3>Privacy</h3><p>Lists, revision words and practice history stay in local storage on this browser. There are no accounts, ads, analytics or server-side data collection in this MVP. Device text-to-speech may use your operating system or browser provider's speech service; some voices need internet access. Avoid entering sensitive personal information.</p><h3>Manage your data</h3><p>Clearing your browser data or using the reset option below removes your locally saved word lists and progress. It cannot be restored.</p><Button variant="danger" onClick={onReset}>Reset local data</Button></div></div>;
}
