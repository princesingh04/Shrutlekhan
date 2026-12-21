import {useState,type FormEvent} from "react";
import {splitWords,validateList,type Language,type WordList} from "../lib/model";
import {Back,Button,spot} from "./shared";
export type Draft={name:string;lang:Language;words:string};
export default function Editor({list,draft,onChange,onSave,onDelete,onBack,guided}:{list?:WordList;draft:Draft;onChange:(d:Draft)=>void;onSave:(name:string,lang:Language,words:string[])=>void;onDelete:()=>void;onBack:()=>void;guided:boolean}){
  const [error,setError]=useState("");
  function submit(e:FormEvent){e.preventDefault();const words=splitWords(draft.words),name=draft.name.trim();const invalid=validateList(name,draft.lang,words);if(invalid){setError(invalid);return;}onSave(name,draft.lang,words);}
  return <div className="narrow"><Back onClick={onBack}/><h1 className="page-title">{list?"Edit word list":"Create a word list"}</h1><p>Use the words from school, homework or your own practice.</p><form id="list-form" className="card form-card" onSubmit={submit}>
    <div className="field"><label htmlFor="list-name">List name</label><input required maxLength={70} id="list-name" name="name" placeholder="e.g. Friday Hindi test" value={draft.name} onChange={e=>onChange({...draft,name:e.target.value})}/></div>
    <div className="field"><label htmlFor="list-lang">Dictation language</label><select id="list-lang" value={draft.lang} onChange={e=>onChange({...draft,lang:e.target.value as Language})}><option value="hi-IN">हिंदी · Hindi</option><option value="en-IN">English</option></select></div>
    <div className="field"><label htmlFor="list-words">Words or short phrases</label><textarea className={spot(guided)} required maxLength={12000} id="list-words" name="words" placeholder={"One word per line\nकमल\nकिताब\nसूरज"} value={draft.words} onChange={e=>onChange({...draft,words:e.target.value})}/><small>One word per line, or separate with commas. Up to 100 unique words. <strong>{splitWords(draft.words).length} words</strong></small></div>
    {error&&<div className="notice" role="alert">{error}</div>}
    <div className="actions"><button type="submit" className={"btn primary"+(guided?" tour-secondary":"")}>Save word list</button>{list&&<Button variant="danger" onClick={onDelete}>Delete list</Button>}<Button variant="ghost" onClick={onBack}>Cancel</Button></div>
  </form></div>;
}
