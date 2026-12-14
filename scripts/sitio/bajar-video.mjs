/**
 * bajar-video.mjs — trae a `public/video/` el video de 80 s de la landing de
 * Tu Directorio de Agentes y su póster, antes de `next build` (npm `prebuild`).
 *
 * POR QUÉ EN EL BUILD. El archivo (15,5 MB) vive en la biblioteca de medios de
 * Ricardo; no se versiona en git. El build lo baja una vez y lo sirve desde
 * nuestro propio dominio: el navegador del visitante nunca pide nada a un
 * tercero (RF-127, cero terceros).
 *
 * SEGURO POR DISEÑO. Cada archivo se acepta solo si su sha256 coincide con el
 * esperado. Si la descarga falla o la huella no coincide, NO rompe el build:
 * avisa y sigue; la landing simplemente no muestra el video
 * (ProgramaDirectorio comprueba que el archivo exista).
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const RAIZ = path.resolve(import.meta.dirname, "../..");
const DESTINO = path.join(RAIZ, "public", "video");
const BASE = "https://d2ol7oe51mr4n9.cloudfront.net/user_3J4LRlt58X1nFXk2N38teb4mdY7";

const ARCHIVOS = [
  {
    nombre: "directorio-80s.mp4",
    url: `${BASE}/6bb31a3a-9bf3-41f7-83bd-885d6398cb2e.mp4`,
    sha256: "598fafe01de2ffe685b51c4d9bb870941421c5059494c3834d8071c6e9bc7ff5",
  },
  {
    nombre: "directorio-80s.jpg",
    url: `${BASE}/1330a361-e4db-4e18-a5b0-011eba15dae1.jpg`,
    sha256: "eb3e6533801b0ba34d0d601bbc26157bbbfb462ca0d2a09a41885733251f25c5",
  },
];

const huella = (buf) => createHash("sha256").update(buf).digest("hex");

fs.mkdirSync(DESTINO, { recursive: true });
for (const a of ARCHIVOS) {
  const ruta = path.join(DESTINO, a.nombre);
  if (fs.existsSync(ruta) && huella(fs.readFileSync(ruta)) === a.sha256) {
    console.log(`bajar-video: ${a.nombre} ya está y su huella coincide`);
    continue;
  }
  try {
    const r = await fetch(a.url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    const h = huella(buf);
    if (h !== a.sha256) throw new Error(`huella distinta (${h})`);
    fs.writeFileSync(ruta, buf);
    console.log(`bajar-video: ${a.nombre} OK (${buf.length} bytes, sha256 verificado)`);
  } catch (e) {
    if (fs.existsSync(ruta)) fs.rmSync(ruta);
    console.warn(`bajar-video: AVISO, no se pudo traer ${a.nombre}: ${e.message}. La landing sale sin video.`);
  }
}
