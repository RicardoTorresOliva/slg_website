import fs from "node:fs";
import path from "node:path";

import { loadCollection } from "@/lib/content/loader";
import { secciones } from "@/lib/content/secciones";
import { PAGINAS_DEL_MOTOR } from "@/lib/sitio/motor";

import { Markdown, MarkdownEnLinea } from "./Markdown";
import { Reveal } from "./Reveal";

/**
 * La landing de Tu Directorio de Agentes, diciembre de 2026
 * (`/directorio-de-agentes`, `/en/agent-board`). Una página de venta con UNA
 * acción: reservar.
 *
 * **EL TEXTO NO VIVE AQUÍ** (RF-16): cada bloque es la sección N del registro
 * `directorio-de-agentes` / `agent-board` de `content/pages`, pedida por POSICIÓN,
 * igual que la portada (`Propuesta.tsx`). Cambiar el enlace de pago es editar
 * el `.md`: el botón usa el primer enlace Markdown de su sección.
 *
 *   0. Hero · 1. Lo que cambia · 2. Los cinco consejeros · 3. Fechas
 *   4. El día · 5. Los 15 días de soporte · 6. Para quién es · 7. Para quién no es
 *   8. La inversión · 9. Preguntas · 10. Quién lo dirige · 11. Cierre
 *
 * Componente de servidor: no añade JavaScript de cliente. Las preguntas usan
 * `<details>`, que abre y cierra sin script.
 */
export function ProgramaDirectorio({ lang }: { lang: "es" | "en" }) {
  const M = PAGINAS_DEL_MOTOR;
  const registro = loadCollection("page", lang).find((p) => p.slug === M.directorio.registro[lang]);
  const [hero, cambia, llevas, ediciones, diaA, diaB, paraQuien, paraQuienNo, inversion, faq, quien, cierre] =
    secciones(registro?.body ?? "");

  const [antetitulo, titular, apoyo, ctaHero, notaCta] = parrafos(hero?.cuerpo ?? "");

  return (
    <div style={contenedor}>
      {/* 0 · Hero */}
      <section aria-labelledby="directorio" style={heroEstilo}>
        <p style={eyebrow}>{antetitulo}</p>
        <h1 id="directorio" className="slg-display" style={display}>
          {titular}
        </h1>
        <p style={lead}>{apoyo}</p>
        <Accion linea={ctaHero} nota={notaCta} />
      </section>

      {/* Video de Ricardo (80 s). Archivo propio, sin terceros; `#video` es el
          ancla que enlazan los correos. Sin texto propio: el nombre accesible es
          el titular del hero (RF-16). */}
      {HAY_VIDEO ? (
        <section id="video" aria-label={titular} style={videoSeccion}>
          <video
            controls
            playsInline
            preload="metadata"
            poster="/video/directorio-80s.jpg"
            style={videoEstilo}
          >
            <source src="/video/directorio-80s.mp4" type="video/mp4" />
          </video>
        </section>
      ) : null}

      {/* 1 · Lo que cambia: antes y después */}
      {cambia ? (
        <Reveal>
          <section aria-labelledby="cambia" style={{ ...seccion, ...banda }}>
            <h2 id="cambia" style={h2}>
              {cambia.titulo}
            </h2>
            <AntesYDespues cuerpo={cambia.cuerpo} />
          </section>
        </Reveal>
      ) : null}

      {/* 2 · Los cinco consejeros */}
      {llevas ? (
        <Reveal>
          <section aria-labelledby="llevas" style={seccion}>
            <h2 id="llevas" style={h2}>
              {llevas.titulo}
            </h2>
            <p style={apoyoDeSeccion}>{introduccion(llevas.cuerpo)}</p>
            <Rejilla elementos={subsecciones(llevas.cuerpo)} />
          </section>
        </Reveal>
      ) : null}

      {/* 3 · Fechas */}
      {ediciones ? (
        <Reveal>
          <section aria-labelledby="ediciones" style={{ ...seccion, ...banda }}>
            <h2 id="ediciones" style={h2}>
              {ediciones.titulo}
            </h2>
            <div style={{ maxWidth: "var(--slg-medida-lead)" }}>
              <Markdown texto={ediciones.cuerpo} />
            </div>
          </section>
        </Reveal>
      ) : null}

      {/* 4 y 5 · El día y los 15 días de soporte */}
      {[diaA, diaB].map((dia, n) =>
        dia ? (
          <Reveal key={dia.titulo}>
            <section aria-labelledby={`dia-${n}`} style={{ ...seccion, ...filete }}>
              <h2 id={`dia-${n}`} style={h2}>
                {dia.titulo}
              </h2>
              <p style={apoyoDeSeccion}>{introduccion(dia.cuerpo)}</p>
              <Bloques bloques={subsecciones(dia.cuerpo)} />
            </section>
          </Reveal>
        ) : null,
      )}

      {/* 6 y 7 · Para quién es y para quién no */}
      {paraQuien ? (
        <Reveal>
          <section aria-labelledby="para-quien" style={{ ...seccion, ...filete }}>
            <h2 id="para-quien" style={h2}>
              {paraQuien.titulo}
            </h2>
            <Rejilla elementos={subsecciones(paraQuien.cuerpo)} />
            {paraQuienNo ? (
              <div style={{ marginTop: "var(--slg-space-8)" }}>
                <h2 style={{ ...h2, fontSize: "var(--slg-type-h3)" }}>{paraQuienNo.titulo}</h2>
                <ul style={listaNo}>
                  {elementosDeLista(paraQuienNo.cuerpo).map((e) => (
                    <li key={e} style={itemNo}>
                      <MarkdownEnLinea texto={e} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        </Reveal>
      ) : null}

      {/* 8 · La inversión: la cifra hace de imagen */}
      {inversion ? (
        <Reveal>
          <section aria-labelledby="inversion" style={seccion}>
            <Inversion seccion={inversion} />
          </section>
        </Reveal>
      ) : null}

      {/* 9 · Preguntas frecuentes */}
      {faq ? (
        <Reveal>
          <section aria-labelledby="faq" style={{ ...seccion, ...filete }}>
            <h2 id="faq" style={h2}>
              {faq.titulo}
            </h2>
            <div style={{ maxWidth: "var(--slg-medida-lead)" }}>
              {subsecciones(faq.cuerpo).map((p) => (
                <details key={p.titulo} style={pregunta}>
                  <summary style={preguntaTitulo}>{p.titulo}</summary>
                  <p style={respuesta}>
                    <MarkdownEnLinea texto={parrafos(p.cuerpo).join(" ")} />
                  </p>
                </details>
              ))}
            </div>
          </section>
        </Reveal>
      ) : null}

      {/* 10 · Quién lo dirige */}
      {quien ? (
        <Reveal>
          <section aria-labelledby="quien" style={{ ...seccion, ...banda }}>
            <h2 id="quien" style={h2}>
              {quien.titulo}
            </h2>
            <div style={{ maxWidth: "var(--slg-medida)" }}>
              <Markdown texto={quien.cuerpo} />
            </div>
          </section>
        </Reveal>
      ) : null}

      {/* 11 · Cierre: la misma acción */}
      {cierre ? (
        <Reveal>
          <section aria-labelledby="cierre" style={{ ...seccion, ...filete }}>
            <h2 id="cierre" style={h2}>
              {cierre.titulo}
            </h2>
            {(() => {
              const [texto, ...resto] = parrafos(cierre.cuerpo);
              return (
                <>
                  <p style={apoyoDeSeccion}>
                    <MarkdownEnLinea texto={texto ?? ""} />
                  </p>
                  <Accion linea={resto.find((l) => enlaceDe(l))} />
                </>
              );
            })()}
          </section>
        </Reveal>
      ) : null}
    </div>
  );
}

/* ── Piezas ─────────────────────────────────────────────────────────────── */

/** El botón de reserva: el primer enlace Markdown de la línea. */
function Accion({ linea, nota }: { linea?: string; nota?: string }) {
  const enlace = linea ? enlaceDe(linea) : null;
  if (!enlace) return null;
  const externo = /^https?:\/\//.test(enlace.href);
  return (
    <div style={{ marginTop: "var(--slg-space-6)" }}>
      <a
        href={enlace.href}
        className="slg-pressable"
        style={boton}
        {...(externo ? { rel: "noopener" } : {})}
      >
        {enlace.texto}
      </a>
      {nota ? <p style={notaEstilo}>{nota}</p> : null}
    </div>
  );
}

function AntesYDespues({ cuerpo }: { cuerpo: string }) {
  const [antes, despues] = introduccion(cuerpo)
    .split("|")
    .map((x) => x.trim());
  const filas = subsecciones(cuerpo);
  return (
    <table data-slg-tabla="apilada" style={tabla}>
      <thead>
        <tr>
          <th scope="col" style={{ ...celdaCabecera, color: "var(--slg-ink-2)" }}>
            {antes}
          </th>
          <th scope="col" style={celdaCabecera}>
            {despues}
          </th>
        </tr>
      </thead>
      <tbody>
        {filas.map((f) => (
          <tr key={f.titulo}>
            <td data-label={antes} style={{ ...celda, color: "var(--slg-ink-2)" }}>
              {f.titulo}
            </td>
            <td data-label={despues} style={{ ...celda, ...celdaDespues }}>
              {parrafos(f.cuerpo).join(" ")}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Rejilla({ elementos }: { elementos: { titulo: string; cuerpo: string }[] }) {
  return (
    <ul style={rejillaTres}>
      {elementos.map((e) => (
        <li key={e.titulo} style={itemTipografico}>
          <h3 style={h3}>{e.titulo}</h3>
          <p style={escena}>
            <MarkdownEnLinea texto={parrafos(e.cuerpo).join(" ")} />
          </p>
        </li>
      ))}
    </ul>
  );
}

/** Los cuatro bloques de un día: numerados, con lo que hace y con qué sales. */
function Bloques({ bloques }: { bloques: { titulo: string; cuerpo: string }[] }) {
  return (
    <ol style={rejillaBloques}>
      {bloques.map((b, i) => {
        const [hace, ...sales] = parrafos(b.cuerpo);
        return (
          <li key={b.titulo} style={{ display: "flex", flexDirection: "column" }}>
            <span aria-hidden="true" style={numeral}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 style={h3}>{b.titulo}</h3>
            <p style={escena}>{hace}</p>
            {sales.map((s) => (
              <p key={s} style={sale}>
                <MarkdownEnLinea texto={s} />
              </p>
            ))}
          </li>
        );
      })}
    </ol>
  );
}

function Inversion({ seccion }: { seccion: { titulo: string; cuerpo: string } }) {
  const [cifra, ...resto] = parrafos(seccion.cuerpo);
  const [numero, unidad] = (cifra ?? "").split("|").map((x) => x.trim());
  const cta = resto.find((l) => enlaceDe(l) && !l.startsWith("**"));
  const texto = resto.filter((l) => l !== cta);
  return (
    <div style={puerta}>
      <p style={{ margin: 0 }}>
        <span style={numeral}>{numero}</span>
        <span style={puertaUnidad}>{unidad}</span>
      </p>
      <div style={{ maxWidth: "var(--slg-medida)" }}>
        <h2 id="inversion" style={h2}>
          {seccion.titulo}
        </h2>
        {texto.map((t) => (
          <p key={t} style={{ margin: "0 0 var(--slg-space-4)", color: "var(--slg-ink-2)", lineHeight: 1.6 }}>
            <MarkdownEnLinea texto={t} />
          </p>
        ))}
        <Accion linea={cta} />
      </div>
    </div>
  );
}

/* ── Lectura del registro ──────────────────────────────────────────────── */

const parrafos = (texto: string) =>
  texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

function introduccion(cuerpo: string): string {
  const antes = cuerpo.split(/^###\s/m)[0] ?? "";
  return parrafos(antes)
    .filter((l) => !l.startsWith("- ") && !l.startsWith(">"))
    .join(" ");
}

function subsecciones(cuerpo: string): { titulo: string; cuerpo: string }[] {
  const out: { titulo: string; cuerpo: string }[] = [];
  let actual: { titulo: string; cuerpo: string } | null = null;
  for (const linea of cuerpo.split("\n")) {
    const m = /^###\s+(.+?)\s*$/.exec(linea);
    if (m) {
      if (actual) out.push(actual);
      actual = { titulo: m[1], cuerpo: "" };
      continue;
    }
    if (actual) actual.cuerpo += `${linea}\n`;
  }
  if (actual) out.push(actual);
  return out;
}

function enlaceDe(linea: string): { texto: string; href: string } | null {
  const m = /\[([^\]]+)\]\(([^)]+)\)/.exec(linea);
  return m ? { texto: m[1], href: m[2] } : null;
}

const elementosDeLista = (cuerpo: string) =>
  parrafos(cuerpo)
    .filter((l) => l.startsWith("- "))
    .map((l) => l.slice(2).trim());

/* ── Estilos (los mismos tokens que la portada) ────────────────────────── */

const contenedor: React.CSSProperties = {
  maxWidth: "var(--slg-contenedor)",
  margin: "0 auto",
  padding: "0 var(--slg-gutter)",
};

const heroEstilo: React.CSSProperties = { padding: "var(--slg-hero-pad) 0 var(--slg-space-7)" };

/** El build baja el video (scripts/sitio/bajar-video.mjs); si no llegó, no hay sección. */
const HAY_VIDEO = fs.existsSync(path.join(process.cwd(), "public", "video", "directorio-80s.mp4"));

const videoSeccion: React.CSSProperties = {
  padding: "0 0 var(--slg-space-7)",
  scrollMarginTop: "var(--slg-space-7)",
};

const videoEstilo: React.CSSProperties = {
  display: "block",
  width: "100%",
  maxWidth: "min(26rem, 100%)",
  aspectRatio: "9 / 16",
  borderRadius: "var(--slg-radius-lg)",
  background: "var(--slg-blue-deep)",
};

const eyebrow: React.CSSProperties = {
  margin: "0 0 var(--slg-space-4)",
  fontSize: "var(--slg-type-body)",
  fontWeight: 600,
  lineHeight: 1.3,
  letterSpacing: "var(--slg-track-small)",
  color: "var(--slg-blue-primary)",
};

const display: React.CSSProperties = { margin: 0, fontWeight: 700, color: "var(--slg-blue-deep)" };

const lead: React.CSSProperties = {
  margin: "var(--slg-space-5) 0 0",
  fontSize: "var(--slg-type-lead)",
  lineHeight: 1.5,
  color: "var(--slg-ink-2)",
  maxWidth: "var(--slg-medida-lead)",
};

const seccion: React.CSSProperties = { padding: "calc(var(--slg-seccion) * 0.6) 0" };

const banda: React.CSSProperties = {
  background: "var(--slg-surface-sunken)",
  borderRadius: "var(--slg-radius-lg)",
  padding: "var(--slg-space-8) clamp(1.25rem, 4vw, 3.5rem)",
};

const filete: React.CSSProperties = { borderTop: "1px solid var(--slg-hairline)" };

const h2: React.CSSProperties = {
  margin: "0 0 var(--slg-space-3)",
  fontSize: "var(--slg-type-h2)",
  lineHeight: "var(--slg-leading-h2)",
  letterSpacing: "var(--slg-track-h2)",
  color: "var(--slg-blue-deep)",
  fontWeight: 700,
  maxWidth: "28ch",
};

const h3: React.CSSProperties = {
  margin: "0 0 var(--slg-space-2)",
  fontSize: "var(--slg-type-h3)",
  lineHeight: "var(--slg-leading-h3)",
  color: "var(--slg-indigo)",
  fontWeight: 600,
};

const apoyoDeSeccion: React.CSSProperties = {
  margin: "0 0 var(--slg-space-6)",
  fontSize: "var(--slg-type-body)",
  color: "var(--slg-ink-2)",
  maxWidth: "var(--slg-medida-lead)",
};

const lista: React.CSSProperties = { listStyle: "none", margin: 0, padding: 0, display: "grid" };

const rejillaTres: React.CSSProperties = {
  ...lista,
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))",
  gap: "var(--slg-space-6)",
};

const rejillaBloques: React.CSSProperties = {
  ...lista,
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 13rem), 1fr))",
  gap: "var(--slg-space-6)",
  borderTop: "1px solid var(--slg-line)",
  paddingTop: "var(--slg-space-5)",
};

const itemTipografico: React.CSSProperties = {
  borderTop: "1px solid var(--slg-line)",
  paddingTop: "var(--slg-space-4)",
};

const escena: React.CSSProperties = {
  margin: "0 0 var(--slg-space-3)",
  fontSize: "0.9375rem",
  lineHeight: 1.6,
  color: "var(--slg-ink-2)",
};

const sale: React.CSSProperties = {
  margin: "auto 0 0",
  paddingTop: "var(--slg-space-3)",
  borderTop: "1px solid var(--slg-hairline)",
  fontSize: "0.9375rem",
  lineHeight: 1.5,
  fontWeight: 600,
  color: "var(--slg-blue-deep)",
};

const listaNo: React.CSSProperties = { margin: "var(--slg-space-4) 0 0", paddingLeft: "1.25rem" };

const itemNo: React.CSSProperties = {
  margin: "0 0 var(--slg-space-3)",
  color: "var(--slg-ink-2)",
  lineHeight: 1.6,
};

const tabla: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: "var(--slg-space-5)",
  fontSize: "var(--slg-type-body)",
};

const celdaCabecera: React.CSSProperties = {
  textAlign: "left",
  fontSize: "var(--slg-type-eyebrow)",
  fontWeight: 600,
  letterSpacing: "var(--slg-track-eyebrow)",
  textTransform: "uppercase",
  color: "var(--slg-blue-deep)",
  padding: "0 var(--slg-space-5) var(--slg-space-3) 0",
  borderBottom: "1px solid var(--slg-line)",
  width: "50%",
};

const celda: React.CSSProperties = {
  padding: "var(--slg-space-4) var(--slg-space-5) var(--slg-space-4) 0",
  borderBottom: "1px solid var(--slg-hairline)",
  verticalAlign: "top",
  lineHeight: 1.5,
};

const celdaDespues: React.CSSProperties = {
  color: "var(--slg-ink)",
  paddingLeft: "var(--slg-space-4)",
  borderLeft: "2px solid var(--slg-blue-primary)",
};

const numeral: React.CSSProperties = {
  display: "block",
  fontSize: "var(--slg-type-numeral)",
  lineHeight: 1,
  letterSpacing: "var(--slg-track-numeral)",
  fontWeight: 700,
  fontVariantNumeric: "lining-nums tabular-nums",
  color: "var(--slg-blue-deep)",
  marginBottom: "var(--slg-space-4)",
};

const puerta: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 14rem), max-content))",
  gap: "var(--slg-space-6) var(--slg-space-8)",
  alignItems: "start",
  background: "var(--slg-surface-sunken)",
  borderRadius: "var(--slg-radius-lg)",
  padding: "clamp(1.75rem, 4vw, 3rem)",
};

const puertaUnidad: React.CSSProperties = {
  display: "block",
  fontSize: "var(--slg-type-small)",
  letterSpacing: "var(--slg-track-eyebrow)",
  textTransform: "uppercase",
  fontWeight: 600,
  color: "var(--slg-ink-2)",
};

const pregunta: React.CSSProperties = {
  borderTop: "1px solid var(--slg-hairline)",
  padding: "var(--slg-space-4) 0",
};

const preguntaTitulo: React.CSSProperties = {
  cursor: "pointer",
  fontWeight: 600,
  color: "var(--slg-blue-deep)",
  lineHeight: 1.4,
};

const respuesta: React.CSSProperties = {
  margin: "var(--slg-space-3) 0 0",
  color: "var(--slg-ink-2)",
  lineHeight: 1.6,
};

/** El botón de reserva: azul primario, blanco encima. El rojo queda para las descargas (D2b). */
const boton: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "3rem",
  padding: "0 var(--slg-space-6)",
  borderRadius: "var(--slg-radius-md)",
  background: "var(--slg-blue-deep)",
  color: "var(--slg-paper)",
  fontWeight: 600,
  fontSize: "var(--slg-type-body)",
  textDecoration: "none",
};

const notaEstilo: React.CSSProperties = {
  margin: "var(--slg-space-3) 0 0",
  fontSize: "var(--slg-type-small)",
  color: "var(--slg-ink-2)",
};
