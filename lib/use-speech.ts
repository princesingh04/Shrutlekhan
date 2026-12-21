"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {Capacitor} from "@capacitor/core";
const nativeSpeech = () => import("@capacitor-community/text-to-speech").then(m=>m.TextToSpeech);
import type {Language} from "./model";
export type Voice = {id:string;name:string;lang:string};
type Status="complete"|"cancelled"|"error";
export function useSpeech(){
  const [voices,setVoices]=useState<Voice[]>([]);
  const [supported,setSupported]=useState(true);
  const [native,setNative]=useState(false);
  const [speaking,setSpeaking]=useState(false);
  const pending=useRef<{id:number;resolve:(status:Status)=>void;timeout:ReturnType<typeof setTimeout>}|null>(null);
  const counter=useRef(0);
  const settle=useCallback((id:number,status:Status)=>{
    if(pending.current?.id!==id)return;
    const current=pending.current;pending.current=null;clearTimeout(current.timeout);setSpeaking(false);current.resolve(status);
  },[]);
  const stop=useCallback(()=>{
    if(pending.current)settle(pending.current.id,"cancelled");
    if(typeof window==="undefined")return;
    if(Capacitor.isNativePlatform()){void nativeSpeech().then(plugin=>plugin.stop()).catch(()=>{});}
    else window.speechSynthesis?.cancel();
  },[settle]);
  useEffect(()=>{
    const isNative=Capacitor.isNativePlatform();setNative(isNative);
    if(isNative){
      let live=true;
      void nativeSpeech().then(plugin=>plugin.getSupportedVoices()).then(({voices:items})=>{if(live)setVoices(items.map((v,i)=>({id:"native:"+i,name:v.name,lang:v.lang})));}).catch(()=>{});
      return ()=>{live=false;stop();};
    }
    const synth=window.speechSynthesis;setSupported(!!synth&&typeof SpeechSynthesisUtterance!=="undefined");
    if(!synth)return;
    const update=()=>setVoices(synth.getVoices().map(v=>({id:v.voiceURI,name:v.name+(v.localService?" · device":""),lang:v.lang})));
    update();synth.addEventListener("voiceschanged",update);
    return ()=>{synth.removeEventListener("voiceschanged",update); stop();};
  },[stop]);
  const speak=useCallback((text:string,lang:Language,rate:number,voiceId="",timeoutMs=30000):Promise<Status>=>{
    // Cancel before each new utterance. Browser synthesis is invoked synchronously within a tap.
    stop();
    const id=++counter.current;
    return new Promise(resolve=>{
      pending.current={id,resolve,timeout:setTimeout(()=>{settle(id,"error");if(Capacitor.isNativePlatform())void nativeSpeech().then(plugin=>plugin.stop()).catch(()=>{});else window.speechSynthesis?.cancel();},timeoutMs)};
      setSpeaking(true);
      if(Capacitor.isNativePlatform()){
        const index=voiceId.startsWith("native:")?Number(voiceId.slice(7)):undefined;
        void nativeSpeech().then(plugin=>{if(pending.current?.id!==id)return;return plugin.speak({text,lang,rate,...(index!==undefined&&Number.isInteger(index)?{voice:index}:{})});})
          .then(()=>settle(id,"complete"),()=>settle(id,"error"));
        return;
      }
      try{
        const synth=window.speechSynthesis;if(!synth)throw Error("Unavailable");
        const prefix=lang.slice(0,2).toLowerCase();
        const available=synth.getVoices();
        const voice=available.find(v=>v.voiceURI===voiceId&&v.lang.toLowerCase().startsWith(prefix))||available.find(v=>v.lang.toLowerCase()===lang.toLowerCase()&&v.localService)||available.find(v=>v.lang.toLowerCase()===lang.toLowerCase())||available.find(v=>v.lang.toLowerCase().startsWith(prefix));
        if(available.length&&!voice){settle(id,"error");return;}
        const utterance=new SpeechSynthesisUtterance(text);utterance.lang=lang;utterance.rate=rate;if(voice)utterance.voice=voice;
        utterance.onend=()=>settle(id,"complete");utterance.onerror=()=>settle(id,"error");synth.speak(utterance);
      }catch{settle(id,"error");}
    });
  },[settle,stop]);
  return {voices,supported,native,speaking,speak,stop};
}
