"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Aviso } from "@/components/Aviso";
import { Filtros } from "@/components/Filtros";
import { Status } from "@/components/Status";
import {
  FILTRO_VAZIO,
  montarUrl,
  useApi,
  type Filtro,
  type Leitura,
  type Pagina,
} from "@/lib/api";
import { exportarLeituras } from "@/lib/exportar";
import { podeExportar, useSessao } from "@/lib/sessao";
import { dataHora, nome, numero, temDesvio, textoAlarme, type CampoComLimite } from "@/lib/formato";

const TAMANHO = 20;
const TH = "whitespace-nowrap px-3 py-2 text-left font-medium";
const TH_NUM = "whitespace-nowrap px-3 py-2 text-right font-medium";
const TD = "whitespace-nowrap px-3 py-2";
const TD_NUM = "whitespace-nowrap px-3 py-2 text-right tabular-nums";

const CONTROLE =
  "h-9 rounded-md border border-borda bg-superficie px-3 text-sm text-texto focus-visible:outline-2 focus-visible:outline-destaque disabled:opacity-40";

function Medida({ leitura, campo, casas }: { leitura: Leitura; campo: CampoComLimite; casas: number }) {
  const desvio = temDesvio(leitura.alarmes, campo);
  return (
    <td className={`${TD_NUM} ${desvio ? "desvio" : ""}`}>
      {desvio && <span aria-label="Fora do limite: ">! </span>}
      {numero(leitura[campo], casas)}
    </td>
  );
}

export function Leituras() {
  const [filtro, setFiltro] = useState(FILTRO_VAZIO);
  const [pagina, setPagina] = useState(0);
  const [codigo, setCodigo] = useState("");
  const [exportando, setExportando] = useState(false);
  const [erroExportacao, setErroExportacao] = useState("");
  const router = useRouter();
  const sessao = useSessao();
  const { dados, erro, carregando } = useApi<Pagina<Leitura>>(
    montarUrl("/api/leituras", { ...filtro, page: pagina, size: TAMANHO }),
  );

  // filtro novo muda o total de páginas, então a lista volta para o começo
  function mudarFiltro(novo: Filtro) {
    setFiltro(novo);
    setPagina(0);
  }

  function abrirCodigo(evento: FormEvent) {
    evento.preventDefault();
    if (codigo !== "") router.push(`/leituras/detalhe?id=${codigo}`);
  }

  async function exportar() {
    setExportando(true);
    setErroExportacao("");
    try {
      await exportarLeituras(filtro);
    } catch {
      setErroExportacao("Não foi possível exportar. Confira se a API está no ar e tente de novo.");
    } finally {
      setExportando(false);
    }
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

      <div className="flex flex-wrap items-end justify-between gap-3">
        <form onSubmit={abrirCodigo} className="flex items-end gap-2">
          <label className="flex flex-col gap-1 text-xs text-texto-2">
            Buscar por código
            <input
              type="number"
              min={1}
              inputMode="numeric"
              placeholder="Ex.: 14"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              className={`${CONTROLE} w-32`}
            />
          </label>
          <button type="submit" disabled={codigo === ""} className={CONTROLE}>
            Abrir
          </button>
        </form>
        {sessao && podeExportar(sessao.perfil) && (
          <button type="button" onClick={exportar} disabled={exportando || total === 0} className={CONTROLE}>
            {exportando ? "Exportando…" : "Exportar CSV"}
          </button>
        )}
      </div>

      {erroExportacao && <Aviso titulo="Exportação não concluída" texto={erroExportacao} />}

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
                    <td className={TD_NUM}>
                      <Link
                        href={`/leituras/detalhe?id=${l.id}`}
                        aria-label={`Ver detalhes da leitura ${l.id}`}
                        className="text-destaque underline underline-offset-2"
                      >
                        {l.id}
                      </Link>
                    </td>
                    <td className={`${TD} tabular-nums`}>{dataHora(l.dataHora)}</td>
                    <td className={TD}>{nome(l.etapa)}</td>
                    <td className={TD}>{nome(l.turno)}</td>
                    <td className={TD}>
                      <Status valor={l.status} />
                    </td>
                    <Medida leitura={l} campo="temperaturaC" casas={1} />
                    <td className={TD_NUM}>{numero(l.pressaoBar, 2)}</td>
                    <Medida leitura={l} campo="oxigenioPpm" casas={2} />
                    <td className={TD_NUM}>{numero(l.ph, 2)}</td>
                    <Medida leitura={l} campo="conformidadePct" casas={1} />
                    <td className="min-w-56 px-3 py-2 text-xs text-texto-2">
                      {l.alarmes.length > 0 ? l.alarmes.map(textoAlarme).join("; ") : "—"}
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
