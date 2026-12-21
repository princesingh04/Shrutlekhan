import type {ReactNode} from "react";
import { calculateStats, type LearningData } from "../lib/model";
export const spot=(active:boolean)=>active?" tour-spotlight":"";
export function Button({children,onClick,variant="secondary",disabled=false,full=false,highlight=false,action,id}:{children:ReactNode;onClick?:()=>void;variant?:string;disabled?:boolean;full?:boolean;highlight?:boolean;action?:string;id?:string}){
  return <button type="button" className={"btn "+variant+(full?" full":"")+spot(highlight)} disabled={disabled} onClick={onClick} data-action={action} data-id={id}>{children}</button>;
}
export function Back({onClick,label="← Back to home"}:{onClick:()=>void;label?:string}){
  return <a className="back" href="#home" onClick={e=>{e.preventDefault();onClick();}}>{label}</a>;
}
export function ProgressBar({value,max,label="Practice progress"}:{value:number;max:number;label?:string}){
  return <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuenow={value} aria-valuemax={max}><div style={{width:`${max?value/max*100:0}%`}}/></div>;
}
export function Stats({data,highlight=false}:{data:LearningData;highlight?:boolean}){
  const s=calculateStats(data);
  return <div className={"stats"+spot(highlight)}>{[["◷",s.sessions,"Practice sessions"],["✓",s.accuracy===null?"—":s.accuracy+"%","Accuracy"],["✦",s.streak+"d","Daily streak"],["↻",s.revision,"Words to revise"]].map(([icon,value,label])=><div className="stat" key={label}><span className="stat-icon">{icon}</span><strong>{value}</strong><span>{label}</span></div>)}</div>;
}
