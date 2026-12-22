import {useEffect,useState} from "react";
import {createPortal} from "react-dom";
type Area={left:number;top:number;right:number;bottom:number};
function Spotlight({step}:{step:GuideStep}){
  const [areas,setAreas]=useState<Area[]>([]);
  useEffect(()=>{
    if(step==="welcome"){setAreas([]);return;}
    let frame=0;
    const measure=()=>{
      const w=window.innerWidth,h=window.innerHeight;
      const selector=step==="form"?"#list-form .field, #list-form .tour-secondary, #list-form .notice":".tour-spotlight, .tour-secondary";
      const holes=Array.from(document.querySelectorAll<HTMLElement>(selector)).map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0).map(r=>({left:Math.max(0,r.left-7),top:Math.max(0,r.top-7),right:Math.min(w,r.right+7),bottom:Math.min(h,r.bottom+7)})).filter(r=>r.right>r.left&&r.bottom>r.top);
      if(!holes.length){setAreas([]);return;}
      const xs=Array.from(new Set([0,w,...holes.flatMap(r=>[r.left,r.right])])).sort((a,b)=>a-b);
      const ys=Array.from(new Set([0,h,...holes.flatMap(r=>[r.top,r.bottom])])).sort((a,b)=>a-b);
      const tiles:Area[]=[];
      for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
        const x=(xs[i]+xs[i+1])/2,y=(ys[j]+ys[j+1])/2;
        if(!holes.some(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom))tiles.push({left:xs[i],right:xs[i+1],top:ys[j],bottom:ys[j+1]});
      }
      setAreas(tiles);
    };
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(measure);};
    const observer=new ResizeObserver(schedule);observer.observe(document.body);
    const coach=document.getElementById("tour-coach");if(coach)observer.observe(coach);
    document.querySelectorAll(".tour-spotlight,.tour-secondary,#list-form .field").forEach(el=>observer.observe(el));
    window.addEventListener("scroll",schedule,true);window.addEventListener("resize",schedule);
    window.visualViewport?.addEventListener("resize",schedule);window.visualViewport?.addEventListener("scroll",schedule);
    schedule();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);window.visualViewport?.removeEventListener("resize",schedule);window.visualViewport?.removeEventListener("scroll",schedule);};
  },[step]);
  if(step==="welcome"||typeof document==="undefined")return null;
  return createPortal(<div aria-hidden="true" style={{position:"fixed",inset:0,zIndex:29,pointerEvents:"none"}}>{areas.map((r,i)=><div key={i} style={{position:"absolute",left:r.left,top:r.top,width:r.right-r.left,height:r.bottom-r.top,background:"rgba(15,23,42,.64)",backdropFilter:"blur(5px)",WebkitBackdropFilter:"blur(5px)",pointerEvents:"auto"}} onClick={e=>{e.preventDefault();e.stopPropagation();}}/>)}</div>,document.body);
}
import Mithu from "./Mithu";
import {guideCopy,guideSteps,type GuideLanguage,type GuideStep} from "../lib/guide-copy";
export default function Guide({step,lang,audio,notice,onLang,onBegin,onExit,onSpeak,onMute,onFill,onFinish}:{step:GuideStep;lang:GuideLanguage;audio:boolean;notice:string;onLang:(l:GuideLanguage)=>void;onBegin:(a:boolean)=>void;onExit:()=>void;onSpeak:()=>void;onMute:()=>void;onFill:()=>void;onFinish:()=>void}){
  const c=guideCopy[lang];const [title,body]=c[step];const n=step==="welcome"?0:guideSteps.indexOf(step)+1;
  return <><Spotlight step={step}/><aside id="tour-coach" aria-label="Interactive app guide" lang={lang}><div className="tour-inner"><div className="tour-top"><span className="tour-label"><span className="tour-dot"/>{c.label}{n>0?` · ${n}/${guideSteps.length}`:""}</span><button type="button" className="tour-link" onClick={onExit}>{c.skip}</button></div><div className="tour-message"><Mithu/><div><div className="tour-title">{title}</div><p>{body}</p></div></div><div className="tour-actions">{step==="welcome"?<><div className="tour-language" role="group" aria-label="Guide language"><button type="button" lang="hi" aria-pressed={lang==="hi"} onClick={()=>onLang("hi")}>हिंदी</button><button type="button" lang="en" aria-pressed={lang==="en"} onClick={()=>onLang("en")}>English</button></div><button className="btn primary" type="button" onClick={()=>onBegin(true)}>{c.begin}</button><button className="btn secondary" type="button" onClick={()=>onBegin(false)}>{c.quiet}</button></>:<><button type="button" className="btn secondary" onClick={onSpeak}>🔊 {c.audio}</button>{audio&&<button type="button" className="tour-link" onClick={onMute}>{c.mute}</button>}{step==="form"&&<button className="btn primary" type="button" onClick={onFill}>{c.fill}</button>}{step==="progress"&&<button className="btn primary" type="button" onClick={onFinish}>{c.done}</button>}</>}</div><span className="tour-notice" role="status" aria-live="polite">{notice}</span></div></aside></>;
}
