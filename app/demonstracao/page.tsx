'use client';
import Link from 'next/link';
import {Suspense} from 'react';
import {Home} from '../home';
import './demo.css';
export default function Demo(){return <div className="lf-demo-real"><div className="lf-demo-banner"><span><strong>Modo visitante</strong> · Dados demonstrativos · Somente leitura</span><Link href="/">Entrar ou criar conta</Link></div><div className="lf-accountbar"><div id="lf-header-slot" className="lf-header-slot"/><Link href="/">Sair da demo</Link></div><Suspense fallback={<div role="status" style={{padding:24}}>Carregando demonstração…</div>}><Home demo/></Suspense></div>}
