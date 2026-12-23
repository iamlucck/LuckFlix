'use client';
import {useEffect,useState,useSyncExternalStore} from 'react';
import {accountStorage} from './account-client';
import './cinema-location.css';
type City={id:number;nome:string;microrregiao?:{mesorregiao?:{UF?:{sigla:string}}};'regiao-imediata'?:{'regiao-intermediaria'?:{UF?:{sigla:string}}}};
let catalog:Promise<string[]>|undefined;
function cities(){return catalog??=(fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios?orderBy=nome').then(async r=>{if(!r.ok)throw Error('IBGE');const data:City[]=await r.json();return data.flatMap(c=>{const uf=c.microrregiao?.mesorregiao?.UF?.sigla??c['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla;return uf?[`${c.nome}, ${uf}`]:[]})}).catch(e=>{catalog=undefined;throw e}));}
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function CityPicker({initial,demo,onSave}:{initial:string;demo:boolean;onSave:(city:string)=>void}){const [query,setQuery]=useState(initial),[items,setItems]=useState<string[]>([]),[state,setState]=useState('loading'),[retry,setRetry]=useState(0);useEffect(()=>{let live=true;cities().then(v=>{if(live){setItems(v);setState('ready')}}).catch(()=>{if(live)setState('error')});return()=>{live=false}},[retry]);const q=norm(query);const matches=q.length<2?[]:items.filter(c=>norm(c).includes(q)).sort((a,b)=>Number(norm(b).startsWith(q))-Number(norm(a).startsWith(q))).slice(0,8);return <section id="cinema-location-form" className="lf-city-picker"><label htmlFor="cinema-city">Escolha sua cidade</label><input id="cinema-city" type="search" autoComplete="off" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Digite cidade ou UF"/><small role="status">{state==='loading'?'Carregando municípios…':state==='error'?'Não foi possível consultar o IBGE.':q.length<2?'Digite pelo menos dois caracteres.':!matches.length?'Nenhuma cidade encontrada.':'Selecione uma cidade abaixo.'}</small>{state==='error'&&<button type="button" onClick={()=>{setState('loading');setRetry(v=>v+1)}}>Tentar novamente</button>}<div className="lf-city-results">{matches.map(c=><button type="button" key={c} disabled={demo} onClick={()=>onSave(c)}>{c}<span aria-hidden="true">›</span></button>)}</div><small>{demo?'Seleção indisponível na demonstração.':'Preferência salva neste navegador por conta.'}</small></section>}
// Public navigation links, not a showtimes API. Slugs may differ from TMDB titles.
const slug=(value:string)=>norm(value).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const movieSlugs:Record<string,string>={'vingadores-doutor-destino':'vingadores-doutor-destino'};
export function ingressoLinks(city:string,movie?:string){
 const citySlug=slug(city.split(',')[0]);
 const titleSlug=slug(movie??'');
 const query=citySlug?`?city=${encodeURIComponent(citySlug)}`:'';
 const general=`https://www.ingresso.com/${query}`;
 return {general,film:titleSlug?`https://www.ingresso.com/filme/${movieSlugs[titleSlug]??titleSlug}${query}`:general};
}
const subscribeCity=(callback:()=>void)=>{window.addEventListener('storage',callback);return()=>window.removeEventListener('storage',callback);};
const readCity=()=>{try{return accountStorage.getItem('cinema-city-v1')??'';}catch{return '';}};
const serverCity=()=>'';
export function CinemaSessions({city,movie,onChooseCity}:{city?:string;movie?:string;onChooseCity?:()=>void}){
 const stored=useSyncExternalStore(subscribeCity,readCity,serverCity);
 const location=city??stored;
 const links=ingressoLinks(location,movie);
 return <section className="lf-detail-availability lf-cinema-sessions" aria-label="Programação de cinema">
 <div className="lf-cinema-session-row">
 <svg className="lf-cinema-session-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1Z"/><path d="M13 5v2m0 4v2m0 4v2"/></svg>
 <div className="lf-cinema-session-label"><h3>Cinema</h3><small>{location||'Selecione sua cidade'}</small></div>
 {!location&&onChooseCity&&<button type="button" onClick={onChooseCity}>Escolher cidade</button>}
 <a className="lf-cinema-booking" href={links.film} target="_blank" rel="noopener noreferrer">Ver sessões ↗</a>
 </div>
 {movie&&<a className="lf-cinema-city-link" href={links.general} target="_blank" rel="noopener noreferrer">Programação da cidade · Ingresso.com ↗</a>}
 </section>
}
