import { ArmazonPublico } from "@/components/ArmazonPublico";
import { ProgramaDirectorio } from "@/components/ProgramaDirectorio";
import { metadatosDePagina } from "@/lib/content/seo";

/** Your Agent Board (December 2026): the sales landing (English pair). */
export const metadata = metadatosDePagina("agent-board", "en", "/en/agent-board");

export default function AgentBoard() {
  return (
    <ArmazonPublico ruta="/en/agent-board">
      <ProgramaDirectorio lang="en" />
    </ArmazonPublico>
  );
}
