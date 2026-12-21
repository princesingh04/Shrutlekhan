"use client";
import { create } from "zustand";
import { DATA_KEY, defaultData, parseData, type LearningData } from "./model";
type LearningStore = {
  data: LearningData; ready: boolean; storageOK: boolean;
  hydrate: () => void; update: (fn: (data: LearningData) => LearningData) => void;
};
export const useLearning = create<LearningStore>((set,get)=>({
  data:defaultData(),ready:false,storageOK:true,
  hydrate:()=>{
    if(get().ready)return;
    try{set({data:parseData(localStorage.getItem(DATA_KEY)),ready:true});}
    catch{set({ready:true,storageOK:false});}
  },
  update:fn=>{
    const data=fn(get().data);set({data});
    try{localStorage.setItem(DATA_KEY,JSON.stringify(data));set({storageOK:true});}
    catch{set({storageOK:false});}
  }
}));
