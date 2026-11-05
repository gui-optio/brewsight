"use client";

import { useState } from "react";
import { Aviso } from "@/components/Aviso";
import { Filtros } from "@/components/Filtros";
import { GraficoStatus, GraficoTemperatura } from "@/components/Graficos";
import { FILTRO_VAZIO, montarUrl, useApi, type Indicadores } from "@/lib/api";
import { numero } from "@/lib/formato";

function Cartao({ titulo, valor, detalhe }: { titulo: string; valor: string; detalhe?: string }) {
  return (
    <div className="rounded-lg border border-borda bg-superficie p-4">
      <p className="text-sm text-texto-2">{titulo}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums">{valor}</p>
      {detalhe && <p className="mt-1 text-xs text-texto-2">{detalhe}</p>}
    </div>
  );
}

function Painel({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-borda bg-superficie p-4">
      <h2 className="mb-3 text-sm font-medium">{titulo}</h2>
      {children}
    </section>
  );
}

export function Dashboard() {
  const [filtro, setFiltro] = useState(FILTRO_VAZIO);
  const { dados, erro, carregando } = useApi<Indicadores>(montarUrl("/api/indicadores", filtro));

  const reprovadas = dados?.leiturasPorStatus.Reprovado ?? 0;
  const percentualAlarme = dados?.totalLeituras
    ? (dados.leiturasComAlarme * 100) / dados.totalLeituras
    : 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-texto-2">Qualidade da produção da cerveja pilsen</p>
        </div>
        <Filtros valor={filtro} aoMudar={setFiltro} />
      </div>

      {erro && (
        <Aviso
          titulo="Não foi possível carregar os indicadores"
          texto={`${erro}. Confira se a API está no ar.`}
        />
      )}

      {!erro && !dados && <Aviso titulo="Carregando indicadores…" texto="Buscando dados na API." />}

      {!erro && dados?.totalLeituras === 0 && (
        <Aviso titulo="Nenhuma leitura encontrada" texto="Tente ampliar o período ou limpar os filtros." />
      )}

      {!erro && dados && dados.totalLeituras > 0 && (
        <div
          aria-busy={carregando}
          className={`flex flex-col gap-5 transition-opacity ${carregando ? "opacity-60" : ""}`}
        >
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Cartao titulo="Leituras" valor={numero(dados.totalLeituras)} />
            <Cartao titulo="Aprovadas" valor={`${numero(dados.percentualAprovado, 1)}%`} />
            <Cartao titulo="Reprovadas" valor={numero(reprovadas)} />
            <Cartao
              titulo="Com alarme"
              valor={numero(dados.leiturasComAlarme)}
              detalhe={`${numero(percentualAlarme, 1)}% das leituras`}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Painel titulo="Leituras por status">
              <GraficoStatus dados={dados} />
            </Painel>
            <Painel titulo="Temperatura média por etapa (°C)">
              <GraficoTemperatura dados={dados} />
            </Painel>
          </div>
        </div>
      )}
    </div>
  );
}
