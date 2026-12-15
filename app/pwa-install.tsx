"use client";
import { useEffect, useState } from "react";
type InstallEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{outcome: string}> };
export default function PwaInstall() {
  const [installed,setInstalled] = useState(true);
  const [open,setOpen] = useState(false);
  const [ios,setIos] = useState(false);
  const [prompt,setPrompt] = useState<InstallEvent|null>(null);
  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)");
    const sync = () => setInstalled(media.matches || Boolean((navigator as Navigator & {standalone?: boolean}).standalone));
    sync();
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    const capture = (e: Event) => { e.preventDefault(); setPrompt(e as InstallEvent); };
    const complete = () => {setInstalled(true); setOpen(false); setPrompt(null);};
    window.addEventListener("beforeinstallprompt",capture);
    window.addEventListener("appinstalled",complete);
    media.addEventListener("change",sync);
    return () => {window.removeEventListener("beforeinstallprompt",capture);window.removeEventListener("appinstalled",complete);media.removeEventListener("change",sync);};
  },[]);
  if (installed) return null;
  async function install() {
    if (!prompt) {setOpen(v=>!v);return;}
    try {await prompt.prompt(); const choice=await prompt.userChoice; if(choice.outcome === "accepted") setOpen(false); else setOpen(true);} catch {setOpen(true);} finally {setPrompt(null);}
  }
  return <aside className="lf-pwa" aria-label="Instalação do LuckFlix">
    {open && <section className="lf-pwa-help" id="lf-pwa-help" aria-label="Como instalar"><div className="lf-pwa-heading"><strong>Instalar LuckFlix</strong><button type="button" onClick={()=>setOpen(false)} aria-label="Fechar instruções">×</button></div><p>{ios ? "No Safari, toque em Compartilhar → Adicionar à Tela de Início. Ative Abrir como App, se disponível, e toque em Adicionar." : "Abra o menu do navegador e escolha Instalar aplicativo ou Adicionar à tela inicial. Se a opção não aparecer, tente no Chrome ou Edge."}</p><small>É necessário estar conectado à internet para usar o LuckFlix.</small></section>}
    <button type="button" className="lf-pwa-button" aria-expanded={open} onClick={install}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 6v9m-3-3 3 3 3-3M10 19h4"/></svg>Instalar LuckFlix</button>
  </aside>;
}
