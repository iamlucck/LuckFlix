"use client";
import {useEffect,useState,useSyncExternalStore} from "react";
import "./luckflix-news.css";
import {defaultNews,validNews,type HomeNews} from "@/lib/home-news";
const storageKey="lf-news-dismissed";
const subscribeDismissed=(callback:()=>void)=>{window.addEventListener('storage',callback);window.addEventListener('luckflix:news-dismissed',callback);return()=>{window.removeEventListener('storage',callback);window.removeEventListener('luckflix:news-dismissed',callback);};};
const readDismissed=()=>{try{return localStorage.getItem(storageKey)||'[]';}catch{return '[]';}};
const serverDismissed=()=>null;
export default function LuckFlixNews({onNavigate}:{onNavigate:(section:string)=>void}){
 const [news,setNews]=useState<HomeNews[]>([defaultNews]);
 useEffect(()=>{let live=true;const refresh=()=>fetch("/api/home-news",{cache:"no-store"}).then(r=>r.json()).then(d=>{if(live&&validNews(d.item))setNews([d.item]);}).catch(()=>{});refresh();window.addEventListener("luckflix:news-changed",refresh);return()=>{live=false;window.removeEventListener("luckflix:news-changed",refresh)}},[]);
 const stored=useSyncExternalStore<string|null>(subscribeDismissed,readDismissed,serverDismissed);
 const [localDismissed,setLocalDismissed]=useState<string[]>([]),[index,setIndex]=useState(0),[paused,setPaused]=useState(false);
 const ready=stored!==null;let persisted:string[]=[];try{const value=JSON.parse(stored??'[]');if(Array.isArray(value))persisted=value.filter((x:unknown):x is string=>typeof x==='string');}catch{}
 const dismissed=[...new Set([...persisted,...localDismissed])];
 const active=news.filter(n=>n.enabled&&(!n.dismissible||!dismissed.includes(n.id)));
 useEffect(()=>{if(!ready||paused||active.length<2||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const timer=window.setInterval(()=>setIndex(i=>(i+1)%active.length),8000);return()=>window.clearInterval(timer)},[ready,paused,active.length]);
 if(!ready||!active.length)return null;
 const item=active[index%active.length];
 function close(){const next=[...dismissed,item.id];setLocalDismissed(next);setIndex(0);try{localStorage.setItem(storageKey,JSON.stringify(next));window.dispatchEvent(new Event("luckflix:news-dismissed"))}catch{}}
 return <section className="lf-news" aria-label="Novidades do LuckFlix" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false)}}><div className="lf-news-row"><button type="button" className="lf-news-link" disabled={!item.section} onClick={()=>onNavigate(item.section)}><span className="lf-news-icon"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 3 Q12 7 22 3 M3 6 H21 M3 11 H21 M7 6 L6 21 M17 6 L18 21 M12 6 V11"/></svg></span><span className="lf-news-copy"><small>{item.tag}</small><strong>{item.title}</strong><span>{item.description}</span></span>{item.section&&<svg className="lf-news-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>}</button>{item.dismissible&&<button type="button" className="lf-news-close" aria-label="Dispensar comunicado" onClick={close}>×</button>}</div>{active.length>1&&<div className="lf-news-footer"><div role="group" aria-label="Selecionar comunicado">{active.map((n,i)=><button key={n.id} type="button" aria-label={`Comunicado ${i+1}`} aria-current={index%active.length===i?"true":undefined} onClick={()=>setIndex(i)}/>)}</div><button type="button" onClick={()=>setIndex(i=>(i+1)%active.length)}>Próxima novidade ›</button></div>}</section>
}
