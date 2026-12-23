'use client';
import {useSyncExternalStore} from 'react';
const subscribe=()=>()=>{};
const clientSnapshot=()=>true;
const serverSnapshot=()=>false;
import {createPortal} from 'react-dom';
import './account-feedback.css';
const email='contatoplayluck@gmail.com';
const mailto='mailto:'+email+'?subject='+encodeURIComponent('LuckFlix — Suporte');
export function SupportLink({compact=false}:{compact?:boolean}){return <div className={'lf-support'+(compact?' lf-support-compact':'')}><a href={mailto}>Falar com o administrador</a>{!compact&&<><small>Esqueceu a senha ou precisa de ajuda?</small><a className="lf-support-email" href={mailto}>{email}</a></>}</div>}
export default function Feedback({error='',notice='',onClose}:{error?:string;notice?:string;onClose:()=>void}){
 const mounted=useSyncExternalStore(subscribe,clientSnapshot,serverSnapshot);
 if(!mounted||(!error&&!notice))return null;
 return createPortal(<div className={'lf-feedback '+(error?'lf-feedback-error':'lf-feedback-info')}><div className="lf-feedback-icon" aria-hidden="true">{error?'!':'✓'}</div><div className="lf-feedback-body" role={error?'alert':'status'}><strong>{error?'Não foi possível continuar':'Cadastro recebido'}</strong><p>{error||notice}</p>{error&&<a href={mailto}>Precisa de ajuda? Fale com o administrador</a>}</div><button type="button" aria-label="Fechar aviso" onClick={onClose}>×</button></div>,document.body);
}
