"use client";

import { useEffect, useRef, useState } from "react";
import { IconeEtapa } from "@/components/IconeEtapa";
import type { Filtro } from "@/lib/api";
import { ETAPAS, NOMES_MESES, intervaloDoMes, mesesAteHoje, nome, temLeituras } from "@/lib/formato";

type Props = { valor: Filtro; aoMudar: (filtro: Filtro) => void };

export const CAIXA = "flex gap-1 rounded-xl border border-borda bg-superficie p-1";

// botão de um grupo: o escolhido fica com a cor da cerveja
export function Opcao({ ativo, aoClicar, children }: { ativo: boolean; aoClicar: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={aoClicar}
      className={`flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm transition ${
        ativo ? "bg-cerveja font-semibold text-malte shadow-sm" : "text-texto-2 hover:bg-[var(--linha-hover)] hover:text-texto"
      }`}
    >
      {children}
    </button>
  );
}

function Seta({ rotulo, desativada, aoClicar, children }: {
  rotulo: string;
  desativada: boolean;
  aoClicar: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      title={rotulo}
      disabled={desativada}
      onClick={aoClicar}
      className="flex size-9 shrink-0 items-center justify-center rounded-lg text-lg text-texto-2 transition hover:bg-[var(--linha-hover)] hover:text-texto disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

// período: setas para trocar de mês e um calendário que vai até o mês atual
export function Periodo({ valor, aoMudar }: Props) {
  const [aberto, setAberto] = useState(false);
  const [anoVisto, setAnoVisto] = useState(0);
  const caixa = useRef<HTMLDivElement>(null);
  const meses = mesesAteHoje();
  // posição do mês escolhido na lista; -1 quer dizer todo o período
  const atual = meses.findIndex((m) => intervaloDoMes(m).inicio === valor.inicio);
  const ultimo = meses.length - 1;
  const anos = [...new Set(meses.map((m) => m.ano))];
  const ano = anoVisto || (atual === -1 ? meses[ultimo].ano : meses[atual].ano);

  // fecha o calendário ao clicar fora ou apertar Esc
  useEffect(() => {
    if (!aberto) return;
    function clicarFora(evento: MouseEvent) {
      if (!caixa.current?.contains(evento.target as Node)) setAberto(false);
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAberto(false);
    }
    document.addEventListener("mousedown", clicarFora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", clicarFora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  function escolher(posicao: number) {
    const intervalo = posicao === -1 ? { inicio: "", fim: "" } : intervaloDoMes(meses[posicao]);
    aoMudar({ ...valor, ...intervalo });
    setAberto(false);
  }

  function abrir() {
    setAnoVisto(0);
    setAberto(!aberto);
  }

  return (
    // em celular estreito o seletor encolhe para caber no cartão
    <div ref={caixa} className="relative max-w-full">
      <div className={CAIXA}>
        {/* em "todo o período", a seta para trás leva ao mês atual */}
        <Seta rotulo="Mês anterior" desativada={atual === 0} aoClicar={() => escolher(atual === -1 ? ultimo : atual - 1)}>
          ‹
        </Seta>
        <button
          type="button"
          aria-expanded={aberto}
          aria-haspopup="dialog"
          onClick={abrir}
          className={`flex h-9 w-48 min-w-0 shrink items-center gap-2 rounded-lg px-2 min-[360px]:px-3 text-sm font-semibold transition ${
            aberto ? "bg-[var(--linha-hover)]" : "hover:bg-[var(--linha-hover)]"
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-destaque max-[359px]:hidden" aria-hidden>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M3 10h18M8 3v4M16 3v4" />
          </svg>
          <span className="flex-1 truncate text-left">
            {atual === -1 ? "Todo o período" : `${NOMES_MESES[meses[atual].mes]} ${meses[atual].ano}`}
          </span>
          <span className={`text-xs text-texto-2 transition-transform ${aberto ? "rotate-180" : ""}`} aria-hidden>
            ▼
          </span>
        </button>
        <Seta rotulo="Próximo mês" desativada={atual === -1 || atual === ultimo} aoClicar={() => escolher(atual + 1)}>
          ›
        </Seta>
      </div>

      {aberto && (
        <div
          role="dialog"
          aria-label="Escolher mês"
          className="surgir absolute right-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-borda bg-superficie p-3 shadow-xl shadow-[rgb(80_50_10/0.15)]"
        >
          <div className="mb-2 flex items-center justify-between">
            <Seta rotulo="Ano anterior" desativada={ano === anos[0]} aoClicar={() => setAnoVisto(ano - 1)}>
              ‹
            </Seta>
            <p className="font-titulo text-lg font-semibold">{ano}</p>
            <Seta rotulo="Próximo ano" desativada={ano === anos[anos.length - 1]} aoClicar={() => setAnoVisto(ano + 1)}>
              ›
            </Seta>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {NOMES_MESES.map((nomeMes, mes) => {
              // meses antes do dataset ou ainda por vir não podem ser escolhidos
              const posicao = meses.findIndex((m) => m.ano === ano && m.mes === mes);
              const escolhido = posicao !== -1 && posicao === atual;
              return (
                <button
                  key={nomeMes}
                  type="button"
                  disabled={posicao === -1}
                  aria-label={`${nomeMes} ${ano}`}
                  onClick={() => escolher(posicao)}
                  className={`relative h-10 rounded-lg text-sm transition ${
                    escolhido
                      ? "bg-cerveja font-semibold text-malte shadow-sm"
                      : "font-medium hover:bg-[var(--linha-hover)] disabled:font-normal disabled:text-texto-2/40 disabled:hover:bg-transparent"
                  }`}
                >
                  {nomeMes.slice(0, 3)}
                  {/* ponto embaixo dos meses que têm leituras */}
                  {temLeituras(ano, mes) && (
                    <span className={`absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full ${escolhido ? "bg-malte" : "bg-cerveja-escura"}`} />
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-texto-2">
            <span className="size-1.5 rounded-full bg-cerveja-escura" aria-hidden /> mês com leituras registradas
          </p>
          <button
            type="button"
            onClick={() => escolher(-1)}
            className={`mt-3 h-10 w-full rounded-lg border text-sm transition ${
              atual === -1 ? "border-cerveja bg-cerveja/15 font-semibold" : "border-borda hover:bg-[var(--linha-hover)]"
            }`}
          >
            Todo o período
          </button>
        </div>
      )}
    </div>
  );
}

export function Filtros({ valor, aoMudar }: Props) {
  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-end gap-3">
      <div className="flex min-w-0 max-w-full flex-col gap-1">
        <span className="text-xs text-texto-2">Etapa</span>
        <div className={`${CAIXA} overflow-x-auto`}>
          <Opcao ativo={valor.etapa === ""} aoClicar={() => aoMudar({ ...valor, etapa: "" })}>
            Todas
          </Opcao>
          {ETAPAS.map((etapa) => (
            <Opcao key={etapa} ativo={valor.etapa === etapa} aoClicar={() => aoMudar({ ...valor, etapa })}>
              {/* o ícone some em telas médias para os filtros caberem numa linha */}
              <span className="max-xl:lg:hidden">
                <IconeEtapa etapa={etapa} tamanho={15} />
              </span>
              {nome(etapa)}
            </Opcao>
          ))}
        </div>
      </div>
      <div className="flex min-w-0 max-w-full flex-col gap-1">
        <span className="text-xs text-texto-2">Período</span>
        <Periodo valor={valor} aoMudar={aoMudar} />
      </div>
    </div>
  );
}
