import { useEffect, useRef } from "react";
import { motion, useDragControls } from "framer-motion";
import { MATERIE, materia, titoloDi, testo, minutiDi } from "./dati.js";
import Progresso from "./Progresso.jsx";
import { Foto, Credito, Meta, Ricco, MORBIDO } from "./pezzi.jsx";
import { Chiudi, Esterno } from "./icone.jsx";

// Il lettore: sale dal basso sul telefono, entra da destra sullo schermo grande.
export default function Lettore({ v, foto, vicini, apri, chiudi, telefono }) {
  const scorri = useRef(null), bottone = useRef(null), trascina = useDragControls();
  const k = materia(v), t = titoloDi(v), f = v.fonte || {};

  useEffect(() => { if (scorri.current) scorri.current.scrollTop = 0; }, [v.id]);
  useEffect(() => {
    const prima = document.activeElement;
    bottone.current && bottone.current.focus({ preventScroll: true });
    const tasto = (e) => {
      if (e.key === "Escape") chiudi();
      if (e.key === "Tab") {
        const el = scorri.current && scorri.current.parentNode;
        const fuoco = el ? el.querySelectorAll('a[href],button') : [];
        if (!fuoco.length) return;
        const primo = fuoco[0], ultimo = fuoco[fuoco.length - 1];
        if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
      }
    };
    document.addEventListener("keydown", tasto);
    document.documentElement.classList.add("bloccato");
    return () => {
      document.removeEventListener("keydown", tasto);
      document.documentElement.classList.remove("bloccato");
      prima && prima.focus && prima.focus({ preventScroll: true });
    };
  }, []);

  const entra = telefono ? { y: "100%" } : { x: 64, opacity: 0 };
  return (
    <div className="lettore-strato">
      <motion.div className="velo" onClick={chiudi}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
      <motion.article className="lettore" data-k={k} role="dialog" aria-modal="true" aria-labelledby="l-titolo"
        initial={entra} animate={{ x: 0, y: 0, opacity: 1 }} exit={entra}
        transition={{ duration: 0.42, ease: MORBIDO }}
        drag={telefono ? "y" : false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
        dragListener={false} dragControls={trascina}
        onDragEnd={(e, i) => { if (i.offset.y > 120 || i.velocity.y > 600) chiudi(); }}>
        <header className="l-barra" onPointerDown={(e) => { if (telefono && !e.target.closest("button")) trascina.start(e); }}>
          <span className="maniglia" aria-hidden="true" />
          <span className="materia" data-k={k}>{MATERIE[k].nome}</span>
          <Progresso scorri={scorri} minuti={minutiDi(v)} chiave={v.id} />
          <button ref={bottone} className="icona" type="button" onClick={chiudi} aria-label="Chiudi la notizia"><Chiudi /></button>
        </header>
        <div className="l-scorri" ref={scorri}>
          <Foto key={v.id} id={v.id} k={k} foto={foto} alt={testo(t)} subito className="l-foto" />
          <div className="l-corpo">
            <Credito id={v.id} foto={foto} />
            <Meta v={v} anno />
            <Ricco as="h2" id="l-titolo" html={t} />
            <Ricco as="p" className="l-semplice" html={v.semplice} />

            <section className="l-dettagli" aria-label="Dettagli tecnici">
              <h3 className="occhiello">Dettagli tecnici</h3>
              {v.titolo_semplice && <Ricco as="h4" html={v.titolo} />}
              {v.sommario && <Ricco as="p" html={v.sommario} />}
              {!!(v.dati && v.dati.length) && (
                <ul className="cifre">
                  {v.dati.map((d, i) => <li key={i}><Ricco as="b" html={d.v} /><Ricco html={d.k} /></li>)}
                </ul>
              )}
              {v.tecnico && <Ricco as="p" html={v.tecnico} />}
              <div className="fonte">
                <Ricco as="strong" html={f.rivista || "Fonte"} />
                {f.rif && <Ricco className="rif" html={f.rif} />}
                {f.url && <a className="bottone pieno" href={f.url} target="_blank" rel="noopener">Leggi lo studio <Esterno width="16" height="16" /></a>}
              </div>
            </section>

            {(vicini.prec || vicini.succ) && (
              <nav className="l-vicini" aria-label="Altre notizie">
                {vicini.prec ? <a href={"#" + vicini.prec.id} onClick={(e) => { e.preventDefault(); apri(vicini.prec.id); }}>
                  <small>← Precedente</small><Ricco html={titoloDi(vicini.prec)} /></a> : <span />}
                {vicini.succ && <a href={"#" + vicini.succ.id} onClick={(e) => { e.preventDefault(); apri(vicini.succ.id); }}>
                  <small>Successiva →</small><Ricco html={titoloDi(vicini.succ)} /></a>}
              </nav>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
}
