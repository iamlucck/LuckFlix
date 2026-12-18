import manifest from "../package.json";
import "./patch-notes.css";

export const currentVersion = `Beta ${manifest.version.split("-")[0]}`;
const releases = [
 {version:"1.3.0", title:"Sincronização de atividades", groups:[{label:"Novidades",items:["Nova seção Notas de atualização e identificação da versão no menu.","Sincronização da atividade pessoal após registros e importações."]},{label:"Melhorias",items:["Atualização periódica dos dados de atividade e ao retornar à aba."]}]},
 {version:"1.2.0", title:"Experiência Comunidade", groups:[{label:"Novidades",items:["Feed de atividades, avaliações e comentários.","Progresso de séries e identificação dos membros."]},{label:"Melhorias",items:["Avaliações e comentários unificados; disponibilidade de streaming nos cards."]}]},
 {version:"1.1.0", title:"Experiência Cinema", groups:[{label:"Novidades",items:["Estreias recentes, próximos lançamentos e filmes aguardados.","Seleção de cidade e links para programação de cinema."]}]},
 {version:"1.0.0", title:"Acesso antecipado", groups:[{label:"Novidades",items:["Acesso por convite, biblioteca pessoal, histórico, avaliações e recomendações."]}]}
];
export default function PatchNotes(){return <section className="lf-patches" aria-label="Histórico de versões"><div className="lf-patches-intro"><span>VERSÃO ATUAL</span><strong>{currentVersion}</strong><p>Conheça as novidades e acompanhe a evolução do LuckFlix.</p></div>{releases.map((release,index)=><article className="lf-patch" key={release.version}><div className="lf-patch-top"><span>Beta {release.version}</span>{index===0&&<span className="lf-patch-current">Mais recente</span>}</div><h2>{release.title}</h2>{release.groups.map(group=><div className="lf-patch-group" key={group.label}><h3>{group.label}</h3><ul>{group.items.map(item=><li key={item}>{item}</li>)}</ul></div>)}</article>)}<p className="lf-patch-foot">LuckFlix · Desenvolvido por Luck</p></section>}
