"use client";

import type { Filtro } from "@/lib/api";
import { FILTRO_VAZIO } from "@/lib/api";
import { ETAPAS, nome } from "@/lib/formato";

const CAMPO =
  "h-9 rounded-md border border-borda bg-superficie px-2 text-sm text-texto focus-visible:outline-2 focus-visible:outline-destaque";

// período coberto pelo dataset
const DATA_MINIMA = "2026-02-01";
const DATA_MAXIMA = "2026-05-16";

type Props = { valor: Filtro; aoMudar: (filtro: Filtro) => void };

export function Filtros({ valor, aoMudar }: Props) {
  const temFiltro = valor.etapa !== "" || valor.inicio !== "" || valor.fim !== "";

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-xs text-texto-2">
        Etapa
        <select
          className={CAMPO}
          value={valor.etapa}
          onChange={(e) => aoMudar({ ...valor, etapa: e.target.value })}
        >
          <option value="">Todas</option>
          {ETAPAS.map((etapa) => (
            <option key={etapa} value={etapa}>
              {nome(etapa)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-texto-2">
        De
        <input
          type="date"
          className={CAMPO}
          min={DATA_MINIMA}
          max={valor.fim || DATA_MAXIMA}
          value={valor.inicio}
          onChange={(e) => aoMudar({ ...valor, inicio: e.target.value })}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-texto-2">
        Até
        <input
          type="date"
          className={CAMPO}
          min={valor.inicio || DATA_MINIMA}
          max={DATA_MAXIMA}
          value={valor.fim}
          onChange={(e) => aoMudar({ ...valor, fim: e.target.value })}
        />
      </label>
      {temFiltro && (
        <button
          type="button"
          onClick={() => aoMudar(FILTRO_VAZIO)}
          className="h-9 rounded-md px-2 text-sm text-texto-2 underline-offset-2 hover:text-texto hover:underline"
        >
          Limpar
        </button>
      )}
    </div>
  );
}
