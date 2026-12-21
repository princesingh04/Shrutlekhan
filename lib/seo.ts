import type { Metadata } from "next";
import type { Language } from "./model";
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://shrutlekhan.vercel.app").replace(/\/$/,"");
export const pages = [
  {slug:"hindi-dictation",lang:"hi-IN",title:"Hindi dictation practice online (हिंदी श्रुतलेख)",description:"Free Hindi dictation practice for children: listen to Hindi words, practise matras and conjunct letters, write on paper and check your spelling.",heading:"हिंदी श्रुतलेख · Hindi dictation",intro:"Practise Hindi spelling by listening to words and writing in a notebook. Choose everyday Hindi words, मात्रा practice or संयुक्त अक्षर, or create a custom word list."},
  {slug:"english-dictation",lang:"en-IN",title:"English dictation practice for kids",description:"Free English listening and spelling practice for children. Listen to everyday words, school vocabulary and tricky spellings, then check answers together.",heading:"English dictation for kids",intro:"Listen to English vocabulary, write each word in a notebook and review your spelling with a parent or tutor. Start with everyday words, school vocabulary or tricky spellings."},
] as const;
export type PracticePage = typeof pages[number];
export const mainTitle="Suno Likho — Free Hindi & English Dictation for Kids";
export const mainDescription="Free Hindi and English dictation practice for kids. Listen to school words, write in a notebook, create custom word lists and revise difficult spellings.";
export function pageMetadata(title:string,description:string,path:string,lang?:Language):Metadata {
  const url=siteUrl+path;
  return {title:{absolute:title},description,alternates:{canonical:url},openGraph:{type:"website",title,description,url,siteName:"Suno Likho",locale:lang==="hi-IN"?"hi_IN":"en_IN"},twitter:{card:"summary",title,description}};
}
