"use client";
import {useEffect,useState} from "react";
import {accountFetch} from "./account-client";
type Job={id:string;status:string;kind?:string;total:number;done:number;failed:number};
export default function HeaderQueue({onOpen}:{onOpen:()=>void}){
 const [job,setJob]=useState<Job|null>(null),[stale,setStale]=useState(false);
 useEffect(()=>{let active=true,busy=false;const controller=new AbortController();async function refresh(){if(busy||!active)return;busy=true;try{const r=await accountFetch('/api/background-import',{signal:controller.signal});if(!r.ok)throw Error('Fila indisponível');const rows:Job[]=await r.json();if(active){setJob(rows.find(j=>j.status==='queued'||j.status==='paused')??null);setStale(false)}}catch{if(active)setStale(true)}finally{busy=false}}void refresh();const timer=setInterval(refresh,15000);return()=>{active=false;clearInterval(timer);controller.abort()}},[]);
 if(!job)return null;const percent=job.total?Math.min(100,Math.round(100*(job.done+job.failed)/job.total)):0;
 return <button type="button" className="lf-header-queue" onClick={onOpen} title={stale?'Última leitura disponível; clique para abrir importação':'Abrir importação'}><span className="lf-hq-top"><span>{stale?'Fila · sem atualização':job.status==='paused'?'Fila pausada':job.kind==='identify'?'Identificando TMDB':'Importação em andamento'}</span><strong>{percent}%</strong></span><progress aria-label="Progresso da fila" max={100} value={percent}/><span className="lf-hq-bottom"><span>{job.done.toLocaleString('pt-BR')} / {job.total.toLocaleString('pt-BR')} concluídos</span><span>{job.failed} falhas</span></span></button>
}
