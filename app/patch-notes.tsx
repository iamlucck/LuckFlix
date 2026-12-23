"use client";
import LuckImage from "./luck-image";
import { useEffect, useState } from "react";
import { accountFetch } from "./account-client";
import manifest from "../package.json";
import "./patch-notes.css";

export const currentVersion = `Beta ${manifest.version.split("-")[0]}`;
const releases = [
 {"version":"1.6.0","title":"Experiência Social + Novas Conexões","groups":[{"label":"Novidades","items":["Cadastro sem obrigatoriedade de convite.","Identificação Beta Tester para novos usuários.","Novas reações em publicações e comentários.","Reações Premium com ícones exclusivos em alta definição.","Compartilhamento de títulos nos Stories.","Modelos cinematográfico e minimalista.","Personalização e exportação de artes em PNG."]},{"label":"Melhorias","items":["Aprimoramento dos convites individuais.","Rotação mais diversificada dos destaques e recomendações.","Direcionamento das notificações para suas publicações.","Refinamento da tipografia e das interações da comunidade.","Otimização do carregamento de imagens.","Aprimoramento do desempenho das atividades da comunidade.","Melhorias de acessibilidade e responsividade."]},{"label":"Correções","items":["BUG-002: Correção da falha na importação de títulos.","BUG-003: Refinamento do cabeçalho dos perfis da comunidade.","Correção da rolagem horizontal do Continuar Assistindo."]}]},
 {version:"1.5.1",title:"Fix Patch — Central de Notificações",groups:[{label:"Melhorias",items:["Maior espaçamento e organização dos cartões de notificações."]},{label:"Correções",items:["Marcação automática das notificações como lidas ao abrir a central.","Ajuste na operação de limpar todas as notificações e na recuperação de falhas de salvamento."]}]},
 {version:"1.5.0",title:"Universo Anime + Busca Inteligente",groups:[{label:"Novidades",items:["Busca rápida transparente e página dedicada com capas, fotografias, filtros e filmografias.","Notificações Beta com identificação de curtidas, comentários, respostas e menções.","Notificações push para novas respostas e atualizações de chamados no Fale com o Luck."]},{label:"Melhorias",items:["Remoção do Descubra em Novelas e Animes.","Interface de busca adaptada ao mobile e desktop.","Em Alta com recomendações personalizadas e filtros por categoria.","Carrossel e comunicados da página inicial com visual refinado."]},{label:"Correções",items:["Ajustes de classificação de animes e dimensionamento dos destaques.","Ajustes de estabilidade e carregamento."]}]},
 {
  "version": "1.4.0",
  "title": "Reformulação da Comunidade + Notificações Beta",
  "groups": [
    {
      "label": "Novidades",
      "items": [
        "Comunidade reformulada com Feed Principal e Meus Posts.",
        "Notificações push em fase Beta, incluindo suporte a PWA em dispositivos compatíveis.",
        "Novos perfis da comunidade com visual premium.",
        "Seleção personalizada de assinaturas de streaming.",
        "Interações nas atividades compartilhadas."
      ]
    },
    {
      "label": "Melhorias",
      "items": [
        "Interface otimizada para mobile e desktop.",
        "Publicações mais compactas e organizadas, com sinopse nas recomendações publicadas na comunidade.",
        "Plataformas de streaming integradas aos títulos, quando disponíveis.",
        "Leitura automática das notificações ao abrir a central.",
        "Nova interface de ativação das notificações.",
        "Sincronização das preferências entre dispositivos."
      ]
    },
    {
      "label": "Correções",
      "items": [
        "Melhorias de desempenho e estabilidade.",
        "Otimização das conexões com o banco de dados.",
        "Correções de duplicidades e inconsistências visuais.",
        "Aprimoramento do carregamento de informações."
      ]
    },
    {
      "label": "Previsto para 1.5",
      "items": [
        "Biblioteca exclusiva dedicada a animes.",
        "Acompanhamento de temporadas e episódios de animes.",
        "Estatísticas específicas para animes.",
        "Aprimoramento das recomendações personalizadas."
      ]
    }
  ]
},
 {version:"1.3.1", title:"Interface e sincronização do histórico", groups:[{label:"Melhorias",items:["Novo visual das notas de atualização, com histórico expansível."]},{label:"Correções",items:["Resumo de atividade inclui episódios de séries em andamento e registros anteriores do ano selecionado pelo resumo.","Atualização automática do resumo após alterações e ao retornar à plataforma."]}]},
 {version:"1.3.0", title:"Sincronização de atividades", groups:[{label:"Novidades",items:["Nova seção Notas de atualização e identificação da versão no menu.","Sincronização da atividade pessoal após registros e importações."]},{label:"Melhorias",items:["Atualização periódica dos dados de atividade e ao retornar à aba."]}]},
 {version:"1.2.0", title:"Experiência Comunidade", groups:[{label:"Novidades",items:["Feed de atividades, avaliações e comentários.","Progresso de séries e identificação dos membros."]},{label:"Melhorias",items:["Avaliações e comentários unificados; disponibilidade de streaming nos cards."]}]},
 {version:"1.1.0", title:"Experiência Cinema", groups:[{label:"Novidades",items:["Estreias recentes, próximos lançamentos e filmes aguardados.","Seleção de cidade e links para programação de cinema."]}]},
 {version:"1.0.0", title:"Acesso antecipado", groups:[{label:"Novidades",items:["Acesso por convite, biblioteca pessoal, histórico, avaliações e recomendações."]}]}
];
const featured = [{id:37854,name:"One Piece"},{id:46260,name:"Naruto"},{id:209867,name:"Frieren"}];
type Art = {id:number;poster:string|null;backdrop:string|null};
function AnimeEdition(){
 const [art,setArt]=useState<Art[]>([]);
 const [crunchLogo,setCrunchLogo]=useState<string>();
 useEffect(()=>{const c=new AbortController();accountFetch("/api/tmdb/providers",{signal:c.signal}).then(r=>r.ok?r.json():null).then(d=>{if(typeof d?.Crunchyroll==="string"&&d.Crunchyroll.startsWith("https://image.tmdb.org/"))setCrunchLogo(d.Crunchyroll)}).catch(()=>{});return()=>c.abort()},[]);
 useEffect(()=>{const controller=new AbortController();accountFetch('/api/tmdb/patch-art',{signal:controller.signal}).then(r=>r.ok?r.json():null).then(d=>{if(Array.isArray(d?.results))setArt(d.results)}).catch(()=>{});return()=>controller.abort()},[]);
 const image=(path:string|null|undefined,size:string)=>path&&/^\/[a-zA-Z0-9_.-]+$/.test(path)?`https://image.tmdb.org/t/p/${size}${path}`:undefined;
 return <div className="lf-patch-special lf-premium-edition lf-clean-edition">
 <div className="lf-anime-editorial"><div className="lf-clean-hero"><span className="lf-premium-kicker">BETA 1.5.0 · EDIÇÃO ESPECIAL</span><h2>Um novo universo.</h2><p>Suas histórias favoritas ganham um espaço exclusivo no LuckFlix: o Universo Anime.</p><p>Organize sua coleção, acompanhe temporadas e episódios e mantenha seu histórico sempre atualizado.</p></div>
 <section className="lf-clean-gallery" aria-label="Animes em destaque"><div className="lf-premium-posters">{featured.map(t=>{const src=image(art.find(a=>a.id===t.id)?.poster,'w342');return <a key={t.id} href={`https://www.themoviedb.org/tv/${t.id}`} target="_blank" rel="noopener noreferrer"><div className="lf-premium-cover"><span aria-hidden="true">{t.name}</span>{src&&<LuckImage width={160} height={240} sizes="(max-width: 600px) 45vw, 160px" src={src} alt={`Capa de ${t.name}`} loading="lazy" onError={e=>{e.currentTarget.style.display='none'}}/>}</div><strong>{t.name}</strong></a>})}</div><p className="lf-premium-credit">Imagens: TMDB.</p></section></div>
 <section className="lf-clean-features"><article className="lf-crunch-highlight">{crunchLogo&&<LuckImage width={48} height={48} sizes="32px" className="lf-crunch-logo" src={crunchLogo} alt="" onError={e=>{e.currentTarget.style.display="none"}}/>}<div><h3>Crunchyroll <small>Nova plataforma</small></h3><p>Filtre títulos pela Crunchyroll e visualize sua disponibilidade de streaming nos detalhes, quando informada pelo TMDB.</p></div></article></section></div>
}
export default function PatchNotes(){return <section className="lf-patches" aria-label="Histórico de versões"><header className="lf-patches-intro"><div><span className="lf-patch-eyebrow">LUCKFLIX / HISTÓRICO DE VERSÕES</span><h1>Notas de atualização</h1><p>Conheça as novidades e acompanhe a evolução do LuckFlix.</p></div><div className="lf-patch-version"><span>Versão atual</span><strong>{currentVersion}</strong></div></header><h2 className="lf-patch-heading">Histórico de versões <span>{releases.length} versões</span></h2><div className="lf-patch-timeline">{releases.map((release,index)=><details className="lf-patch" key={release.version} open={index===0?true:undefined}><summary><div><span className="lf-patch-number">Beta {release.version}</span><h3>{release.title}</h3></div>{index===0&&<span className="lf-patch-current">Mais recente</span>}<span className="lf-patch-chevron" aria-hidden="true">⌄</span></summary><div className="lf-patch-body">{release.version==="1.5.0"&&<AnimeEdition/>}{release.groups.map(group=><div className="lf-patch-group" key={group.label}><h4>{group.label}</h4><ul>{group.items.map(item=><li key={item}>{item}</li>)}</ul></div>)}</div></details>)}</div></section>}
