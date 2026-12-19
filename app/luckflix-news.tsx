"use client";
import {useEffect,useState} from "react";
import "./luckflix-news.css";
const news=[{id:"cinema-experience-v1",tag:"NOVIDADE NO LUCKFLIX",title:"Cinema Experience",description:"Descubra estreias e viva sua paixão pelo cinema.",section:"Cinema"}];
export default function LuckFlixNews({onNavigate}:{onNavigate:(section:string)=>void}){
 const [dismissed,setDismissed]=useState<string[]>([]),[ready,setReady]=useState(false),[index,setIndex]=useState(0),[paused,setPaused]=useState(false);
 useEffect(()=>{try{const value=JSON.parse(localStorage.getItem("lf-news-dismissed")||"[]");if(Array.isArray(value))setDismissed(value.filter(x=>typeof x==="string"));}catch{}setReady(true)},[]);
 const active=news.filter(n=>!dismissed.includes(n.id));
 useEffect(()=>{if(!ready||paused||active.length<2||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const timer=window.setInterval(()=>setIndex(i=>(i+1)%active.length),8000);return()=>window.clearInterval(timer)},[ready,paused,active.length]);
 if(!ready||!active.length)return null;
 const item=active[index%active.length];
 function close(){const next=[...dismissed,item.id];setDismissed(next);setIndex(0);try{localStorage.setItem("lf-news-dismissed",JSON.stringify(next))}catch{}}
 return <section className="lf-news" aria-label="Novidades do LuckFlix" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false)}}><div className="lf-news-row"><button type="button" className="lf-news-link" onClick={()=>onNavigate(item.section)}><span className="lf-news-icon"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 9 2 5l18-4 1 4-18 4M7 4l3 3M14 2l3 3"/></svg></span><span className="lf-news-copy"><small>{item.tag}</small><strong>{item.title}</strong><span>{item.description}</span></span><svg className="lf-news-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button><button type="button" className="lf-news-close" aria-label="Dispensar comunicado" onClick={close}>×</button></div>{active.length>1&&<div className="lf-news-footer"><div role="group" aria-label="Selecionar comunicado">{active.map((n,i)=><button key={n.id} type="button" aria-label={`Comunicado ${i+1}`} aria-current={index%active.length===i?"true":undefined} onClick={()=>setIndex(i)}/>)}</div><button type="button" onClick={()=>setIndex(i=>(i+1)%active.length)}>Próxima novidade ›</button></div>}</section>
}
