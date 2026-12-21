export type Language = "hi-IN" | "en-IN";
export type Mark = "correct" | "retry" | null;
export type WordList = { id: string; name: string; lang: Language; words: string[]; sample?: boolean; retry?: boolean; level?: string; category?: string };
export type Result = { id: string; name: string; lang: Language; total: number; correct: number; retry: string[]; date: string; demo?: boolean };
export type Settings = { rate: number; interval: number; auto: boolean; voices: Partial<Record<Language, string>> };
export type LearningData = { lists: WordList[]; history: Result[]; difficult: { word: string; lang: Language }[]; settings: Settings };
export type Session = { list: WordList; index: number; marks: Mark[]; auto: boolean; demo: boolean };
export const DATA_KEY = "shrutlekhan.v1";
export const GUIDE_KEY = "shrutlekhan.guide.v3";
export const DEMO_ID = "suno-likho-tour-example";
export const languages: Language[] = ["hi-IN", "en-IN"];
export const langName = (lang: Language) => lang === "hi-IN" ? "हिंदी" : "English";
export const defaultData = (): LearningData => ({lists: [], history: [], difficult: [], settings: { rate: .85, interval: 8, auto: false, voices: {} }});
export function parseData(raw: string | null): LearningData {
  if (!raw) return defaultData();
  const parsed = JSON.parse(raw);
  if (!parsed || !Array.isArray(parsed.lists) || !Array.isArray(parsed.history) || !Array.isArray(parsed.difficult)) throw new Error("Invalid saved data");
  return {...defaultData(), ...parsed, settings: {...defaultData().settings, ...parsed.settings, voices: {...parsed.settings?.voices}}};
}
export function splitWords(value: string): string[] {
  return [...new Set(value.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean))];
}
export function validateList(name: string, lang: string, words: string[]): string | null {
  return !name.trim() || name.length > 70 || !languages.includes(lang as Language) || words.length < 1 || words.length > 100 || words.some(w=>w.length>150)
    ? "Enter a name and 1–100 words, each no longer than 150 characters." : null;
}
export function uid() { return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)+Math.random().toString(36).slice(2); }
export function makeSession(list: WordList, demo = false): Session {
  return {list: {...list, words: [...list.words]}, index:0, marks:list.words.map(()=>null), auto:false, demo};
}
export function makeResult(session: Session, id = uid(), date = new Date().toISOString()): Result | null {
  if (session.marks.length !== session.list.words.length || session.marks.some(x=>x===null)) return null;
  return {id, name:session.list.name, lang:session.list.lang, total:session.list.words.length, correct:session.marks.filter(x=>x==="correct").length, retry:session.list.words.filter((_,i)=>session.marks[i]==="retry"), date, ...(session.demo ? {demo:true} : {})};
}
export function recordResult(data: LearningData, session: Session, result: Result): LearningData {
  if (session.demo || result.demo) return data;
  const {list} = session;
  const difficult = data.difficult.filter(x=> !(x.lang===list.lang && list.words.includes(x.word)));
  difficult.push(...result.retry.map(word=>({word,lang:list.lang})));
  return {...data, difficult, history:[result,...data.history].slice(0,200)};
}
export function revisionLists(data: LearningData): WordList[] {
  return languages.flatMap(lang=>{
    const words=data.difficult.filter(x=>x.lang===lang).map(x=>x.word);
    return words.length ? [{id:"retry-"+lang, name:lang==="hi-IN"?"हिंदी · कठिन शब्द":"English · words to revise", lang, words, retry:true}] : [];
  });
}
function dayKey(d: Date) {return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();}
export function calculateStats(data: LearningData, now = new Date()){
  const total=data.history.reduce((sum,r)=>sum+r.total,0);
  const correct=data.history.reduce((sum,r)=>sum+r.correct,0);
  const days=new Set(data.history.map(r=>dayKey(new Date(r.date))));
  const date=new Date(now);
  if(!days.has(dayKey(date)))date.setDate(date.getDate()-1);
  let streak=0;
  while(days.has(dayKey(date))){streak++;date.setDate(date.getDate()-1);}
  return {sessions:data.history.length, accuracy:total?Math.round(correct/total*100):null, streak, revision:data.difficult.length};
}
