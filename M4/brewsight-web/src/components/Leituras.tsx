"use client";

import { useState } from "react";
import { Aviso } from "@/components/Aviso";
import { Filtros } from "@/components/Filtros";
import {
  FILTRO_VAZIO,
  montarUrl,
  useApi,
  type Filtro,
  type Leitura,
  type Pagina,
} from "@/lib/api";
import { COR_STATUS, ICONE_STATUS, dataHora, nome, numero } from "@/lib/formato";

const TAMANHO = 20;
const TH = "whitespace-nowrap px-3 py-2 text-left font-medium";
const TH_NUM = "whitespace-nowrap px-3 py-2 text-right font-medium";
const TD = "whitespace-nowrap px-3 py-2";
const TD_NUM = "whitespace-nowrap px-3 py-2 text-right tabular-nums";

function Status({ valor }: { valor: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden
        className="inline-flex size-4 items-center justify-center rounded-full text-[10px] font-bold text-black"
        style={{ background: COR_STATUS[valor] }}
      >
        {ICONE_STATUS[valor]}
      </span>
      {nome(valor)}
    </span>
  );
}

export function Leituras() {
  const [filtro, setFiltro] = useState(FILTRO_VAZIO);
  const [pagina, setPagina] = useState(0);
  const { dados, erro, carregando } = useApi<Pagina<Leitura>>(
    montarUrl("/api/leituras", { ...filtro, page: pagina, size: TAMANHO }),
  );

  // filtro novo muda o total de páginas, então a lista volta para o começo
  function mudarFiltro(novo: Filtro) {
    setFiltro(novo);
    setPagina(0);
  }

  const total = dados?.page.totalElements ?? 0;
  const totalPaginas = dados?.page.totalPages ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Leituras</h1>
          <p className="text-sm text-texto-2">
            {dados ? `${numero(total)} registros, do mais recente ao mais antigo` : "Registros do processo"}
          </p>
        </div>
        <Filtros valor={filtro} aoMudar={mudarFiltro} />
      </div>

      {erro && (
        <Aviso titulo="Não foi possível carregar as leituras" texto={`${erro}. Confira se a API está no ar.`} />
      )}

      {!erro && !dados && <Aviso titulo="Carregando leituras…" texto="Buscando dados na API." />}

      {!erro && dados && total === 0 && (
        <Aviso titulo="Nenhuma leitura encontrada" texto="Tente ampliar o período ou limpar os filtros." />
      )}

      {!erro && dados && total > 0 && (
        <>
          <div
            aria-busy={carregando}
            className={`overflow-x-auto rounded-lg border border-borda bg-superficie transition-opacity ${
              carregando ? "opacity-60" : ""
            }`}
          >
            <table className="w-full text-sm">
              <thead className="border-b border-borda text-texto-2">
                <tr>
                  <th className={TH_NUM}>ID</th>
                  <th className={TH}>Data e hora</th>
                  <th className={TH}>Etapa</th>
                  <th className={TH}>Turno</th>
                  <th className={TH}>Status</th>
                  <th className={TH_NUM}>Temp. (°C)</th>
                  <th className={TH_NUM}>Pressão (bar)</th>
                  <th className={TH_NUM}>O₂ (ppm)</th>
                  <th className={TH_NUM}>pH</th>
                  <th className={TH_NUM}>Conform. (%)</th>
                  <th className={TH}>Alarmes</th>
                </tr>
              </thead>
              <tbody>
                {dados.content.map((l) => (
                  <tr key={l.id} className="border-b border-borda last:border-0">
                    <td className={`${TD_NUM} text-texto-2`}>{l.id}</td>
                    <td className={`${TD} tabular-nums`}>{dataHora(l.dataHora)}</td>
                    <td className={TD}>{nome(l.etapa)}</td>
                    <td className={TD}>{nome(l.turno)}</td>
                    <td className={TD}>
                      <Status valor={l.status} />
                    </td>
                    <td className={TD_NUM}>{numero(l.temperaturaC, 1)}</td>
                    <td className={TD_NUM}>{numero(l.pressaoBar, 2)}</td>
                    <td className={TD_NUM}>{numero(l.oxigenioPpm, 2)}</td>
                    <td className={TD_NUM}>{numero(l.ph, 2)}</td>
                    <td className={TD_NUM}>{numero(l.conformidadePct, 1)}</td>
                    <td className="min-w-56 px-3 py-2 text-xs text-texto-2">
                      {l.alarmes.length > 0 ? l.alarmes.join("; ") : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-3 text-sm">
            <button
              type="button"
              disabled={pagina === 0}
              onClick={() => setPagina(pagina - 1)}
              className="h-9 rounded-md border border-borda bg-superficie px-3 disabled:opacity-40"
            >
              Anterior
            </button>
            <span className="text-texto-2 tabular-nums">
              Página {numero(pagina + 1)} de {numero(totalPaginas)}
            </span>
            <button
              type="button"
              disabled={pagina + 1 >= totalPaginas}
              onClick={() => setPagina(pagina + 1)}
              className="h-9 rounded-md border border-borda bg-superficie px-3 disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        </>
      )}
    </div>
  );
}
