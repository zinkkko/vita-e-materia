import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

// Adattato da "Reading Progress" (ddoemonn, 21st.dev): barra di lettura legata allo scorrimento,
// con i minuti che restano e un segno di spunta alla fine.
const RIEMPI = { type: "spring", stiffness: 210, damping: 34, mass: 0.9 };
const DISSOLVI = { type: "spring", stiffness: 260, damping: 34, mass: 0.8 };
const SUBITO = { duration: 0 };
const PASSI = 40;

function useProgresso(scorri, chiave) {
  const [passo, setPasso] = useState(0);
  const frame = useRef(0);
  const leggi = useCallback(() => {
    frame.current = 0;
    const el = scorri.current;
    if (!el) return;
    const corsa = el.scrollHeight - el.clientHeight;
    const r = corsa <= 0 ? 1 : Math.min(1, Math.max(0, el.scrollTop / corsa));
    const n = Math.round(r * PASSI);
    setPasso((p) => (p === n ? p : n));
  }, [scorri]);
  useEffect(() => {
    const el = scorri.current;
    if (!el) return;
    const pianifica = () => { if (!frame.current) frame.current = requestAnimationFrame(leggi); };
    el.addEventListener("scroll", pianifica, { passive: true });
    const oss = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(pianifica);
    oss && oss.observe(el);
    oss && el.firstElementChild && oss.observe(el.firstElementChild);
    leggi();
    return () => {
      el.removeEventListener("scroll", pianifica);
      oss && oss.disconnect();
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [leggi, scorri, chiave]);
  return passo;
}

export default function Progresso({ scorri, minuti, chiave }) {
  const passo = useProgresso(scorri, chiave);
  const fermo = useReducedMotion();
  const quota = passo / PASSI, fine = passo >= PASSI;
  const restano = Math.max(1, Math.ceil((1 - quota) * minuti));
  const per = Math.round(quota * 100);
  const manca = restano === 1 ? "manca 1 min" : "mancano " + restano + " min";
  return (
    <>
      <div className="progresso" role="progressbar" aria-label="Lettura della notizia"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={per}
        aria-valuetext={fine ? "Letta tutta" : per + "% letto, " + manca}>
        <motion.span className="progresso-riempi" initial={false} animate={{ scaleX: quota }} transition={fermo ? SUBITO : RIEMPI} />
      </div>
      <span className="progresso-tempo" aria-hidden="true">
        <span className="progresso-ombra">Fine · {minuti} min</span>
        <motion.span initial={false} animate={{ opacity: fine ? 0 : 1 }} transition={fermo ? SUBITO : DISSOLVI}>
          {manca}
        </motion.span>
        <motion.span className="progresso-fine" initial={false} animate={{ opacity: fine ? 1 : 0 }} transition={fermo ? SUBITO : DISSOLVI}>
          <svg width="12" height="12" viewBox="0 0 256 256" fill="none" aria-hidden="true">
            <motion.polyline points="216 72 104 184 48 128" stroke="currentColor" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round"
              initial={false} animate={{ pathLength: fine ? 1 : 0 }} transition={fermo ? SUBITO : { duration: 0.3, delay: 0.08 }} />
          </svg>
          Fine · {minuti} min
        </motion.span>
      </span>
    </>
  );
}
