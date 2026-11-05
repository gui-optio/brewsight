"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { Status } from "@/components/Status";
import { montarUrl, useApi, type Leitura } from "@/lib/api";
import { dataHora, nome, numero, temDesvio, textoAlarme, type CampoComLimite } from "@/lib/formato";

function Voltar() {
  return (
    <Link href="/leituras" className="text-sm text-texto-2 underline-offset-2 hover:text-texto hover:underline">
      ← Voltar para leituras
    </Link>
  );
}

function Medida(props: { titulo: string; valor: string; unidade?: string; desvio?: boolean }) {
  return (
    <div className={`rounded-lg border border-borda p-4 ${props.desvio ? "desvio" : "bg-superficie"}`}>
      <dt className="text-sm font-normal text-texto-2">{props.titulo}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums">
        {props.valor}
        {props.unidade && <span className="ml-1 text-sm font-normal text-texto-2">{props.unidade}</span>}
      </dd>
      {props.desvio && <p className="mt-1 text-xs font-normal">! Fora do limite</p>}
    </div>
  );
}

function Conteudo({ id }: { id: string }) {
  const { dados, erro, status } = useApi<Leitura>(montarUrl(`/api/leituras/${id}`, {}));

  if (status === 404) {
    return <Aviso titulo={`A leitura ${id} não existe`} texto="Confira o código e tente de novo." />;
  }
  if (erro) {
    return (
      <Aviso titulo="Não foi possível carregar a leitura" texto={`${erro}. Confira se a API está no ar.`} />
    );
  }
  if (!dados) return <Aviso titulo="Carregando leitura…" texto="Buscando dados na API." />;

  const desvio = (campo: CampoComLimite) => temDesvio(dados.alarmes, campo);

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Leitura {dados.id}</h1>
        <p className="text-sm text-texto-2">
          {dataHora(dados.dataHora)} · {nome(dados.etapa)} · Turno {nome(dados.turno)}
        </p>
      </div>

      <section className="rounded-lg border border-borda bg-superficie p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium">Situação</h2>
          <Status valor={dados.status} />
        </div>
        {dados.alarmes.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-1 text-sm">
            {dados.alarmes.map((alarme) => (
              <li key={alarme}>! {textoAlarme(alarme)}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-texto-2">Nenhum alarme nesta leitura.</p>
        )}
      </section>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Medida
          titulo="Temperatura"
          valor={numero(dados.temperaturaC, 1)}
          unidade="°C"
          desvio={desvio("temperaturaC")}
        />
        <Medida titulo="Pressão" valor={numero(dados.pressaoBar, 2)} unidade="bar" />
        <Medida titulo="Densidade" valor={numero(dados.densidadeGMl, 3)} unidade="g/mL" />
        <Medida
          titulo="Oxigênio"
          valor={numero(dados.oxigenioPpm, 2)}
          unidade="ppm"
          desvio={desvio("oxigenioPpm")}
        />
        <Medida titulo="pH" valor={numero(dados.ph, 2)} />
        <Medida titulo="Tempo de processo" valor={numero(dados.tempoProcessoH, 1)} unidade="h" />
        <Medida titulo="Atenuação" valor={numero(dados.atenuacaoPct, 1)} unidade="%" />
        <Medida
          titulo="Conformidade"
          valor={numero(dados.conformidadePct, 1)}
          unidade="%"
          desvio={desvio("conformidadePct")}
        />
      </dl>
    </>
  );
}

export function DetalheLeitura() {
  const id = useSearchParams().get("id") ?? "";

  return (
    <div className="flex flex-col gap-5">
      <Voltar />
      {/^\d+$/.test(id) ? (
        <Conteudo id={id} />
      ) : (
        <Aviso titulo="Código de leitura inválido" texto="Abra uma leitura pela lista ou busque pelo código." />
      )}
    </div>
  );
}
