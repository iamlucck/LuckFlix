"use client";
import {useEffect,useState} from 'react';
import {load} from './availability';
export default function PlatformOptions({platforms,tmdbId,type}:{platforms:{id:number;name:string}[];tmdbId?:number;type:string}){
 const key=JSON.stringify([type,tmdbId]);
 const [result,setResult]=useState<{key:string;names:string[]}|null>(null);
 const available=result?.key===key?result.names:[];
 useEffect(()=>{let live=true;if(tmdbId)load(`${type}:${tmdbId}`,type,tmdbId).then(items=>{if(live)setResult({key,names:items.map(p=>p.name.toLowerCase())})}).catch(()=>{if(live)setResult({key,names:[]})});return()=>{live=false}},[tmdbId,type,key]);
 const preferred=platforms.filter(p=>available.includes(p.name.toLowerCase()));
 const others=platforms.filter(p=>!available.includes(p.name.toLowerCase()));
 return <>{preferred.length>0&&<optgroup label="Disponível no Brasil">{preferred.map(p=><option key={p.id} value={p.id}>★ {p.name}</option>)}</optgroup>}<optgroup label={preferred.length?'Outras plataformas':'Plataformas'}>{others.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</optgroup></>;
}
