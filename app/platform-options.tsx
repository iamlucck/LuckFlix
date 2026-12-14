"use client";
import {useEffect,useState} from 'react';
import {load} from './availability';
export default function PlatformOptions({platforms,tmdbId,type}:{platforms:{id:number;name:string}[];tmdbId?:number;type:string}){
 const [available,setAvailable]=useState<string[]>([]);
 useEffect(()=>{let live=true;setAvailable([]);if(tmdbId)load(`${type}:${tmdbId}`,type,tmdbId).then(items=>{if(live)setAvailable(items.map(p=>p.name.toLowerCase()))}).catch(()=>{});return()=>{live=false}},[tmdbId,type]);
 const preferred=platforms.filter(p=>available.includes(p.name.toLowerCase()));
 const others=platforms.filter(p=>!available.includes(p.name.toLowerCase()));
 return <>{preferred.length>0&&<optgroup label="Disponível no Brasil">{preferred.map(p=><option key={p.id} value={p.id}>★ {p.name}</option>)}</optgroup>}<optgroup label={preferred.length?'Outras plataformas':'Plataformas'}>{others.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</optgroup></>;
}
