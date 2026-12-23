'use client';
import {useId,useState} from 'react';
import {reactions,type Reaction} from '@/lib/social-reactions';
function ReactionIcon({value}:{value:Reaction}){
 const id=useId();
 const face=`${id}-face`,heart=`${id}-heart`,mouth=`${id}-mouth`,tear=`${id}-tear`;
 const heartPath='M32 56C27 52 5 38 5 21C5 5 23 1 32 15C41 1 59 5 59 21C59 38 37 52 32 56Z';
 return <svg className="lf-reaction-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
 <defs>
 <radialGradient id={face} cx="32%" cy="24%" r="78%"><stop stopColor="#fff5ae"/><stop offset=".46" stopColor="#ffdc57"/><stop offset=".82" stopColor="#ffb52e"/><stop offset="1" stopColor="#e88719"/></radialGradient>
 <linearGradient id={heart} x1="0" y1="0" x2="80%" y2="100%"><stop stopColor="#ff91a5"/><stop offset=".35" stopColor="#ff426c"/><stop offset="1" stopColor="#c80b43"/></linearGradient>
 <linearGradient id={mouth} x2="0" y2="100%"><stop stopColor="#49212a"/><stop offset="1" stopColor="#8b3941"/></linearGradient>
 <linearGradient id={tear} x2="70%" y2="100%"><stop stopColor="#d5faff"/><stop offset=".4" stopColor="#59d5ff"/><stop offset="1" stopColor="#167ad8"/></linearGradient>
 </defs>
 {value==='like'?<><path d={heartPath} fill={`url(#${heart})`} stroke="#d82b52" strokeWidth=".8"/><path d="M12 22C11 13 20 9 25 15" fill="none" stroke="#ffd0da" strokeWidth="3" strokeLinecap="round" opacity=".8"/></>:<>
 <circle cx="32" cy="32" r="29" fill={`url(#${face})`} stroke="#ed9d23" strokeWidth=".7"/>
 <path d="M11 23Q15 11 28 9" fill="none" stroke="#fff9d2" strokeWidth="3" strokeLinecap="round" opacity=".7"/>
 {value==='love'?<><g fill={`url(#${heart})`}><path d="M18 30C14 27 5 21 8 15C11 9 17 12 19 16C23 11 30 13 30 19C30 24 22 29 18 30Z"/><path d="M46 30C42 29 34 24 34 19C34 13 41 11 45 16C47 12 53 9 56 15C59 21 50 27 46 30Z"/></g><path d="M16 35Q32 40 48 35Q46 53 32 53Q18 53 16 35Z" fill={`url(#${mouth})`}/><path d="M18 36Q32 40 46 36L43 42Q32 45 21 42Z" fill="#fffdf6"/><path d="M25 50Q32 43 39 50Q32 54 25 50Z" fill="#f57987"/></>:value==='haha'?<><path d="M12 25Q19 15 26 25M38 25Q45 15 52 25" fill="none" stroke="#623321" strokeWidth="4" strokeLinecap="round"/><path d="M15 32Q32 37 49 32Q47 54 32 54Q17 54 15 32Z" fill={`url(#${mouth})`}/><path d="M17 33Q32 37 47 33L44 40Q32 43 20 40Z" fill="#fffdf6"/><path d="M23 50Q32 43 41 50Q32 55 23 50Z" fill="#f57987"/><path d="M12 26C5 34 1 38 5 43C10 49 19 42 16 35Z M52 26C59 34 63 38 59 43C54 49 45 42 48 35Z" fill={`url(#${tear})`}/></>:<><path d="M13 15Q20 10 26 15M38 15Q44 10 51 15" stroke="#9d5a22" strokeWidth="2.5" strokeLinecap="round" fill="none"/><ellipse cx="20" cy="26" rx="8" ry="10" fill="#fffdf5"/><ellipse cx="44" cy="26" rx="8" ry="10" fill="#fffdf5"/><ellipse cx="21" cy="27" rx="4.4" ry="5.5" fill="#492d2b"/><ellipse cx="43" cy="27" rx="4.4" ry="5.5" fill="#492d2b"/><circle cx="19.5" cy="24.5" r="1.5" fill="white"/><circle cx="41.5" cy="24.5" r="1.5" fill="white"/><ellipse cx="32" cy="45" rx="8" ry="11" fill={`url(#${mouth})`}/><path d="M27 51Q32 46 37 51Q32 56 27 51Z" fill="#e67a80"/></>}
 </>}
 </svg>;
}
export default function ReactionPicker({value,count,busy,onChange}:{value?:Reaction|null;count:number;busy:boolean;onChange:(value:Reaction|null)=>void}){
 const [open,setOpen]=useState(false);const selected=reactions.find(r=>r.id===value);
 return <div className="lf-reaction-picker" onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}><button type="button" disabled={busy} aria-expanded={open} aria-label={`Reações: ${count}${selected?', '+selected.label:''}`} onClick={()=>setOpen(!open)}><span className="lf-reaction-symbol" aria-hidden="true">{selected?<ReactionIcon value={selected.id}/>:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.8 8.6c0 4.2-8.8 9.4-8.8 9.4S3.2 12.8 3.2 8.6a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/></svg>}</span><span className="lf-reaction-count">{count}</span></button>{open&&<div className="lf-reaction-options" role="group" aria-label="Escolher reação">{reactions.map(r=><button key={r.id} type="button" disabled={busy} aria-label={r.label} title={r.label} aria-pressed={value===r.id} onClick={()=>{setOpen(false);onChange(value===r.id?null:r.id)}}>{<ReactionIcon value={r.id}/>}</button>)}{selected&&<button type="button" disabled={busy} onClick={()=>{setOpen(false);onChange(null)}}>Remover</button>}</div>}</div>;
}
