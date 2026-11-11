"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Aviso } from "@/components/Aviso";
import { IconeEtapa } from "@/components/IconeEtapa";
import { montarUrl, useApi, type Leitura } from "@/lib/api";
import { useContagem } from "@/lib/contagem";
import {
  CONFORMIDADE_MINIMA,
  COR_STATUS,
  FAIXA_TEMPERATURA,
  ICONE_STATUS,
  OXIGENIO_MAXIMO,
  dataHora,
  nome,
  numero,
  temDesvio,
  textoAlarme,
  type CampoComLimite,
} from "@/lib/formato";

type Limite = { minimo?: number; maximo?: number; de: number; ate: number };

// posição de um valor na régua, de 0% a 100%
const posicao = (valor: number, limite: Limite) =>
  Math.min(Math.max(((valor - limite.de) / (limite.ate - limite.de)) * 100, 0), 100);

// quanto o valor passou do limite ou quanto ainda falta para chegar nele
function margem(valor: number, limite: Limite, unidade: string, casas: number) {
  const { minimo, maximo } = limite;
  if (maximo !== undefined && valor > maximo) return `${numero(valor - maximo, casas)} ${unidade} acima do máximo`;
  if (minimo !== undefined && valor < minimo) return `${numero(minimo - valor, casas)} ${unidade} abaixo do mínimo`;
  const folgas = [minimo === undefined ? Infinity : valor - minimo, maximo === undefined ? Infinity : maximo - valor];
  return `Folga de ${numero(Math.min(...folgas), casas)} ${unidade} até o limite`;
}

function Etiqueta({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-destaque">{children}</p>;
}

// círculo com um símbolo, igual aos do painel
function Selo({ children, cor = "var(--zona-ideal)" }: { children: React.ReactNode; cor?: string }) {
  return (
    <span
      aria-hidden
      className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-malte"
      style={{ background: cor }}
    >
      {children}
    </span>
  );
}

// régua grande: faixa ideal pintada de cerveja, marcador com o valor e os números da escala embaixo
function Regua({ valor, limite, casas }: { valor: number; limite: Limite; casas: number }) {
  const inicio = limite.minimo ?? limite.de;
  const fim = limite.maximo ?? limite.ate;
  // marcas da escala: as pontas e os limites, sem repetir
  const lugarValor = posicao(valor, limite);
  // perto das pontas o balão encosta na borda, para não sair da régua
  const balao =
    lugarValor < 6 ? "-translate-x-1.5" : lugarValor > 94 ? "-translate-x-[calc(100%-6px)]" : "-translate-x-1/2";
  const marcas = [...new Set([limite.de, limite.minimo, limite.maximo, limite.ate])].filter(
    (marca): marca is number => marca !== undefined,
  );

  return (
    <div className="pt-9" aria-hidden>
      <div className="relative h-3.5 rounded-full bg-borda">
        <div
          className="absolute inset-y-0 rounded-full bg-gradient-to-r from-cerveja-clara to-cerveja"
          style={{ left: `${posicao(inicio, limite)}%`, right: `${100 - posicao(fim, limite)}%` }}
        />
        {/* marcador: um balão com o valor em cima de um traço */}
        <div className="absolute inset-y-0" style={{ left: `${lugarValor}%` }}>
          <span
            className={`absolute bottom-full mb-2 ${balao} whitespace-nowrap rounded-full bg-placa px-2 py-0.5 text-xs font-semibold tabular-nums text-espuma`}
          >
            {numero(valor, casas)}
          </span>
          <span className="absolute -top-1.5 h-[26px] w-1.5 -translate-x-1/2 rounded-full bg-placa ring-2 ring-superficie" />
        </div>
      </div>
      <div className="relative mt-2 h-4 text-xs tabular-nums text-texto-2">
        {marcas.map((marca) => {
          const lugar = posicao(marca, limite);
          // a primeira e a última marca ficam alinhadas às pontas para não sair da régua
          const alinhamento = lugar === 0 ? "" : lugar === 100 ? "-translate-x-full" : "-translate-x-1/2";
          const ehLimite = marca === limite.minimo || marca === limite.maximo;
          return (
            <span
              key={marca}
              className={`absolute ${alinhamento} ${ehLimite ? "font-semibold text-texto" : ""}`}
              style={{ left: `${lugar}%` }}
            >
              {numero(marca, casas === 2 ? 2 : 0)}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// uma medição com limite: nome e situação em cima, valor grande e a régua ao lado
function MedidaComLimite(props: {
  titulo: string;
  simbolo: string;
  valor: number;
  unidade: string;
  casas: number;
  limite: Limite;
  desvio: boolean;
}) {
  const { titulo, simbolo, valor, unidade, casas, limite, desvio } = props;
  const mostrado = useContagem(valor);

  let ideal = `ideal entre ${numero(limite.minimo ?? 0)} e ${numero(limite.maximo ?? 0)} ${unidade}`;
  if (limite.minimo === undefined) ideal = `ideal até ${numero(limite.maximo ?? 0, casas)} ${unidade}`;
  if (limite.maximo === undefined) ideal = `ideal a partir de ${numero(limite.minimo ?? 0)} ${unidade}`;

  return (
    <div
      className={`grid items-center gap-x-10 gap-y-4 rounded-xl px-3 py-4 sm:grid-cols-[15rem_minmax(0,1fr)] ${
        desvio ? "bg-[color-mix(in_srgb,var(--status-critico)_8%,transparent)]" : ""
      }`}
    >
      <div>
        <div className="flex items-center gap-3">
          <Selo cor={desvio ? "var(--status-critico)" : undefined}>{simbolo}</Selo>
          <div>
            <dt className="text-sm font-medium">{titulo}</dt>
            <p className="text-xs text-texto-2">{ideal}</p>
          </div>
        </div>
        <dd className="mt-3 font-titulo text-5xl font-semibold tabular-nums">
          {numero(mostrado, casas)}
          <span className="ml-1.5 font-sans text-base font-normal text-texto-2">{unidade}</span>
        </dd>
        <dd
          className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            desvio ? "bg-status-critico text-white" : "bg-[color-mix(in_srgb,var(--status-bom)_14%,transparent)]"
          }`}
        >
          {desvio ? "!" : "✓"} {margem(valor, limite, unidade, casas)}
        </dd>
      </div>
      <dd>
        <Regua valor={mostrado} limite={limite} casas={casas} />
      </dd>
    </div>
  );
}

// medição sem limite: linha simples com o valor à direita, no estilo do painel
function OutraMedida(props: { titulo: string; simbolo: string; valor: number; casas: number; unidade?: string }) {
  const mostrado = useContagem(props.valor);
  return (
    <div className="flex items-center gap-3 py-3">
      <Selo>{props.simbolo}</Selo>
      <dt className="flex-1 text-sm font-medium">{props.titulo}</dt>
      <dd className="font-titulo text-3xl font-semibold tabular-nums">
        {numero(mostrado, props.casas)}
        {props.unidade && <span className="ml-1 font-sans text-sm font-normal text-texto-2">{props.unidade}</span>}
      </dd>
    </div>
  );
}

// botões para passar de uma leitura para a vizinha sem voltar à lista
function Vizinhas({ id }: { id: number }) {
  const botao =
    "flex h-9 items-center gap-1 rounded-full border border-borda bg-superficie px-3 text-sm font-medium transition hover:border-cerveja hover:bg-linha-hover";
  return (
    <nav aria-label="Outras leituras" className="flex items-center gap-2">
      {id > 1 && (
        <Link href={`/leituras/detalhe?id=${id - 1}`} className={botao}>
          ‹ Leitura {id - 1}
        </Link>
      )}
      <Link href={`/leituras/detalhe?id=${id + 1}`} className={botao}>
        Leitura {id + 1} ›
      </Link>
    </nav>
  );
}

function Conteudo({ id }: { id: string }) {
  const { dados, erro, status } = useApi<Leitura>(montarUrl(`/api/leituras/${id}`, {}));

  if (status === 404) {
    return <Aviso titulo={`A leitura ${id} não existe`} texto="Confira o código e tente de novo." />;
  }
  if (erro) {
    return <Aviso titulo="Não foi possível carregar a leitura" texto={`${erro}. Confira se a API está no ar.`} />;
  }
  if (!dados) return <Aviso carregando titulo="Carregando leitura…" texto="Buscando dados na API." />;

  const desvio = (campo: CampoComLimite) => temDesvio(dados.alarmes, campo);
  const faixa = FAIXA_TEMPERATURA[dados.etapa] ?? [0, 100];
  const corStatus = COR_STATUS[dados.status];

  return (
    <>
      <div className="surgir flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cerveja-clara to-cerveja text-malte shadow-sm"
            aria-hidden
          >
            <IconeEtapa etapa={dados.etapa} tamanho={34} />
          </span>
          <div>
            <Etiqueta>
              {nome(dados.etapa)} · Turno {nome(dados.turno)}
            </Etiqueta>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Leitura {dados.id}</h1>
            <p className="text-sm text-texto-2">Registrada em {dataHora(dados.dataHora)}</p>
          </div>
        </div>
        <Vizinhas id={dados.id} />
      </div>

      {/* mesma divisão do painel: situação e outras medições à esquerda, bloco principal à direita.
          no celular a ordem é a do código: situação, medições com limite, outras medições */}
      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
        <section
          className="cerveja-suave surgir flex flex-col rounded-2xl border border-borda p-5 lg:col-start-1"
          aria-label="Situação da leitura"
          style={{ animationDelay: "80ms" }}
        >
          <Etiqueta>Situação</Etiqueta>
          <div className="mt-3 flex items-center gap-3">
            <span
              aria-hidden
              className="flex size-12 items-center justify-center rounded-full text-xl font-bold text-black"
              style={{
                background: corStatus,
                boxShadow: `0 0 0 6px color-mix(in srgb, ${corStatus} 20%, transparent)`,
              }}
            >
              {ICONE_STATUS[dados.status]}
            </span>
            <p className="font-titulo text-4xl font-semibold">{nome(dados.status)}</p>
          </div>

          {dados.alarmes.length > 0 ? (
            <ul className="mt-4 flex flex-col gap-2">
              {dados.alarmes.map((alarme) => (
                <li
                  key={alarme}
                  className="rounded-xl border-l-4 bg-superficie px-3 py-2 text-sm font-medium"
                  style={{ borderLeftColor: corStatus }}
                >
                  {textoAlarme(alarme)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-texto-2">Nenhum alarme: todas as medições ficaram dentro dos limites.</p>
          )}
        </section>

        <section
          className="surgir flex flex-col rounded-2xl border border-borda bg-superficie p-4 sm:p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          style={{ animationDelay: "160ms" }}
        >
          <Etiqueta>Controle de qualidade</Etiqueta>
          <h2 className="text-xl font-semibold">Medições com limite</h2>
          <dl className="mt-2 flex flex-1 flex-col justify-around divide-y divide-borda">
            <MedidaComLimite
              titulo="Temperatura"
              simbolo="°C"
              valor={dados.temperaturaC}
              unidade="°C"
              casas={1}
              desvio={desvio("temperaturaC")}
              limite={{ minimo: faixa[0], maximo: faixa[1], de: faixa[0] - 10, ate: faixa[1] + 10 }}
            />
            <MedidaComLimite
              titulo="Conformidade"
              simbolo="✓"
              valor={dados.conformidadePct}
              unidade="%"
              casas={1}
              desvio={desvio("conformidadePct")}
              limite={{ minimo: CONFORMIDADE_MINIMA, de: 80, ate: 100 }}
            />
            <MedidaComLimite
              titulo="Oxigênio"
              simbolo="O₂"
              valor={dados.oxigenioPpm}
              unidade="ppm"
              casas={2}
              desvio={desvio("oxigenioPpm")}
              limite={{ maximo: OXIGENIO_MAXIMO, de: 0, ate: 2 }}
            />
          </dl>
        </section>

        <section
          className="surgir flex flex-col rounded-2xl border border-borda bg-superficie p-5 lg:col-start-1"
          style={{ animationDelay: "240ms" }}
        >
          <Etiqueta>Sem limite de alarme</Etiqueta>
          <h2 className="text-xl font-semibold">Outras medições</h2>
          <dl className="mt-2 flex flex-1 flex-col justify-around divide-y divide-borda">
            <OutraMedida titulo="Pressão" simbolo="P" valor={dados.pressaoBar} casas={2} unidade="bar" />
            <OutraMedida titulo="Densidade" simbolo="ρ" valor={dados.densidadeGMl} casas={3} unidade="g/mL" />
            <OutraMedida titulo="pH" simbolo="pH" valor={dados.ph} casas={2} />
            <OutraMedida titulo="Tempo de processo" simbolo="h" valor={dados.tempoProcessoH} casas={1} unidade="h" />
            <OutraMedida titulo="Atenuação" simbolo="%" valor={dados.atenuacaoPct} casas={1} unidade="%" />
          </dl>
        </section>
      </div>
    </>
  );
}

export function DetalheLeitura() {
  const id = useSearchParams().get("id") ?? "";

  return (
    <div className="flex flex-col gap-4 lg:min-h-0 lg:flex-1">
      <Link href="/leituras" className="text-sm text-texto-2 underline-offset-2 hover:text-texto hover:underline">
        ← Voltar para leituras
      </Link>
      {/^\d+$/.test(id) ? (
        // a key recomeça a tela ao trocar de leitura, para os números animarem de novo
        <Conteudo key={id} id={id} />
      ) : (
        <Aviso titulo="Código de leitura inválido" texto="Abra uma leitura pela lista ou busque pelo código." />
      )}
    </div>
  );
}
