'use client';
import {useEffect,useState,useRef,useCallback,useSyncExternalStore} from 'react';
import {accountFetch} from './account-client';
import {parseSocialPost} from '@/lib/social-post-link';
import MemberBadge from './member-badge';
import ProfilePopup from './profile-popup';
import SocialInteractions from './social-interactions';
import FeedTitle from './community-feed-title';
import type {AvatarFields} from './community-avatar';
type Target=AvatarFields & {id:number;accountid:string;name:string;username?:string;createdat:string;kind:'MOVIE'|'SERIES';tmdbid:number;title:string;poster?:string;year?:number;body:string;spoiler:boolean;activitykey:string|null;self:boolean;liked:boolean;likes:number;comments:number};
const readTarget=()=>new URLSearchParams(window.location.search).get('socialPost');
const subscribeTarget=(fn:()=>void)=>{window.addEventListener('popstate',fn);window.addEventListener('luckflix:target-changed',fn);return()=>{window.removeEventListener('popstate',fn);window.removeEventListener('luckflix:target-changed',fn)}};
export default function SocialPostTarget({open}:{open:(t:{tmdbId:number;type:'MOVIE'|'SERIES';name:string;posterPath?:string})=>void}){
 const raw=useSyncExternalStore(subscribeTarget,readTarget,()=>null);return raw===null?null:<TargetContent key={raw} raw={raw} open={open}/>;
}
function TargetContent({raw,open}:{raw:string;open:(t:{tmdbId:number;type:'MOVIE'|'SERIES';name:string;posterPath?:string})=>void}){
 const [post,P]=useState<Target|null>(null),[state,S]=useState('loading');const generation=useRef(0);
 
 const load=useCallback(async()=>{const request=++generation.current;const id=parseSocialPost(raw);if(id===null)return;try{const r=await accountFetch('/api/community/feed?post='+id);if(request!==generation.current)return;if(r.status===404||r.status===403||r.status===401){P(null);S('unavailable');return;}if(!r.ok)throw Error();const d=await r.json();if(request!==generation.current)return;const target=d.rows?.[0];if(target?.id!==id){P(null);S('unavailable');return;}P(target);S('ready');}catch{if(request===generation.current){P(null);S('error');}}},[raw]);
 useEffect(()=>{const id=parseSocialPost(raw);if(id===null)return;const token=++generation.current;let active=true;accountFetch('/api/community/feed?post='+id).then(async r=>{if(!active||token!==generation.current)return;if([401,403,404].includes(r.status)){P(null);S('unavailable');return;}if(!r.ok)throw Error();const d=await r.json();if(!active||token!==generation.current)return;const target=d.rows?.[0];if(target?.id!==id){P(null);S('unavailable');return;}P(target);S('ready');}).catch(()=>{if(active&&token===generation.current){P(null);S('error');}});return()=>{active=false;};},[raw]);
 function close(){generation.current++;const url=new URL(window.location.href);url.searchParams.delete('socialPost');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);window.dispatchEvent(new Event('luckflix:target-changed'));}
 const displayState=parseSocialPost(raw)===null?'unavailable':state;
 return <section className="lf-social-card lf-target-post" aria-label="Publicação da notificação"><header><strong>Publicação da notificação</strong><button type="button" onClick={close}>Voltar ao feed</button></header>{displayState==='loading'?<p role="status">Carregando publicação…</p>:displayState==='unavailable'?<p role="status">Esta publicação não está mais disponível ou você não tem acesso.</p>:displayState==='error'?<p role="alert">Não foi possível carregar a publicação. <button onClick={()=>{S('loading');void load();}}>Tentar novamente</button></p>:post&&<article className="lf-feed-post"><div className="lf-social-author"><ProfilePopup account={post.accountid} name={post.name} avatar avataricon={post.avataricon} avatarcolor={post.avatarcolor} memberbadge={post.memberbadge}/><div className="lf-author-meta"><div className="lf-author-line"><strong>{post.name}</strong><MemberBadge value={post.memberbadge}/></div><small>{post.username?'@'+post.username:''}</small><small>{new Date(post.createdat).toLocaleString('pt-BR')}</small></div></div>{post.activitykey?<p>Atividade da comunidade</p>:post.spoiler?<details><summary>Mostrar spoiler</summary><p>{post.body}</p></details>:<p className="lf-post-body">{post.body}</p>}<FeedTitle title={post.title} id={post.tmdbid} kind={post.kind} poster={post.poster} year={post.year} rich={!post.activitykey} onOpen={()=>open({tmdbId:post.tmdbid,type:post.kind,name:post.title,posterPath:post.poster})}/><SocialInteractions key={post.id} post={post} refresh={load}/></article>}</section>;
}
