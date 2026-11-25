"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, type FormEvent } from "react";
import { Aviso } from "@/components/Aviso";
import { Filtros } from "@/components/Filtros";
import { Icone } from "@/components/Icone";
import { IconeEtapa } from "@/components/IconeEtapa";
import { Status } from "@/components/Status";
import { Titulo } from "@/components/Titulo";
import { BOTAO_PRINCIPAL } from "@/lib/botoes";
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

// a lista carrega 30 leituras por vez; ao chegar perto do fim, busca as próximas 30
const TAMANHO = 30;
const TH = "whitespace-nowrap px-2 xl:px-3 py-2.5 text-left font-medium";
const TH_NUM = "whitespace-nowrap px-2 xl:px-3 py-2.5 text-right font-medium";
const TD = "whitespace-nowrap px-2 xl:px-3 py-2";
const TD_NUM = "whitespace-nowrap px-2 xl:px-3 py-2 text-right tabular-nums";
// no celular e no tablet a tabela desliza de lado; a coluna do ID fica presa à esquerda
const PRESA = "max-lg:sticky max-lg:left-0 max-lg:shadow-[inset_-1px_0_0_var(--borda)]";

const CONTROLE =
  "h-9 rounded-md border border-borda bg-superficie px-3 text-sm text-texto transition hover:border-cerveja focus-visible:outline-2 focus-visible:outline-destaque disabled:opacity-40";

function Medida({ leitura, campo, casas }: { leitura: Leitura; campo: CampoComLimite; casas: number }) {
  const desvio = temDesvio(leitura.alarmes, campo);
  return (
    <td className={`${TD_NUM} ${desvio ? "desvio" : ""}`}>
      {desvio && <span aria-label="Fora do limite: ">! </span>}
      {numero(leitura[campo], casas)}
    </td>
  );
}

function Linha({ l }: { l: Leitura }) {
  return (
    <tr key={l.id} className="border-b border-borda transition-colors last:border-0 hover:bg-[var(--linha-hover)]">
      <td className={`${TD_NUM} ${PRESA} bg-superficie`}>
        <Link
          href={`/leituras/detalhe?id=${l.id}`}
          aria-label={`Ver detalhes da leitura ${l.id}`}
          className="font-semibold text-destaque underline-offset-2 hover:underline"
        >
          {l.id}
        </Link>
      </td>
      <td className={`${TD} tabular-nums`}>{dataHora(l.dataHora)}</td>
      <td className={TD}>
        <span className="inline-flex items-center gap-1.5">
          <span className="text-destaque">
            <IconeEtapa etapa={l.etapa} tamanho={16} />
          </span>
          {nome(l.etapa)}
        </span>
      </td>
      <td className={TD}>{nome(l.turno)}</td>
      <td className={TD}>
        <Status valor={l.status} />
      </td>
      <Medida leitura={l} campo="temperaturaC" casas={1} />
      <td className={TD_NUM}>{numero(l.pressaoBar, 2)}</td>
      <Medida leitura={l} campo="oxigenioPpm" casas={2} />
      <td className={TD_NUM}>{numero(l.ph, 2)}</td>
      <Medida leitura={l} campo="conformidadePct" casas={1} />
      {/* alarmes numa linha só, para todas as linhas terem a mesma altura; o texto inteiro aparece ao passar o mouse */}
      <td
        className="max-w-40 truncate px-2 py-2 xl:px-3 text-xs text-texto-2 xl:max-w-72"
        title={l.alarmes.map(textoAlarme).join("; ")}
      >
        {l.alarmes.length > 0 ? l.alarmes.map(textoAlarme).join("; ") : "—"}
      </td>
    </tr>
  );
}

// fim da lista: quando aparece na tela, pede mais leituras
function Fim({ temMais, total, aoChegar }: { temMais: boolean; total: number; aoChegar: () => void }) {
  const observar = useCallback(
    (marcador: HTMLTableRowElement | null) => {
      if (!marcador || !temMais) return;
      const observador = new IntersectionObserver(([fim]) => fim.isIntersecting && aoChegar(), { rootMargin: "300px" });
      observador.observe(marcador);
      return () => observador.disconnect();
    },
    [temMais, aoChegar],
  );
  return (
    <tr ref={observar}>
      <td colSpan={11} className="px-3 py-4 text-center text-xs text-texto-2">
        {temMais ? "Carregando mais leituras…" : `Fim da lista: ${numero(total)} leituras`}
      </td>
    </tr>
  );
}

// página seguinte da lista: busca as próprias leituras e desenha as linhas.
// a última página só mostra o marcador de fim depois que as leituras chegam
function MaisLeituras({ filtro, pagina, fim }: { filtro: Filtro; pagina: number; fim: React.ReactNode }) {
  const { dados } = useApi<Pagina<Leitura>>(montarUrl("/api/leituras", { ...filtro, page: pagina, size: TAMANHO }));
  if (!dados) return null;
  return (
    <>
      {dados.content.map((l) => (
        <Linha key={l.id} l={l} />
      ))}
      {fim}
    </>
  );
}

export function Leituras() {
  const [filtro, setFiltro] = useState(FILTRO_VAZIO);
  // quantas páginas de 30 leituras já estão na lista
  const [carregadas, setCarregadas] = useState(1);
  const lista = useRef<HTMLDivElement>(null);
  const [codigo, setCodigo] = useState("");
  const [exportando, setExportando] = useState(false);
  const [erroExportacao, setErroExportacao] = useState("");
  const router = useRouter();
  const sessao = useSessao();
  const { dados, erro, carregando } = useApi<Pagina<Leitura>>(
    montarUrl("/api/leituras", { ...filtro, page: 0, size: TAMANHO }),
  );

  // filtro novo muda o total de páginas, então a lista volta para o começo
  function mudarFiltro(novo: Filtro) {
    setFiltro(novo);
    setCarregadas(1);
    lista.current?.scrollTo({ top: 0 });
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

  const temMais = carregadas < totalPaginas;

  const carregarMais = useCallback(() => setCarregadas((n) => n + 1), []);
  const fim = <Fim temMais={temMais} total={total} aoChegar={carregarMais} />;

  return (
    <div className="surgir flex flex-col gap-4 lg:min-h-0 lg:flex-1">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Titulo
          etiqueta="Diário de produção"
          titulo="Leituras"
        />
        {sessao && podeExportar(sessao.perfil) && (
          <button
            type="button"
            onClick={exportar}
            disabled={exportando || total === 0}
            className={BOTAO_PRINCIPAL}
          >
            <Icone nome="baixar" />
            {exportando ? "Exportando…" : "Exportar CSV"}
          </button>
        )}
      </div>

      {/* filtros e busca na mesma barra */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-borda bg-superficie p-4">
        <Filtros valor={filtro} aoMudar={mudarFiltro} />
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
      </div>

      {erroExportacao && <Aviso titulo="Exportação não concluída" texto={erroExportacao} />}

      {erro && (
        <Aviso titulo="Não foi possível carregar as leituras" texto={`${erro}. Confira se a API está no ar.`} />
      )}

      {!erro && !dados && <Aviso carregando titulo="Carregando leituras…" texto="Buscando dados na API." />}

      {!erro && dados && total === 0 && (
        <Aviso titulo="Nenhuma leitura encontrada" texto="Tente ampliar o período ou limpar os filtros." />
      )}

      {!erro && dados && total > 0 && (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-borda bg-superficie lg:min-h-0 lg:flex-1">
          <div
            ref={lista}
            aria-busy={carregando}
            className={`overflow-auto transition-opacity [scrollbar-width:thin] lg:[scrollbar-width:none] lg:min-h-0 lg:flex-1 ${carregando ? "opacity-60" : ""}`}
          >
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-[1] bg-fundo text-texto-2 shadow-[inset_0_-1px_0_var(--borda)]">
                <tr>
                  <th className={`${TH_NUM} ${PRESA} bg-fundo`}>ID</th>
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
                  <Linha key={l.id} l={l} />
                ))}
                {carregadas === 1 && fim}
                {Array.from({ length: carregadas - 1 }, (_, i) => (
                  <MaisLeituras
                    key={`${JSON.stringify(filtro)}-${i + 1}`}
                    filtro={filtro}
                    pagina={i + 1}
                    fim={i + 2 === carregadas ? fim : null}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-borda px-4 py-2.5 text-sm text-texto-2 tabular-nums">
            {numero(Math.min(carregadas * TAMANHO, total))} de {numero(total)} leituras na lista · role para ver mais
            <span className="lg:hidden"> · arraste a tabela para o lado para ver todas as colunas</span>
          </div>
        </div>
      )}
    </div>
  );
}
