import {langName,type Language,type Session,type Settings,type Mark} from "../lib/model";
import type {Voice} from "../lib/use-speech";
import type {GuideStep} from "../lib/guide-copy";
import {Back,Button,ProgressBar,spot} from "./shared";
import Mithu from "./Mithu";
export function Practice({session,settings,voices,supported,native,speaking,status,error,guide,onSpeak,onPrevious,onNext,onAuto,onSettings,onQuit}:{session:Session;settings:Settings;voices:Voice[];supported:boolean;native:boolean;speaking:boolean;status:string;error:string;guide:GuideStep|null;onSpeak:(slow:boolean)=>void;onPrevious:()=>void;onNext:()=>void;onAuto:()=>void;onSettings:(patch:Partial<Settings>)=>void;onQuit:()=>void}){
  const {list,index}=session;const last=index===list.words.length-1;const available=voices.filter(v=>v.lang.toLowerCase().startsWith(list.lang.slice(0,2)));
  const selected=settings.voices[list.lang]||"";
  return <div className="narrow practice-shell"><Back onClick={onQuit} label="← End practice"/><div className="practice-heading"><h1 className="page-title" lang={list.lang}>{list.name}</h1><p>Have a notebook and pencil ready.</p></div>
    <div className="card practice"><div className="card-top"><span className="tag">{langName(list.lang)}</span><span className="word-counter">Word <strong>{index+1}</strong> / {list.words.length}</span></div>{list.words.length<=16?<div className="word-trail" role="progressbar" aria-label="Practice progress" aria-valuemin={0} aria-valuemax={list.words.length} aria-valuenow={index+1}>{list.words.map((_,i)=><span aria-hidden="true" className={i<index?"done":i===index?"current":""} key={i}>{i<index?"✓":i+1}</span>)}</div>:<ProgressBar value={index+1} max={list.words.length}/>}
      <div className="listen-panel kid-listen">
        <div className={"listen-mithu"+(speaking?" is-listening":"")}><Mithu/></div>
        <div className="listen-instruction">
          <h2 lang={list.lang}>{list.lang==="hi-IN"?"ध्यान से सुनें":"Listen & write!"}</h2>
          <p>{list.lang==="hi-IN"?"शब्द सुनकर अपनी कॉपी में लिखें।":"Listen, then write in your notebook."}</p>
          <button type="button" className={"speaker"+(speaking?" speaking":"")+spot(guide==="listen")} aria-label="Listen to word" onClick={()=>onSpeak(false)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>
            <span>{speaking?(list.lang==="hi-IN"?"सुन रहे हैं…":"Listening…"):(list.lang==="hi-IN"?"शब्द सुनें":"Tap to listen")}</span>
          </button>
          <Button onClick={()=>onSpeak(true)}>Slow voice</Button>
        </div>
        <div className="countdown" aria-live="off">{status}</div>
      </div>
      {!supported&&<div className="notice">Audio playback is unavailable in this browser. Try another browser or check device audio settings.</div>}{error&&<div className="notice" role="status">{error}</div>}
      <div className="practice-controls"><div className="actions"><Button onClick={onPrevious} disabled={index===0}>← Previous</Button><Button variant="primary" onClick={onNext} highlight={guide==="next"}>{last?"Review answers →":"Next word →"}</Button></div><Button full onClick={onAuto}>{session.auto?"⏸ Pause auto-play":"▶ Auto-play"}</Button></div>
      <details className="practice-settings"><summary>Voice & timing settings <span>⚙</span></summary><div className="settings"><div><label htmlFor="rate">Voice speed</label><select id="rate" value={settings.rate} onChange={e=>onSettings({rate:Number(e.target.value)})}>{[[.65,"Slow"],[.85,"Normal"],[1,"Fast"]].map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></div><div><label htmlFor="interval">Writing time</label><select id="interval" value={settings.interval} onChange={e=>onSettings({interval:Number(e.target.value)})}>{[5,8,12,20,30].map(v=><option value={v} key={v}>{v} seconds</option>)}</select></div><div className="voice-field"><label htmlFor="voice-select">Pronunciation voice</label><select id="voice-select" value={available.some(v=>v.id===selected)?selected:""} onChange={e=>onSettings({voices:{...settings.voices,[list.lang]:e.target.value}})}><option value="">Automatic · device or built-in audio</option>{available.map(v=><option value={v.id} key={v.id}>{v.name}</option>)}</select></div></div><p className="subtle">{native?"Built-in lessons include audio. For custom words, manage voices in Android text-to-speech settings.":"Built-in lessons include audio. Custom words use compatible device voices; these may need a language download."}</p></details>
    </div><div className="practice-tip">Tip: Use slow voice or replay for another listen. There is no rush.</div></div>;
}
export function Review({session,guide,onMark,onFinish,onQuit}:{session:Session;guide:GuideStep|null;onMark:(index:number,mark:Exclude<Mark,null>)=>void;onFinish:()=>void;onQuit:()=>void}){
  const {list,marks}=session;const marked=marks.filter(x=>x!==null).length;
  return <div className="narrow"><Back onClick={onQuit} label="← End practice"/><h1 className="page-title">Let’s check your answers!</h1><p>Compare the words below with the notebook. A parent or tutor can mark each answer.</p><div className="card form-card"><div className="card-top"><strong>{list.name}</strong><span className="subtle">{marked}/{marks.length} reviewed</span></div><ProgressBar value={marked} max={marks.length} label="Review progress"/>{list.words.map((word,i)=><div className="review-row" key={i}><div><span className="review-index">{i+1}.</span><span className="review-word" lang={list.lang}>{word}</span></div><div className={"actions"+spot(guide==="mark")}><button type="button" className="mark correct" aria-pressed={marks[i]==="correct"} onClick={()=>onMark(i,"correct")}>✓ Correct</button><button type="button" className="mark retry" aria-pressed={marks[i]==="retry"} onClick={()=>onMark(i,"retry")}>↻ Retry</button></div></div>)}<div className="footer-spacer"><Button onClick={onFinish} variant="primary" full disabled={marked!==marks.length} highlight={guide==="save"}>Save results</Button></div><p className="subtle mt-2">Mark every word to finish.</p></div></div>;
}
