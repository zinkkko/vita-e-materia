// Icone SVG in stile Lucide, 24x24, tratto 1.8.
const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
export const Cerca = (p) => <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
export const Luna = (p) => <svg {...base} {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>;
export const Sole = (p) => <svg {...base} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
export const Chiudi = (p) => <svg {...base} {...p}><path d="M18 6 6 18M6 6l12 12" /></svg>;
export const Freccia = (p) => <svg {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const Su = (p) => <svg {...base} {...p}><path d="m6 15 6-6 6 6" /></svg>;
export const Esterno = (p) => <svg {...base} {...p}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>;
export const Sinistra = (p) => <svg {...base} {...p}><path d="m15 6-6 6 6 6" /></svg>;
export const Destra = (p) => <svg {...base} {...p}><path d="m9 6 6 6-6 6" /></svg>;
export const Giu = (p) => <svg {...base} {...p}><path d="m6 9 6 6 6-6" /></svg>;

// Segni delle materie, usati quando una foto manca o non si carica.
export const SEGNI = {
  bio: <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="50" cy="50" r="40" /><circle cx="58" cy="44" r="14" /><circle cx="34" cy="64" r="4" /><circle cx="66" cy="70" r="3" /></svg>,
  eto: <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M18 62c10-22 26-30 44-24 10 3 16 10 20 18-12 6-24 8-36 4" /><circle cx="68" cy="46" r="2.5" /><path d="M30 64c-2 8-8 14-14 16M44 66c0 8-2 14-6 18" /></svg>,
  veg: <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M50 8C80 30 82 70 50 92 18 70 20 30 50 8Z" /><path d="M50 18v72M50 40l-14-10M50 40l14-10M50 58l-18-12M50 58l18-12" /></svg>,
  geo: <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M8 58 36 20l15 21 10-12 31 29" /><path d="M8 58h84M8 71c14-6 28 6 42 0s28 6 42 0M8 84c14-6 28 6 42 0s28 6 42 0" /></svg>,
  fis: <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="50" cy="50" r="40" /><path d="M14 50c6-18 12-18 18 0s12 18 18 0 12-18 18 0 12 18 18 0" /></svg>,
  ast: <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="50" cy="50" r="9" /><ellipse cx="50" cy="50" rx="42" ry="16" transform="rotate(-24 50 50)" /><ellipse cx="50" cy="50" rx="42" ry="16" transform="rotate(36 50 50)" /></svg>
};
