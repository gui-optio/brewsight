"use client";

import { useState } from "react";
import { Aviso } from "@/components/Aviso";
import { CopoAprovacao } from "@/components/CopoAprovacao";
import { Periodo } from "@/components/Filtros";
import { GraficoStatus } from "@/components/Graficos";
import { LinhaProducao } from "@/components/LinhaProducao";
import { Titulo } from "@/components/Titulo";
import { FILTRO_VAZIO, montarUrl, useApi, type Indicadores } from "@/lib/api";
import { useContagem } from "@/lib/contagem";
import { nome, numero } from "@/lib/formato";
import { useSessao } from "@/lib/sessao";

function saudacao() {
  const hora = new Date().getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

// um número do rótulo do copo: ícone, nome à esquerda e o valor à direita
function Indicador({ titulo, valor, icone, corIcone, detalhe }: {
  titulo: string;
  valor: number;
  icone: string;
  corIcone?: string;
  detalhe?: string;
}) {
  const mostrado = useContagem(valor);
  return (
    <div className="flex items-center gap-3 py-3">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-malte"
        style={{ background: corIcone ?? "var(--zona-ideal)" }}
      >
        {icone}
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-sm font-medium">{titulo}</dt>
        {detalhe && <p className="text-xs text-texto-2">{detalhe}</p>}
      </div>
      <dd className="font-titulo text-3xl font-semibold tabular-nums">{numero(mostrado)}</dd>
    </div>
  );
}

function Bloco({ etiqueta, titulo, children, ordem, className = "" }: {
  etiqueta: string;
  titulo: string;
  children: React.ReactNode;
  ordem: number;
  className?: string;
}) {
  return (
    <section
      className={`surgir flex flex-col rounded-2xl border border-borda bg-superficie p-4 sm:p-5 ${className}`}
      style={{ animationDelay: `${ordem * 80}ms` }}
    >
      <div className="mb-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-destaque">{etiqueta}</p>
        <h2 className="text-xl font-semibold">{titulo}</h2>
      </div>
      {children}
    </section>
  );
}

export function Dashboard() {
  const sessao = useSessao();
  const [filtro, setFiltro] = useState(FILTRO_VAZIO);
  const { dados, erro, carregando } = useApi<Indicadores>(montarUrl("/api/indicadores", filtro));
  // a linha de produção mostra sempre as quatro etapas, então ignora o filtro de etapa
  const linha = useApi<Indicadores>(montarUrl("/api/indicadores", { ...filtro, etapa: "" }));

  const reprovadas = dados?.leiturasPorStatus.Reprovado ?? 0;
  const percentualAlarme = dados?.totalLeituras ? (dados.leiturasComAlarme * 100) / dados.totalLeituras : 0;
  const primeiroNome = sessao?.nome.split(" ")[0] ?? "";

  return (
    <div className="flex flex-col gap-4 lg:min-h-0 lg:flex-1">
      <div className="surgir relative z-20 flex flex-wrap items-end justify-between gap-4">
        <Titulo
          etiqueta="Sala de brassagem"
          titulo={`${saudacao()}, ${primeiroNome}`}
        />
        <div className="flex flex-wrap items-center gap-3">
          {/* a etapa é escolhida clicando no tanque da linha de produção */}
          {filtro.etapa && (
            <button
              type="button"
              onClick={() => setFiltro({ ...filtro, etapa: "" })}
              className="surgir flex h-9 items-center gap-2 rounded-full border border-cerveja bg-cerveja/15 px-3 text-sm font-semibold transition hover:bg-cerveja/25"
            >
              {nome(filtro.etapa)}
              <span aria-label="Limpar etapa">✕</span>
            </button>
          )}
          <Periodo valor={filtro} aoMudar={setFiltro} />
        </div>
      </div>

      {erro && <Aviso titulo="Não foi possível carregar os indicadores" texto={`${erro}. Confira se a API está no ar.`} />}

      {!erro && !dados && <Aviso carregando titulo="Carregando indicadores…" texto="Buscando dados na API." />}

      {!erro && dados?.totalLeituras === 0 && (
        <Aviso titulo="Nenhuma leitura encontrada" texto="Tente ampliar o período ou limpar os filtros." />
      )}

      {!erro && dados && dados.totalLeituras > 0 && (
        // a partir de 1024 px: o copo à esquerda ocupando a altura toda; à direita o status em cima e a linha embaixo
        <div
          aria-busy={carregando}
          className={`grid gap-4 transition-opacity lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:grid-rows-[minmax(0,1fr)_minmax(0,1.5fr)] ${
            carregando ? "opacity-60" : ""
          }`}
        >
          <section
            className="cerveja-suave surgir flex flex-col rounded-2xl border border-borda p-5 lg:row-span-2"
            aria-label="Resumo da qualidade"
          >
            <div className="flex flex-1 items-center justify-center py-2">
              <CopoAprovacao percentual={dados.percentualAprovado} />
            </div>
            <dl className="mt-4 divide-y divide-borda border-t border-borda">
              <Indicador titulo="Leituras" valor={dados.totalLeituras} icone="#" detalhe="no período escolhido" />
              <Indicador titulo="Reprovadas" valor={reprovadas} icone="✕" corIcone="var(--status-critico)" detalhe="fora do padrão de qualidade" />
              <Indicador
                titulo="Com alarme"
                valor={dados.leiturasComAlarme}
                icone="!"
                detalhe={`${numero(percentualAlarme, 1)}% das leituras`}
              />
            </dl>
          </section>

          <Bloco ordem={1} etiqueta="Controle de qualidade" titulo="Leituras por status">
            {/* no computador o gráfico ocupa a altura que sobrar no bloco */}
            <div className="h-[170px] lg:h-auto lg:min-h-0 lg:flex-1">
              <GraficoStatus dados={dados} altura="100%" />
            </div>
          </Bloco>

          {linha.dados && (
            <Bloco
              ordem={2}
              etiqueta="Linha de produção"
              titulo="Temperatura média em cada etapa"
            >
              <div className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
                <LinhaProducao
                  temperaturas={linha.dados.temperaturaMediaPorEtapa}
                  etapaSelecionada={filtro.etapa}
                  aoEscolher={(etapa) => setFiltro({ ...filtro, etapa })}
                />
              </div>
            </Bloco>
          )}
        </div>
      )}
    </div>
  );
}
