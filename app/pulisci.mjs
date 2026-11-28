// Prima della build toglie i vecchi file compilati dalla radice del sito.
// Non tocca dati/, foto/, icone/ ne nient'altro.
import { rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
const radice = fileURLToPath(new URL("../", import.meta.url));
rmSync(radice + "assets", { recursive: true, force: true });
