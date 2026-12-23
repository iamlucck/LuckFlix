'use client';
import {useEffect,useState} from 'react';
import './admin-intelligence.css';
type Report={data:Record<string,number>;generatedAt:string};
const groups=[['Usuários',[['Contas','accounts'],['Novos em 7 dias','new7'],['Novos em 30 dias','new30'],['Atividade em 7 dias','active7'],['Atividade em 30 dias','active30'],['Sessões válidas','sessions']]],['Importações',[['Filas aguardando','queued'],['Itens pendentes','pending'],['Itens concluídos','done'],['Itens com falha','failed']]],['Convites',[['Emitidos','invites'],['Utilizados','used'],['Disponíveis','available']]],['Atendimento',[['Chamados abertos','tickets'],['Chamados resolvidos','resolved'],['Contatos abertos','contacts'],['Contatos encerrados','closed']]]] as const;
export default function AdminIntelligence(){const [report,R]=useState<Report|null>(null),[busy,B]=useState(true),[error,E]=useState('');
 async function load(){B(true);E('');try{const r=await fetch('/api/admin-intelligence',{cache:'no-store'});if(!r.ok)throw Error();R(await r.json());}catch{E('Não foi possível atualizar os indicadores.');}finally{B(false);}}
 useEffect(()=>{let active=true;fetch('/api/admin-intelligence',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return await r.json() as Report;}).then(d=>{if(active)R(d);}).catch(()=>{if(active)E('Não foi possível atualizar os indicadores.');}).finally(()=>{if(active)B(false);});return()=>{active=false;};},[]);
 function download(){if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='luckflix-indicadores.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const d=report?.data;
 const fmt=(n:number)=>n.toLocaleString('pt-BR');
 const ratio=(a:number,b:number)=>b?100*a/b:0;
 const pct=(a:number,b:number)=>b?`${ratio(a,b).toLocaleString('pt-BR',{maximumFractionDigits:1})}%`:'—';
 const meter=(label:string,a:number,b:number)=><div className="lai-meter"><div><span>{label}</span><strong>{pct(a,b)}</strong></div><div className="lai-track" role="img" aria-label={`${label}: ${pct(a,b)}`}><i style={{width:`${Math.min(100,ratio(a,b))}%`}}/></div></div>;
 return <div className="la-intelligence">
 <header className="lai-header"><div className="la-int-actions"><button type="button" disabled={busy} onClick={load}>{busy?'Atualizando…':'Atualizar'}</button><button type="button" disabled={!report||busy||!!error} onClick={download}>Exportar JSON</button></div></header>
 {error&&<p className="lai-error" role="alert">{error} {report?'Exibindo a última consulta bem-sucedida.':''}</p>}
 {!report&&!error&&<p role="status">Carregando indicadores…</p>}
 {d&&report&&<><div className="lai-meta"><span>Última consulta</span><time dateTime={report.generatedAt}>{new Date(report.generatedAt).toLocaleString('pt-BR')}</time></div>
 <div className="lai-kpis">{[['Contas cadastradas',fmt(d.accounts),`+${fmt(d.new7)} nos últimos 7 dias`],['Ativos em 30 dias',fmt(d.active30),`${fmt(d.active7)} nos últimos 7 dias`],['Sucesso das importações',pct(d.done,d.done+d.failed),`${fmt(d.done)} itens concluídos`],['Atendimento aberto',fmt(d.tickets+d.contacts),`${fmt(d.tickets)} chamados · ${fmt(d.contacts)} contatos`]].map(([label,value,detail])=><div className="lai-kpi" key={label}><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>)}</div>
 <div className="lai-panels">{groups.map(([name,items])=><div className="lai-panel" key={name}><h4>{name}</h4>{name==='Importações'&&meter('Taxa de sucesso',d.done,d.done+d.failed)}{name==='Convites'&&meter('Utilização dos convites',d.used,d.invites)}<dl>{items.map(([label,key])=><div key={key}><dt>{label}</dt><dd>{fmt(d[key])}</dd></div>)}</dl></div>)}</div>
 <div className="lai-panel lai-attention"><h4>Pontos de atenção</h4>{[[d.failed,'Itens com falha','warning'],[d.pending,'Itens aguardando processamento','neutral'],[d.tickets+d.contacts,'Solicitações de atendimento abertas','neutral']].filter(([n])=>Number(n)>0).map(([n,label,tone])=><div className="lai-alert" key={label} data-tone={tone}><span>{label}</span><strong>{fmt(Number(n))}</strong></div>)}{!d.failed&&!d.pending&&!d.tickets&&!d.contacts&&<p>Nenhuma pendência nestes indicadores.</p>}</div></>}
 <p className="lai-note">Atividade considera o último acesso ou login registrado. A consulta não inclui telemetria histórica de bloqueios, disponibilidade ou backups.</p></div>;
}
