import type { Metadata } from "next";
import { Suspense } from "react";
import { Aviso } from "@/components/Aviso";
import { DetalheLeitura } from "@/components/DetalheLeitura";

export const metadata: Metadata = { title: "Detalhe da leitura" };

// o id vem na query (?id=14) porque o site estático não gera uma página por leitura
export default function Page() {
  return (
    <Suspense fallback={<Aviso titulo="Carregando leitura…" texto="Buscando dados na API." />}>
      <DetalheLeitura />
    </Suspense>
  );
}
