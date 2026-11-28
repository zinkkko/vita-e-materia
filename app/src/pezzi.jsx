import { useState } from "react";
import { motion } from "framer-motion";
import { MATERIE, materia, dataLunga, titoloDi, ricco, testo, riscoperta, eNature } from "./dati.js";
import { SEGNI } from "./icone.jsx";

export const MORBIDO = [0.22, 0.8, 0.2, 1];
export const comparsa = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -60px 0px" },
  transition: { duration: 0.5, ease: MORBIDO }
};

export function Ricco({ as: Tag = "span", html, ...p }) {
  return <Tag {...p} dangerouslySetInnerHTML={{ __html: ricco(html) }} />;
}

export function Foto({ id, k, foto, alt, subito, className = "" }) {
  const im = foto[id];
  const [stato, setStato] = useState(im ? "carica" : "manca");
  return (
    <div className={"foto " + className + (stato === "manca" ? " foto-vuota" : "")} data-k={k}>
      {stato !== "manca" && (
        <img src={im.src} alt={alt} loading={subito ? "eager" : "lazy"} decoding="async"
          fetchpriority={subito ? "high" : undefined}
          className={stato === "ok" ? "ok" : ""}
          onLoad={() => setStato("ok")} onError={() => setStato("manca")} />
      )}
      {stato === "manca" && <span className="segno" aria-hidden="true">{SEGNI[k]}</span>}
    </div>
  );
}

export function Credito({ id, foto }) {
  const im = foto[id];
  if (!im) return null;
  return (
    <p className="credito">
      {im.ill ? "Immagine illustrativa. " : ""}Foto: {im.autore},{" "}
      <a href={im.url} target="_blank" rel="noopener">{im.lic}</a>, Wikimedia Commons
    </p>
  );
}

export function Etichetta({ k }) {
  return <span className="materia" data-k={k}>{MATERIE[k].nome}</span>;
}

export function Meta({ v, anno, extra }) {
  const k = materia(v);
  return (
    <p className="meta">
      <Etichetta k={k} />
      <span className="data">{dataLunga(v.data, anno)}</span>
      {riscoperta(v) && <span className="pillola">da riscoprire</span>}
      {eNature(v) && <span className="pillola">da <i>Nature</i></span>}
      {extra}
    </p>
  );
}

export function Carta({ v, foto, apri, variante = "", meta, indice = 0 }) {
  const k = materia(v), t = titoloDi(v);
  return (
    <motion.a href={"#" + v.id} data-k={k}
      className={"carta " + variante}
      onClick={(e) => { e.preventDefault(); apri(v.id); }}
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: MORBIDO, delay: Math.min(indice, 8) * 0.03 }}>
      <Foto id={v.id} k={k} foto={foto} alt={testo(t)} />
      <div className="carta-testo">
        {meta || <Meta v={v} />}
        <Ricco as="h3" html={t} />
        <Ricco as="p" className="estratto" html={v.semplice} />
      </div>
    </motion.a>
  );
}
