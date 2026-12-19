'use client';
import {Suspense} from 'react';
import {Home} from '../home';
import './demo.css';
export default function Demo(){return <div className="lf-demo-real"><div className="lf-demo-banner"><span><strong>Modo visitante</strong> · Dados demonstrativos · Somente leitura</span><a href="/">Entrar ou criar conta</a></div><div className="lf-accountbar"><div id="lf-header-slot" className="lf-header-slot"/><a href="/">Sair da demo</a></div><Suspense fallback={<div role="status" style={{padding:24}}>Carregando demonstração…</div>}><Home demo/></Suspense></div>}
