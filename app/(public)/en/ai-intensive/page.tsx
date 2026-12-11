import { ArmazonPublico } from "@/components/ArmazonPublico";
import { ProgramaIntensivo } from "@/components/ProgramaIntensivo";
import { metadatosDePagina } from "@/lib/content/seo";

/** Phoenix Intensive, December 2026: the sales landing (English pair). */
export const metadata = metadatosDePagina("ai-intensive", "en", "/en/ai-intensive");

export default function AiIntensive() {
  return (
    <ArmazonPublico ruta="/en/ai-intensive">
      <ProgramaIntensivo lang="en" />
    </ArmazonPublico>
  );
}
