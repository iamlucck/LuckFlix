'use client';
import LuckImage from "./luck-image";
import {useEffect,useState,useRef} from 'react';
import {accountFetch} from './account-client';
import {streamingServices,streamingLabel} from '@/lib/subscriptions';
import './streaming-settings.css';
export default function StreamingSettings(){
 const [selected,S]=useState<string[]|null>(null),[logos,L]=useState<Record<string,string>>({}),[busy,B]=useState(false),[error,E]=useState('');const lock=useRef(false);const [attempt,A]=useState(0);
 useEffect(()=>{let live=true;accountFetch('/api/account-subscriptions').then(async r=>{if(!r.ok)throw Error();const d=await r.json();if(live)S(d.selected)}).catch(()=>{if(live)E('Não foi possível carregar assinaturas. Tente novamente.');});accountFetch('/api/tmdb/providers').then(r=>r.ok?r.json():{}).then(v=>{if(live)L(v)}).catch(()=>{});return()=>{live=false}},[attempt]);
 async function toggle(name:string){if(!selected||lock.current)return;lock.current=true;B(true);E('');try{const r=await accountFetch('/api/account-subscriptions',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,selected:!selected.includes(name)})});if(!r.ok)throw Error();S((await r.json()).selected);}catch{E('Não foi possível salvar. Tente novamente.');}finally{lock.current=false;B(false);}}
 return <section className="lf-stream-settings"><div className="lf-stream-heading"><strong>Minhas assinaturas</strong><small aria-live="polite">{selected?`${selected.length} selecionadas`:error?'Indisponível':'Carregando…'}</small></div><div className="lf-stream-grid">{streamingServices.map(name=><button type="button" key={name} disabled={!selected||busy} aria-pressed={selected?.includes(name)??false} onClick={()=>void toggle(name)}>{logos[name]?<LuckImage width={48} height={48} sizes="32px" src={logos[name]} alt=""/>:<span className="lf-stream-fallback" aria-hidden="true">{streamingLabel(name).slice(0,1)}</span>}<span className="lf-stream-name">{streamingLabel(name)}</span><span className="lf-stream-check" aria-hidden="true">{selected?.includes(name)?'✓':''}</span></button>)}</div><small role="status" className={error?"lf-stream-error":undefined}>{error|| (busy?'Salvando…':'Salvamento automático · Perfil da comunidade')}</small>{error&&!selected&&<button type="button" className="lf-stream-retry" onClick={()=>{E('');S(null);A(v=>v+1);}}>Tentar novamente</button>}</section>;
}
