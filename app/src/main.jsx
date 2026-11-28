import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import App from "./App.jsx";
import "./stile.css";

const radice = createRoot(document.getElementById("app"));

// I dati restano file a parte, aggiornati ogni giorno dalla routine.
Promise.all(["dati/archivio.json", "dati/foto.json"].map((u) =>
  fetch(u, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); })
)).then(([arch, foto]) => {
  radice.render(
    <MotionConfig reducedMotion="user">
      <App arch={arch} foto={foto} />
    </MotionConfig>
  );
}).catch((e) => {
  console.error(e);
  radice.render(<p className="errore">Non riesco a caricare le notizie. Ricarica la pagina tra qualche secondo.</p>);
});
