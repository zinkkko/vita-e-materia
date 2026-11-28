import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { AnimatePresence, LayoutGroup, motion, useScroll, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { MATERIE, ORDINE, materia, dataLunga, dataTestata, titoloDi, testo, eNature, unaPerMateria, corrisponde, prepara, minutiDi } from "./dati.js";
import { Foto, Credito, Meta, Ricco, Carta, comparsa, MORBIDO } from "./pezzi.jsx";
import Lettore from "./Lettore.jsx";
import { Cerca, Luna, Sole, Freccia, Su, Sinistra, Destra, Giu, Chiudi } from "./icone.jsx";

const PAGINA = 12;
const usaTelefono = () => {
  const q = "(max-width: 720px)";
  const [si, setSi] = useState(() => matchMedia(q).matches);
  useEffect(() => { const m = matchMedia(q); const f = () => setSi(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return si;
};

export default function App({ arch, foto }) {
  const { voci, perId } = useMemo(() => prepara(arch), [arch]);
  const telefono = usaTelefono();
  const [filtro, setFiltro] = useState({ materia: "tutto", nature: false, q: "" });
  const [mostrate, setMostrate] = useState(PAGINA);
  const [aperta, setAperta] = useState(null);

  /* ---------- notizia aperta legata all'indirizzo (#id) ---------- */
  useEffect(() => {
    const leggi = () => { let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} setAperta(perId.has(id) ? id : null); };
    leggi(); window.addEventListener("hashchange", leggi);
    return () => window.removeEventListener("hashchange", leggi);
  }, [perId]);
  const apri = useCallback((id) => { if (location.hash.slice(1) !== id) location.hash = id; else setAperta(id); }, []);
  const chiudi = useCallback(() => {
    setAperta(null);
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { location.hash = ""; }
  }, []);
  useEffect(() => { document.title = aperta ? testo(titoloDi(perId.get(aperta))) + " · Vita e Materia" : "Vita e Materia"; }, [aperta, perId]);

  const filtrate = useMemo(() => voci.filter((v) => corrisponde(v, filtro)), [voci, filtro]);
  const vicini = useMemo(() => {
    if (!aperta) return {};
    let lista = filtrate.some((v) => v.id === aperta) ? filtrate : voci;
    const i = lista.findIndex((v) => v.id === aperta);
    return { prec: lista[i - 1], succ: lista[i + 1] };
  }, [aperta, filtrate, voci]);

  const elenco = useRef(null);
  const vaiAllElenco = () => {
    const el = elenco.current; if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top > 260 || top < 0) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const cambiaFiltro = (nuovo, vai = true) => { setFiltro((f) => ({ ...f, ...nuovo })); setMostrate(PAGINA); if (vai) requestAnimationFrame(vaiAllElenco); };

  if (!voci.length) return <p className="errore">Nessuna notizia disponibile.</p>;
  const [prima, ...resto] = voci;

  return (
    <>
      <Testata voci={voci} filtro={filtro} cambiaFiltro={cambiaFiltro} telefono={telefono} />
      <main id="inizio">
        <Copertina arch={arch} voci={voci} prima={prima} resto={resto} foto={foto} apri={apri} />
        <Scala righe={arch.scala || []} />
        <PerMateria voci={voci} foto={foto} apri={apri} />
        <Nature voci={voci} foto={foto} apri={apri} />
        <Taccuino schede={arch.taccuino || []} foto={foto} />
        <Archivio rif={elenco} lista={filtrate} filtro={filtro} cambiaFiltro={cambiaFiltro}
          mostrate={mostrate} setMostrate={setMostrate} foto={foto} apri={apri} />
      </main>
      <Piede arch={arch} voci={voci} />
      <TornaSu />
      <AnimatePresence>
        {aperta && <Lettore key="lettore" v={perId.get(aperta)} foto={foto} vicini={vicini} apri={apri} chiudi={chiudi} telefono={telefono} />}
      </AnimatePresence>
    </>
  );
}

/* ---------- testata ---------- */
function Testata({ voci, filtro, cambiaFiltro, telefono }) {
  const { scrollY } = useScroll();
  const [stato, setStato] = useState({ scorsa: false, nascosta: false });
  const ultima = useRef(0);
  useMotionValueEvent(scrollY, "change", (y) => {
    const giu = y > ultima.current + 6, su = y < ultima.current - 6;
    setStato((s) => {
      const scorsa = y > 12;
      let nascosta = s.nascosta;
      if (y < 140 || su) nascosta = false; else if (giu && document.activeElement?.id !== "cerca") nascosta = true;
      return s.scorsa === scorsa && s.nascosta === nascosta ? s : { scorsa, nascosta };
    });
    if (giu || su) ultima.current = y;
  });

  const conta = useMemo(() => {
    const c = { tutto: voci.length, nature: 0 };
    voci.forEach((v) => { c[v.dominio] = (c[v.dominio] || 0) + 1; if (eNature(v)) c.nature++; });
    return c;
  }, [voci]);

  const [testoCerca, setTestoCerca] = useState(filtro.q);
  useEffect(() => { setTestoCerca(filtro.q); }, [filtro.q]);
  useEffect(() => {
    if (testoCerca.trim() === filtro.q) return;
    const t = setTimeout(() => cambiaFiltro({ q: testoCerca.trim() }, !!testoCerca.trim()), 220);
    return () => clearTimeout(t);
  }, [testoCerca]);

  const [scuro, setScuro] = useState(() => temaScuro());
  const cambiaTema = () => {
    const nuovo = temaScuro() ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nuovo);
    try { localStorage.setItem("vm-tema", nuovo); } catch (e) {}
    setScuro(nuovo === "dark"); coloreBarra();
  };
  useEffect(() => { coloreBarra(); }, []);

  return (
    <header className={"testata" + (stato.scorsa ? " scorsa" : "") + (stato.nascosta && telefono ? " nascosta" : "")}>
      <div className="contenitore testata-riga">
        <a className="marchio" href="#inizio" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="Vita e Materia, torna all'inizio">
          <Marchio /><b>Vita <i>e</i> Materia</b>
        </a>
        <label className="cerca">
          <span className="vh">Cerca tra le notizie</span>
          <Cerca width="18" height="18" />
          <input id="cerca" type="search" value={testoCerca} onChange={(e) => setTestoCerca(e.target.value)}
            placeholder="Cerca: buchi neri, api, vulcani…" autoComplete="off" enterKeyHint="search" />
          {testoCerca && <button type="button" className="svuota" onClick={() => setTestoCerca("")} aria-label="Cancella la ricerca"><Chiudi width="16" height="16" /></button>}
        </label>
        <button className="icona" type="button" onClick={cambiaTema} aria-label={scuro ? "Passa al tema chiaro" : "Passa al tema scuro"}>
          {scuro ? <Sole /> : <Luna />}
        </button>
      </div>
      <nav className="contenitore filtri" aria-label="Filtra le notizie per materia">
        <LayoutGroup id="filtri">
          <Filtro attivo={filtro.materia === "tutto"} onClick={() => cambiaFiltro({ materia: "tutto" })} n={conta.tutto}>Tutte</Filtro>
          {ORDINE.filter((k) => conta[k]).map((k) => (
            <Filtro key={k} k={k} attivo={filtro.materia === k} onClick={() => cambiaFiltro({ materia: k })} n={conta[k]}>{MATERIE[k].nome}</Filtro>
          ))}
          <span className="separa" aria-hidden="true" />
          <Filtro attivo={filtro.nature} onClick={() => cambiaFiltro({ nature: !filtro.nature })} n={conta.nature} pallino={false}>Solo <i>Nature</i></Filtro>
        </LayoutGroup>
      </nav>
    </header>
  );
}
function Filtro({ k, attivo, onClick, n, children, pallino = true }) {
  return (
    <button type="button" className="filtro" data-k={k} aria-pressed={attivo} onClick={onClick}>
      {attivo && <motion.span layoutId="filtro-attivo" className="filtro-sfondo" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
      {k && pallino && <span className="pallino" aria-hidden="true" />}
      <span className="filtro-nome">{children}</span>
      <span className="n">{n}</span>
    </button>
  );
}
function temaScuro() {
  const t = document.documentElement.getAttribute("data-theme");
  return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
}
function coloreBarra() {
  const c = getComputedStyle(document.documentElement).getPropertyValue("--carta").trim();
  if (!c) return;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.removeAttribute("media"); m.setAttribute("content", c); });
}
function Marchio() {
  return (
    <svg className="marchio-segno" viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="12.5" cy="17" r="9.5" fill="none" stroke="var(--t-bio)" strokeWidth="2.4" />
      <circle cx="21.5" cy="17" r="9.5" fill="none" stroke="var(--t-ast)" strokeWidth="2.4" />
    </svg>
  );
}

/* ---------- copertina: testata del giornale + notizia d'apertura ---------- */
const CASCATA = { nascosto: {}, visibile: { transition: { staggerChildren: 0.1, delayChildren: 0.12 } } };
const sfoca = (y, fermo) => fermo
  ? { nascosto: { opacity: 0 }, visibile: { opacity: 1, transition: { duration: 0.3 } } }
  : { nascosto: { opacity: 0, y, filter: "blur(8px)" },
      visibile: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: MORBIDO } } };

function Copertina({ arch, voci, prima, resto, foto, apri }) {
  const k = materia(prima), t = titoloDi(prima);
  const breve = resto.slice(0, 4);
  const materie = new Set(voci.map((v) => v.dominio)).size;
  const fermo = useReducedMotion();
  return (
    <section className="contenitore copertina" aria-label="In primo piano">
      <motion.div className="frontespizio" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: MORBIDO }}>
        <p className="riga-data"><span>{dataTestata()}</span><span>Aggiornato il {dataLunga(arch.aggiornato, false)}</span><span>{voci.length} notizie · {materie} materie</span></p>
        <h1 className="titolone">Vita <i>e</i> Materia</h1>
        <p className="motto">La scienza di ogni giorno, spiegata semplice. Poi i numeri, i metodi e lo studio originale.</p>
      </motion.div>

      <div className="apertura">
        {/* Impaginazione ispirata a "Editorial Image Hero" di 21st.dev: foto larga che sfuma,
            occhiello a sinistra, titolo e testo a destra, comparsa a cascata. */}
        <motion.a className="apertura-storia" href={"#" + prima.id} data-k={k}
          onClick={(e) => { e.preventDefault(); apri(prima.id); }}
          variants={CASCATA} initial="nascosto" animate="visibile">
          <motion.div variants={sfoca(-16, fermo)}>
            <Foto id={prima.id} k={k} foto={foto} alt={testo(t)} subito className="apertura-foto" />
          </motion.div>
          <div className="apertura-testo">
            <motion.div className="apertura-lato" variants={sfoca(12, fermo)}>
              <p className="occhiello">In apertura</p>
              <Meta v={prima} anno={false} />
              <p className="tempo-lettura">{minutiDi(prima)} min di lettura</p>
            </motion.div>
            <motion.div className="apertura-corpo" variants={sfoca(12, fermo)}>
              <Ricco as="h2" html={t} />
              <Ricco as="p" className="apertura-semplice" html={prima.semplice} />
              <span className="leggi">Leggi la notizia <Freccia width="18" height="18" /></span>
            </motion.div>
          </div>
        </motion.a>

        <motion.aside className="in-breve" aria-label="Altre notizie di oggi"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.35 }}>
          <h2 className="occhiello">Anche oggi</h2>
          <ol>
            {breve.map((v, i) => {
              const kv = materia(v);
              return (
                <li key={v.id}>
                  <a href={"#" + v.id} data-k={kv} onClick={(e) => { e.preventDefault(); apri(v.id); }}>
                    <span className="numero" aria-hidden="true">{String(i + 2).padStart(2, "0")}</span>
                    <span className="breve-testo">
                      <Meta v={v} />
                      <Ricco as="h3" html={titoloDi(v)} />
                    </span>
                    <Foto id={v.id} k={kv} foto={foto} alt="" className="breve-foto" />
                  </a>
                </li>
              );
            })}
          </ol>
        </motion.aside>
      </div>
    </section>
  );
}

/* ---------- ordini di grandezza ---------- */
function Scala({ righe }) {
  if (!righe.length) return null;
  const gruppo = (nascosto) => (
    <div className="scala-gruppo" aria-hidden={nascosto || undefined}>
      {righe.map((r, i) => <span className="scala-voce" key={i}><Ricco html={r.k} /> <Ricco as="b" html={r.v} /></span>)}
    </div>
  );
  return (
    <div className="scala" aria-label="Ordini di grandezza">
      <div className="scala-traccia">{gruppo(false)}{gruppo(true)}</div>
    </div>
  );
}

/* ---------- una notizia per materia ---------- */
function PerMateria({ voci, foto, apri }) {
  const scelte = useMemo(() => unaPerMateria(voci), [voci]);
  return (
    <section className="sezione" aria-labelledby="materie-titolo">
      <div className="contenitore">
        <Intestazione id="materie-titolo" titolo="Una notizia per materia"
          testo="Una per ciascuna, ogni giorno. Se in una materia non c'è niente di nuovo, ne riprendiamo una dall'archivio." />
      </div>
      <div className="contenitore binario-esterno">
        <div className="materie binario">
          {scelte.map(({ k, v, nuova }, i) => (
            <motion.div key={k} {...comparsa} transition={{ ...comparsa.transition, delay: i * 0.06 }}>
              <Carta v={v} foto={foto} apri={apri} variante="carta-materia"
                meta={<p className="meta"><span className="materia" data-k={k}>{MATERIE[k].nome}</span>
                  {nuova ? <span className="bollo nuovo">Nuova</span> : <span className="bollo">Archivio · {dataLunga(v.data)}</span>}</p>} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- il meglio da Nature ---------- */
function Nature({ voci, foto, apri }) {
  const nat = useMemo(() => voci.filter(eNature).slice(0, 10), [voci]);
  const binario = useRef(null);
  if (nat.length < 3) return null;
  const scorri = (d) => { const b = binario.current; b && b.scrollBy({ left: d * b.clientWidth * 0.8, behavior: "smooth" }); };
  return (
    <section className="sezione" aria-labelledby="nature-titolo">
      <div className="contenitore">
        <Intestazione id="nature-titolo" titolo={<>Il meglio da <i>Nature</i></>} testo="Le scoperte più recenti uscite sulle riviste del gruppo Nature.">
          <div className="frecce">
            <button className="icona" type="button" onClick={() => scorri(-1)} aria-label="Scorri indietro"><Sinistra /></button>
            <button className="icona" type="button" onClick={() => scorri(1)} aria-label="Scorri avanti"><Destra /></button>
          </div>
        </Intestazione>
      </div>
      <div className="contenitore binario-esterno">
        <div className="binario nature" ref={binario}>
          {nat.map((v) => <Carta key={v.id} v={v} foto={foto} apri={apri} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------- il taccuino ---------- */
function Taccuino({ schede, foto }) {
  const GIORNO = 86400000;
  const [i, setI] = useState(() => schede.length ? ((Math.floor(Date.now() / GIORNO) % schede.length) + schede.length) % schede.length : 0);
  const [dir, setDir] = useState(1);
  const [aperto, setAperto] = useState(false);
  if (!schede.length) return null;
  const t = schede[i], k = MATERIE[t.dominio] ? t.dominio : "bio", id = "tacc-" + i;
  const vai = (d) => { setDir(d); setAperto(false); setI((x) => (x + d + schede.length) % schede.length); };
  return (
    <section className="sezione" aria-labelledby="tacc-titolo">
      <motion.div className="contenitore" {...comparsa}>
        <div className="taccuino" data-k={k}>
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div key={i} className="tacc-dentro" custom={dir}
              initial={{ opacity: 0, x: dir * 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -28 }}
              transition={{ duration: 0.35, ease: MORBIDO }}>
              <Foto id={id} k={k} foto={foto} alt={testo(t.titolo)} className="tacc-foto" />
              <div className="tacc-corpo">
                <p className="occhiello tacc-occhio"><span>Il taccuino</span><span className="materia" data-k={k}>{MATERIE[k].nome}</span></p>
                <Ricco as="h2" id="tacc-titolo" html={t.titolo} />
                <Ricco as="p" className="tacc-semplice" html={t.semplice} />
                <AnimatePresence initial={false}>
                  {aperto && (
                    <motion.div className="tacc-tecnico" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: MORBIDO }}>
                      <div>
                        {t.titolo_tecnico && <p><Ricco as="b" html={t.titolo_tecnico} /></p>}
                        <Ricco as="div" html={t.html} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <Credito id={id} foto={foto} />
                <div className="tacc-azioni">
                  <button className="bottone" type="button" aria-expanded={aperto} onClick={() => setAperto((a) => !a)}>
                    Dettagli tecnici <Giu width="16" height="16" className={aperto ? "girato" : ""} />
                  </button>
                  <span className="posizione">{i + 1} / {schede.length}</span>
                  <button className="icona" type="button" onClick={() => vai(-1)} aria-label="Scheda precedente"><Sinistra /></button>
                  <button className="icona" type="button" onClick={() => vai(1)} aria-label="Scheda successiva"><Destra /></button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}

/* ---------- tutte le notizie ---------- */
function Archivio({ rif, lista, filtro, cambiaFiltro, mostrate, setMostrate, foto, apri }) {
  const senza = filtro.materia === "tutto" && !filtro.nature && !filtro.q;
  const titolo = senza ? "Tutte le notizie" : filtro.q ? "Risultati per «" + filtro.q + "»"
    : (filtro.materia === "tutto" ? "Notizie" : MATERIE[filtro.materia].nome) + (filtro.nature ? " da Nature" : "");
  const visibili = lista.slice(0, mostrate);
  return (
    <section className="sezione" id="elenco" ref={rif} aria-labelledby="lista-titolo">
      <div className="contenitore">
        <Intestazione id="lista-titolo" titolo={titolo}>
          <p className="conteggio" aria-live="polite">{lista.length === 1 ? "1 notizia" : lista.length + " notizie"}</p>
        </Intestazione>
        {!lista.length ? (
          <div className="vuoto">
            <p>{filtro.q ? "Nessuna notizia contiene «" + filtro.q + "»." : "Nessuna notizia con questi filtri."} Prova un'altra parola o torna a tutte le notizie.</p>
            <button className="bottone pieno" type="button" onClick={() => cambiaFiltro({ materia: "tutto", nature: false, q: "" }, false)}>Mostra tutte le notizie</button>
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div className="griglia" key={filtro.materia + "|" + filtro.nature + "|" + filtro.q}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              {visibili.map((v, i) => <Carta key={v.id} v={v} foto={foto} apri={apri} indice={i % PAGINA} />)}
            </motion.div>
          </AnimatePresence>
        )}
        {lista.length > mostrate && (
          <div className="altre">
            <button className="bottone pieno" type="button" onClick={() => setMostrate((m) => m + PAGINA)}>
              Mostra altre {Math.min(PAGINA, lista.length - mostrate)} notizie
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function Intestazione({ id, titolo, testo: sotto, children }) {
  return (
    <motion.div className="intestazione" {...comparsa}>
      <div>
        <h2 id={id}>{titolo}</h2>
        {sotto && <p>{sotto}</p>}
      </div>
      {children}
    </motion.div>
  );
}

/* ---------- piede ---------- */
function Piede({ arch, voci }) {
  const recente = voci.reduce((m, x) => (x.data > m ? x.data : m), "");
  const primo = voci.reduce((m, x) => (!m || x.data < m ? x.data : m), "");
  return (
    <footer className="piede">
      <div className="contenitore piede-dentro">
        <div>
          <p className="piede-nome">Vita <i>e</i> Materia</p>
          <p>Ogni notizia è spiegata prima in parole semplici; numeri, metodi e il link allo studio originale sono nei dettagli tecnici. Le foto vengono da Wikimedia Commons: quando non mostrano esattamente l'oggetto dello studio sono indicate come immagini illustrative.</p>
        </div>
        <p className="piede-date">Aggiornato il {dataLunga(arch.aggiornato, true)}<br />Notizia più recente: {dataLunga(recente, true)}<br />Archivio dal {dataLunga(primo, true)}</p>
      </div>
    </footer>
  );
}

function TornaSu() {
  const { scrollY } = useScroll();
  const [vedi, setVedi] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setVedi(y > 1200));
  return (
    <AnimatePresence>
      {vedi && (
        <motion.button className="icona torna-su" type="button" aria-label="Torna all'inizio"
          initial={{ opacity: 0, y: 12, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.9 }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><Su /></motion.button>
      )}
    </AnimatePresence>
  );
}
