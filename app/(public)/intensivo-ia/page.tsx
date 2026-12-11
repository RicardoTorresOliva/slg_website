import { ArmazonPublico } from "@/components/ArmazonPublico";
import { ProgramaIntensivo } from "@/components/ProgramaIntensivo";
import { metadatosDePagina } from "@/lib/content/seo";

/** Intensivo Phoenix de diciembre de 2026: la landing de venta. */
export const metadata = metadatosDePagina("intensivo-ia", "es", "/intensivo-ia");

export default function IntensivoIa() {
  return (
    <ArmazonPublico ruta="/intensivo-ia">
      <ProgramaIntensivo lang="es" />
    </ArmazonPublico>
  );
}
