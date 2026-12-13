import { ArmazonPublico } from "@/components/ArmazonPublico";
import { ProgramaDirectorio } from "@/components/ProgramaDirectorio";
import { metadatosDePagina } from "@/lib/content/seo";

/** Tu Directorio de Agentes (diciembre de 2026): la landing de venta. */
export const metadata = metadatosDePagina("directorio-de-agentes", "es", "/directorio-de-agentes");

export default function DirectorioDeAgentes() {
  return (
    <ArmazonPublico ruta="/directorio-de-agentes">
      <ProgramaDirectorio lang="es" />
    </ArmazonPublico>
  );
}
