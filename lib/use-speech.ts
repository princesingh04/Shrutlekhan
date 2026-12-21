"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {Capacitor} from "@capacitor/core";
import {bundledAudio} from "./bundled-audio";
import type {Language} from "./model";
const nativeSpeech = () => import("@capacitor-community/text-to-speech").then(m=>m.TextToSpeech);
export type Voice = {id:string;name:string;lang:string};
type Status="complete"|"cancelled"|"error";
type Pending={id:number;resolve:(status:Status)=>void;timeout:ReturnType<typeof setTimeout>|null;cleanup:()=>void};

export function useSpeech(){
  const [voices,setVoices]=useState<Voice[]>([]);
  const [supported,setSupported]=useState(true);
  const [native,setNative]=useState(false);
  const [speaking,setSpeaking]=useState(false);
  const pending=useRef<Pending|null>(null);
  const counter=useRef(0);
  const failedLanguages=useRef(new Set<Language>());
  const settle=useCallback((id:number,status:Status)=>{
    if(pending.current?.id!==id)return;
    const current=pending.current;pending.current=null;
    if(current.timeout)clearTimeout(current.timeout);
    current.cleanup();setSpeaking(false);current.resolve(status);
  },[]);
  const stop=useCallback(()=>{
    if(pending.current)settle(pending.current.id,"cancelled");
  },[settle]);
  useEffect(()=>{
    const isNative=Capacitor.isNativePlatform();setNative(isNative);
    if(isNative){
      let live=true;
      void nativeSpeech().then(plugin=>plugin.getSupportedVoices()).then(({voices:items})=>{if(live)setVoices(items.map((v,i)=>({id:"native:"+i,name:v.name,lang:v.lang})));}).catch(()=>{});
      return ()=>{live=false;stop();};
    }
    const synth=window.speechSynthesis;
    // A missing speech-synthesis engine is not an error for the bundled lessons.
    setSupported(typeof Audio!=="undefined"||!!synth&&typeof SpeechSynthesisUtterance!=="undefined");
    if(!synth)return;
    const update=()=>{failedLanguages.current.clear();setVoices(synth.getVoices().map(v=>({id:v.voiceURI,name:v.name+(v.localService?" · device":""),lang:v.lang})));};
    update();synth.addEventListener?.("voiceschanged",update);
    return ()=>{synth.removeEventListener?.("voiceschanged",update);stop();};
  },[stop]);
  const speak=useCallback((text:string,lang:Language,rate:number,voiceId="",timeoutMs=30000):Promise<Status>=>{
    stop();
    const id=++counter.current;
    const clip=bundledAudio(text,lang);
    return new Promise(resolve=>{
      const job:Pending={id,resolve,timeout:null,cleanup:()=>{}};
      pending.current=job;setSpeaking(true);
      const active=()=>pending.current===job;
      const complete=()=>settle(id,"complete");
      const fail=()=>settle(id,"error");
      const clearPhase=()=>{
        if(job.timeout)clearTimeout(job.timeout);job.timeout=null;
        const cleanup=job.cleanup;job.cleanup=()=>{};cleanup();
      };
      const arm=(callback:()=>void,ms:number)=>{
        if(job.timeout)clearTimeout(job.timeout);
        job.timeout=setTimeout(()=>{if(active())callback();},ms);
      };
      const playClip=()=>{
        if(!active())return;
        clearPhase();
        if(!clip||typeof Audio==="undefined"){fail();return;}
        try{
          const player=new Audio(clip);
          player.preload="auto";
          // Files are recorded at the normal preset. Preserve pitch while changing speed.
          player.playbackRate=Math.max(.5,Math.min(1.5,rate/.85));
          player.preservesPitch=true;
          job.cleanup=()=>{player.onended=null;player.onerror=null;player.pause();player.removeAttribute("src");player.load();};
          player.onended=complete;player.onerror=fail;
          arm(fail,timeoutMs);
          void player.play().catch(()=>{if(active())fail();});
        }catch{fail();}
      };
      const useFallback=()=>{
        if(!active())return;
        failedLanguages.current.add(lang);
        playClip();
      };
      // A previous speech failure means built-in audio can be used immediately
      // on the next tap. Explicit voice selections still get another chance.
      if(clip&&!voiceId&&failedLanguages.current.has(lang)){playClip();return;}
      if(Capacitor.isNativePlatform()){
        const index=voiceId.startsWith("native:")?Number(voiceId.slice(7)):undefined;
        let cancelled=false;
        let plugin:Awaited<ReturnType<typeof nativeSpeech>>|undefined;
        job.cleanup=()=>{cancelled=true;if(plugin)void plugin.stop().catch(()=>{});};
        arm(useFallback,timeoutMs);
        void nativeSpeech().then(async instance=>{
          if(!active()||cancelled)return;plugin=instance;
          const {supported}=await instance.isLanguageSupported({lang});
          if(!active()||cancelled)return;
          if(!supported){useFallback();return;}
          await instance.speak({text,lang,rate,...(index!==undefined&&Number.isInteger(index)?{voice:index}:{})});
          if(active()&&!cancelled)complete();
        }).catch(()=>{if(active()&&!cancelled)useFallback();});
        return;
      }
      try{
        const synth=window.speechSynthesis;
        if(!synth||typeof SpeechSynthesisUtterance==="undefined"){playClip();return;}
        const prefix=lang.slice(0,2).toLowerCase();
        const matching=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith(prefix));
        matching.sort((a,b)=>{
          const rank=(v:SpeechSynthesisVoice)=>Number(v.voiceURI===voiceId&&!!voiceId)*8+Number(v.lang.toLowerCase()===lang.toLowerCase())*4+Number(v.localService)*2+Number(v.default);
          return rank(b)-rank(a);
        });
        // No matching installed voice: play the bundled clip directly from the
        // user gesture rather than hoping a different language voice reads it.
        if(!matching.length&&clip){playClip();return;}
        // When getVoices() is still initializing, allow the browser to resolve
        // the requested language itself. Do not select an unrelated voice.
        if(!matching.length&&synth.getVoices().length){fail();return;}
        let index=0;
        const tryVoice=()=>{
          if(!active())return;clearPhase();
          const utterance=new SpeechSynthesisUtterance(text);
          const voice=matching[index++];
          utterance.lang=voice?.lang||lang;utterance.rate=rate;if(voice)utterance.voice=voice;
          let live=true;
          job.cleanup=()=>{live=false;utterance.onstart=null;utterance.onend=null;utterance.onerror=null;synth.cancel();};
          const onFailure=()=>{
            if(!active()||!live)return;
            // For fixed text, prefer the clip on the first failure. For custom
            // words, try another compatible voice before reporting a problem.
            if(clip){useFallback();return;}
            if(index<matching.length&&index<3){tryVoice();return;}
            fail();
          };
          utterance.onstart=()=>{if(active()&&live)arm(onFailure,timeoutMs);};
          utterance.onend=()=>{if(active()&&live)complete();};
          utterance.onerror=onFailure;
          arm(onFailure,4000);
          try{synth.speak(utterance);}catch{onFailure();}
        };
        tryVoice();
      }catch{useFallback();}
    });
  },[settle,stop]);
  return {voices,supported,native,speaking,speak,stop};
}
