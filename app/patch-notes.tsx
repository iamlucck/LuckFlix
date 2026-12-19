import manifest from "../package.json";
import "./patch-notes.css";

export const currentVersion = `Beta ${manifest.version.split("-")[0]}`;
const releases = [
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
export default function PatchNotes(){return <section className="lf-patches" aria-label="Histórico de versões"><header className="lf-patches-intro"><div><span className="lf-patch-eyebrow">LUCKFLIX / HISTÓRICO DE VERSÕES</span><h1>Notas de atualização</h1><p>Conheça as novidades e acompanhe a evolução do LuckFlix.</p></div><div className="lf-patch-version"><span>Versão atual</span><strong>{currentVersion}</strong></div></header><h2 className="lf-patch-heading">Histórico de versões <span>{releases.length} versões</span></h2><div className="lf-patch-timeline">{releases.map((release,index)=><details className="lf-patch" key={release.version} open={index===0?true:undefined}><summary><div><span className="lf-patch-number">Beta {release.version}</span><h3>{release.title}</h3></div>{index===0&&<span className="lf-patch-current">Mais recente</span>}<span className="lf-patch-chevron" aria-hidden="true">⌄</span></summary><div className="lf-patch-body">{release.groups.map(group=><div className="lf-patch-group" key={group.label}><h4>{group.label}</h4><ul>{group.items.map(item=><li key={item}>{item}</li>)}</ul></div>)}</div></details>)}</div></section>}
