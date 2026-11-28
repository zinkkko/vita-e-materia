// Regole sui dati: materie, ordinamento, date, testo arricchito.

export const MATERIE = {
  bio: { nome: "Biologia", breve: "Biologia" },
  eto: { nome: "Comportamento animale", breve: "Animali" },
  veg: { nome: "Piante", breve: "Piante" },
  geo: { nome: "Geologia", breve: "Geologia" },
  fis: { nome: "Fisica", breve: "Fisica" },
  ast: { nome: "Spazio", breve: "Spazio" }
};
export const ORDINE = ["bio", "eto", "veg", "geo", "fis", "ast"];
const NASCOSTE = new Set(["wasp17b-mappa-atmosfera-limbo-2026", "pipistrelli-origine-europa-2026"]);
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const GIORNO = 86400000;

export function materia(v) { return MATERIE[v.dominio] ? v.dominio : "bio"; }

export function giornoDi(iso) {
  const p = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  return p ? Date.UTC(+p[1], +p[2] - 1, +p[3]) / GIORNO : 0;
}
export function oggi() { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / GIORNO; }

const ANNO = String(new Date().getFullYear());
export function dataLunga(iso, conAnno) {
  const p = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!p) return String(iso || "");
  const anno = conAnno === undefined ? p[1] !== ANNO : conAnno;
  return Number(p[3]) + " " + MESI[Number(p[2]) - 1] + (anno ? " " + p[1] : "");
}
export function dataTestata(d = new Date()) {
  const g = GIORNI[d.getDay()];
  return g.charAt(0).toUpperCase() + g.slice(1) + " " + d.getDate() + " " + MESI[d.getMonth()] + " " + d.getFullYear();
}

// Le notizie aggiunte per ultime vanno in cima; a parita conta la data dello studio.
function chiave(v) { return v.aggiunta && v.aggiunta > v.data ? v.aggiunta : v.data; }
export function ordina(a, b) {
  const x = chiave(a), y = chiave(b);
  if (x !== y) return x < y ? 1 : -1;
  return a.data < b.data ? 1 : a.data > b.data ? -1 : 0;
}
export function riscoperta(v) { return !!v.aggiunta && giornoDi(v.aggiunta) - giornoDi(v.data) > 30; }
export function eNature(v) { return /\bnature\b/i.test(testo(v.fonte && v.fonte.rivista)); }
export function nuova(v) { return oggi() - giornoDi(chiave(v)) <= 3; }

export function prepara(arch) {
  const voci = (arch.voci || []).filter((v) => v && v.semplice && !NASCOSTE.has(v.id)).sort(ordina);
  const perId = new Map(voci.map((v) => [v.id, v]));
  return { voci, perId };
}

// Una notizia per materia: la piu nuova se e di questi giorni, altrimenti una dall'archivio
// scelta in base alla data, cosi cambia ogni giorno.
export function unaPerMateria(voci) {
  const g = oggi();
  return ORDINE.map((k, j) => {
    const tutte = voci.filter((v) => v.dominio === k);
    if (!tutte.length) return null;
    if (g - giornoDi(chiave(tutte[0])) <= 3) return { k, v: tutte[0], nuova: true };
    let vecchie = tutte.filter((x) => g - giornoDi(x.data) > 14);
    if (!vecchie.length) vecchie = tutte.length > 1 ? tutte.slice(1) : tutte;
    return { k, v: vecchie[(g * 7 + j * 13) % vecchie.length], nuova: false };
  }).filter(Boolean);
}

export function titoloDi(v) { return v.titolo_semplice || v.titolo; }

// Testo arricchito: i dati possono contenere pochi tag (corsivo, apici, pedici...).
// Tutto il resto viene mostrato come testo.
const PERMESSI = /^(i|b|em|strong|sub|sup|br|p|span|div|ul|ol|li|code|small)$/;
function apostrofi(s) { return s.replace(/(^|[\s(«“\[>])'/g, "$1‘").replace(/'/g, "’"); }
export function ricco(s) {
  const src = String(s == null ? "" : s);
  let out = "";
  const re = /<\/?([a-z0-9]+)([^>]*)>/gi;
  let i = 0, m;
  const esc = (t) => apostrofi(t.replace(/&(?!(?:[a-z]+|#\d+);)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
  while ((m = re.exec(src))) {
    out += esc(src.slice(i, m.index));
    const tag = m[1].toLowerCase();
    if (PERMESSI.test(tag)) {
      const chiude = m[0].charAt(1) === "/";
      const cl = /class="([a-z0-9 _-]+)"/i.exec(m[2]);
      out += chiude ? "</" + tag + ">" : "<" + tag + (cl ? ' class="' + cl[1] + '"' : "") + ">";
    } else out += esc(m[0]);
    i = re.lastIndex;
  }
  return out + esc(src.slice(i));
}
export function testo(s) {
  return String(s || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

export function corrisponde(v, f) {
  if (f.materia !== "tutto" && v.dominio !== f.materia) return false;
  if (f.nature && !eNature(v)) return false;
  if (f.q) {
    const t = testo([v.titolo_semplice, v.titolo, v.semplice, v.sommario].join(" ")).toLowerCase();
    for (const parola of f.q.toLowerCase().split(/\s+/).filter(Boolean)) if (!t.includes(parola)) return false;
  }
  return true;
}

// Minuti di lettura della notizia intera (parte semplice + dettagli tecnici), a 200 parole al minuto.
export function paroleDi(v) {
  const pezzi = [titoloDi(v), v.semplice, v.titolo_semplice ? v.titolo : "", v.sommario, v.tecnico,
    ...(v.dati || []).map((d) => d.v + " " + d.k)];
  return testo(pezzi.filter(Boolean).join(" ")).split(/\s+/).filter(Boolean).length;
}
export function minutiDi(v) { return Math.max(1, Math.round(paroleDi(v) / 200)); }
