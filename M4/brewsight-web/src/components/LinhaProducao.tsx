"use client";

import { Fragment, useId } from "react";
import { Faixa } from "@/components/Faixa";
import { IconeEtapa } from "@/components/IconeEtapa";
import { ETAPAS, FAIXA_TEMPERATURA, nome, numero } from "@/lib/formato";

type Props = {
  temperaturas: Record<string, number>;
  etapaSelecionada: string;
  aoEscolher: (etapa: string) => void;
};

// superfície do líquido em ondas; a onda anda 40 (um ciclo) e recomeça, então parece contínua
function Onda({ y, altura, cor, duracao }: { y: number; altura: number; cor: string; duracao: number }) {
  let caminho = `M-40 ${y}`;
  for (let i = 0; i < 7; i++) caminho += ` q10 ${-altura} 20 0 t20 0`;
  caminho += " V130 H-40 Z";
  return <path d={caminho} fill={cor} className="onda" style={{ animationDuration: `${duracao}s` }} />;
}

// bolhas subindo: x, y inicial, raio, duração e atraso
function Bolhas({ lista, altura }: { lista: number[][]; altura: number }) {
  return lista.map(([x, y, r, duracao, atraso], i) => (
    <circle
      key={i}
      cx={x}
      cy={y}
      r={r}
      fill="#fff6dc"
      className="sobe"
      style={{ ["--altura" as string]: `${-altura}px`, animationDuration: `${duracao}s`, animationDelay: `${atraso}s` }}
    />
  ));
}

// gradientes de inox usados pelos desenhos
function Metais({ id }: { id: string }) {
  return (
    <>
      <linearGradient id={`${id}-inox`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a99d8b" />
        <stop offset="0.3" stopColor="#f4f0e8" />
        <stop offset="0.55" stopColor="#d9d0c2" />
        <stop offset="1" stopColor="#9c907e" />
      </linearGradient>
      <linearGradient id={`${id}-dentro`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#e9e2d6" />
        <stop offset="0.5" stopColor="#faf7f1" />
        <stop offset="1" stopColor="#e3dbcd" />
      </linearGradient>
      {/* bordas do líquido mais escuras e um reflexo no meio: dá volume ao tanque */}
      <linearGradient id={`${id}-volume`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5a2e00" stopOpacity="0.35" />
        <stop offset="0.3" stopColor="#5a2e00" stopOpacity="0" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0.18" />
        <stop offset="0.6" stopColor="#5a2e00" stopOpacity="0" />
        <stop offset="1" stopColor="#5a2e00" stopOpacity="0.4" />
      </linearGradient>
    </>
  );
}

// casco do tanque: parede de inox com o interior aparecendo, como num desenho em corte
function Casco({ id, externo, interno }: { id: string; externo: string; interno: string }) {
  return (
    <>
      <path d={externo} fill={`url(#${id}-inox)`} stroke="#8a7d6a" strokeWidth="0.8" />
      <path d={interno} fill={`url(#${id}-dentro)`} />
    </>
  );
}

// manômetro: mostrador com um ponteiro que treme um pouco
function Manometro({ x, y, angulo }: { x: number; y: number; angulo: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="7" fill="#fffdf8" stroke="#8a7d6a" strokeWidth="1.2" />
      <path d={`M${x - 4.5} ${y + 2.5} A5 5 0 1 1 ${x + 4.5} ${y + 2.5}`} fill="none" stroke="#d9cfbf" strokeWidth="1" />
      <g transform={`rotate(${angulo} ${x} ${y})`}>
        <path
          d={`M${x} ${y} V${y - 5.2}`}
          stroke="#c0392b"
          strokeWidth="1.1"
          strokeLinecap="round"
          className="ponteiro"
          style={{ transformOrigin: `${x}px ${y}px` }}
        />
      </g>
      <circle cx={x} cy={y} r="1.2" fill="#3a2e22" />
    </g>
  );
}

// brassagem: a tina aquece o mosto no fogo, o misturador gira e o vapor sai pela chaminé
function Brassagem({ id }: { id: string }) {
  const externo = "M40 58 Q40 38 100 36 Q160 38 160 58 V98 Q160 110 144 110 H56 Q40 110 40 98 Z";
  const interno = "M43.5 58 Q44 41.5 100 39.5 Q156 41.5 156.5 58 V98 Q156.5 106.5 144 106.5 H56 Q43.5 106.5 43.5 98 Z";
  return (
    <>
      <defs>
        <Metais id={id} />
        <clipPath id={`${id}-recorte`}>
          <path d={interno} />
        </clipPath>
        <linearGradient id={`${id}-mosto`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c97a2a" />
          <stop offset="1" stopColor="#7d3d0c" />
        </linearGradient>
        <linearGradient id={`${id}-fogo`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff6a00" />
          <stop offset="0.6" stopColor="#ffb21f" />
          <stop offset="1" stopColor="#fff1a8" />
        </linearGradient>
      </defs>

      {/* chaminé e vapor saindo */}
      <rect x="61" y="16" width="12" height="28" fill={`url(#${id}-inox)`} stroke="#8a7d6a" strokeWidth="0.8" />
      <rect x="59" y="14" width="16" height="4" rx="1" fill="#b4652a" />
      {[0, 0.9, 1.8].map((atraso, i) => (
        <circle key={atraso} cx={64 + i * 3} cy="11" r="6" fill="#d8d0c4" className="vapor-svg" style={{ animationDelay: `${atraso}s` }} />
      ))}

      {/* pernas e queimador */}
      <path d="M54 108 L50 124 M146 108 L150 124" stroke="#8a7d6a" strokeWidth="3" strokeLinecap="round" />
      <rect x="62" y="121" width="76" height="3" rx="1.5" fill="#5d5248" />
      {[68, 79, 90, 101, 112, 123, 132].map((x, i) => (
        <path
          key={x}
          d={`M${x} 121 c-3.5 -3 -3.5 -7 0 -10 c3.5 3 3.5 7 0 10Z`}
          fill={`url(#${id}-fogo)`}
          className="chama-svg"
          style={{ animationDelay: `${(i % 3) * 0.12}s` }}
        />
      ))}

      <Casco id={id} externo={externo} interno={interno} />
      <g clipPath={`url(#${id}-recorte)`}>
        <Onda y={66} altura={2.4} cor={`url(#${id}-mosto)`} duracao={0.9} />
        <rect x="40" y="60" width="120" height="50" fill={`url(#${id}-volume)`} />
        <Bolhas lista={[[60, 104, 1.6, 1.4, 0], [78, 106, 2, 1.7, 0.5], [118, 104, 1.5, 1.3, 0.2], [134, 106, 2, 1.6, 0.9], [92, 105, 1.2, 1.2, 0.7]]} altura={38} />
      </g>

      {/* motor e misturador: o eixo desce até a pá, que gira */}
      <rect x="91" y="22" width="18" height="14" rx="2.5" fill="#5d5248" />
      <path d="M94 26h12M94 29h12M94 32h12" stroke="#857868" strokeWidth="1" />
      <rect x="99" y="36" width="2.4" height="62" fill="#9c907e" />
      <rect x="82" y="94" width="36" height="5" rx="2.5" fill="#857868" className="pa-svg" />

      {/* reflexo na parede, aro de cobre e manômetro */}
      <path d="M50 60 Q51 46 70 42" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M40 58 Q40 38 100 36 Q160 38 160 58" fill="none" stroke="#b4652a" strokeWidth="1.6" />
      <path d="M160 70 H164" stroke="#8a7d6a" strokeWidth="2" />
      <Manometro x={170} y={70} angulo={50} />
    </>
  );
}

// fermentação: tanque cilindrocônico; o fermento faz espuma e o gás sai pelo airlock
function Fermentacao({ id }: { id: string }) {
  const externo = "M70 30 Q70 14 100 12 Q130 14 130 30 V84 L106 104 H94 L70 84 Z";
  const interno = "M73.5 30 Q74 17.5 100 15.5 Q126 17.5 126.5 30 V82.5 L104.8 100.5 H95.2 L73.5 82.5 Z";
  return (
    <>
      <defs>
        <Metais id={id} />
        <clipPath id={`${id}-recorte`}>
          <path d={interno} />
        </clipPath>
        <linearGradient id={`${id}-cerveja`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2c96a" />
          <stop offset="1" stopColor="#c88a24" />
        </linearGradient>
      </defs>

      {/* pernas e válvula de saída no fundo do cone */}
      <path d="M74 82 L64 124 M126 82 L136 124 M100 104 V113" stroke="#8a7d6a" strokeWidth="3" strokeLinecap="round" />
      <rect x="94" y="110" width="12" height="6" rx="1.5" fill="#b4652a" />
      <path d="M100 110 L108 105" stroke="#5d5248" strokeWidth="1.6" strokeLinecap="round" />

      {/* airlock no topo: a bolha de gás passa pela água */}
      <rect x="98.8" y="7" width="2.4" height="6" fill="#9c907e" />
      <rect x="95" y="-3" width="10" height="11" rx="3" fill="#eaf4f7" stroke="#8a9ba2" strokeWidth="0.8" />
      <rect x="96" y="2.5" width="8" height="4.5" rx="2" fill="#bfe0ea" />
      <circle cx="100" cy="6" r="1.6" fill="#fff" className="bolha-airlock" />

      <Casco id={id} externo={externo} interno={interno} />
      <g clipPath={`url(#${id}-recorte)`}>
        <Onda y={42} altura={1.5} cor={`url(#${id}-cerveja)`} duracao={2.2} />
        {/* líquido turvo: o fermento está em suspensão */}
        <ellipse cx="100" cy="68" rx="22" ry="18" fill="#fff3d0" opacity="0.25" />
        <rect x="70" y="40" width="60" height="70" fill={`url(#${id}-volume)`} />
        <Bolhas
          lista={[[82, 92, 1.3, 1.5, 0], [90, 98, 1.8, 1.9, 0.4], [100, 99, 1.2, 1.3, 0.9], [108, 96, 1.6, 1.7, 0.2], [116, 90, 1.2, 1.4, 1.1], [95, 99, 1, 1.2, 0.6], [104, 99, 1.4, 1.6, 1.3]]}
          altura={56}
        />
        {/* espuma grossa do fermento (krausen) balançando */}
        <g className="krausen-svg">
          <rect x="66" y="36" width="70" height="7" fill="#f4e4bb" />
          {[70, 76, 82, 88, 94, 100, 106, 112, 118, 124, 130].map((x, i) => (
            <circle key={x} cx={x} cy={36 + (i % 2)} r={3.2 + (i % 3) * 0.6} fill="#fffaf0" />
          ))}
        </g>
      </g>
      <path d="M78 32 Q79 22 92 18" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M70 30 Q70 14 100 12 Q130 14 130 30" fill="none" stroke="#b4652a" strokeWidth="1.4" />
      <path d="M130 44 H136" stroke="#8a7d6a" strokeWidth="2" />
      <Manometro x={142} y={44} angulo={-10} />
    </>
  );
}

// maturação: tanque gelado; o líquido de resfriamento corre na jaqueta e o fermento decanta
function Maturacao({ id }: { id: string }) {
  const externo = "M68 26 Q68 12 100 10 Q132 12 132 26 V100 Q132 110 100 112 Q68 110 68 100 Z";
  const interno = "M71.5 26 Q72 15.5 100 13.5 Q128 15.5 128.5 26 V100 Q128.5 107 100 108.5 Q71.5 107 71.5 100 Z";
  return (
    <>
      <defs>
        <Metais id={id} />
        <clipPath id={`${id}-recorte`}>
          <path d={interno} />
        </clipPath>
        <clipPath id={`${id}-casco`}>
          <path d={externo} />
        </clipPath>
        <linearGradient id={`${id}-cerveja`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde28e" />
          <stop offset="1" stopColor="#dc9c2a" />
        </linearGradient>
      </defs>

      <path d="M76 106 L72 124 M124 106 L128 124 M100 112 V124" stroke="#8a7d6a" strokeWidth="3" strokeLinecap="round" />

      <Casco id={id} externo={externo} interno={interno} />
      <g clipPath={`url(#${id}-recorte)`}>
        <Onda y={34} altura={0.8} cor={`url(#${id}-cerveja)`} duracao={4} />
        <rect x="68" y="30" width="64" height="82" fill={`url(#${id}-volume)`} />
        {/* cerveja límpida: um brilho no meio */}
        <rect x="90" y="36" width="5" height="68" fill="#fff" opacity="0.2" />
        {[78, 88, 99, 110, 120].map((x, i) => (
          <circle
            key={x}
            cx={x}
            cy="40"
            r="1"
            fill="#7a4a14"
            opacity="0.7"
            className="decanta"
            style={{ ["--altura" as string]: "62px", animationDuration: `${5 + (i % 3)}s`, animationDelay: `${i * 1.1}s` }}
          />
        ))}
        {/* fermento depositado no fundo */}
        <ellipse cx="100" cy="108" rx="26" ry="4" fill="#8a5a1c" opacity="0.45" />
      </g>

      {/* jaqueta de resfriamento: faixas geladas por cima do casco */}
      <g clipPath={`url(#${id}-casco)`}>
        {[38, 60, 82].map((y) => (
          <g key={y}>
            <rect x="66" y={y} width="68" height="10" fill="#cfe4f2" opacity="0.6" />
            <path d={`M66 ${y} H134 M66 ${y + 10} H134`} stroke="#9cc0da" strokeWidth="0.8" />
          </g>
        ))}
      </g>
      {/* cristais de gelo piscando */}
      {[[78, 42], [118, 64], [86, 86], [124, 40]].map(([x, y], i) => (
        <path
          key={i}
          d={`M${x} ${y - 3} V${y + 3} M${x - 3} ${y} H${x + 3}`}
          stroke="#fff"
          strokeWidth="1"
          strokeLinecap="round"
          className="cintilar"
          style={{ animationDelay: `${i * 0.6}s` }}
        />
      ))}

      {/* cano do líquido de resfriamento, com o fluxo correndo */}
      <path d="M132 43 H144 V87 H132" fill="none" stroke="#9cc0da" strokeWidth="4" strokeLinejoin="round" />
      <path d="M132 43 H144 V87 H132" fill="none" stroke="#4f8fbf" strokeWidth="1.6" strokeLinejoin="round" className="glicol" />

      <path d="M76 28 Q77 18 90 15" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.4" strokeLinecap="round" />
      <path d={externo} fill="none" stroke="#8fb3cf" strokeWidth="1.2" />
      <path d="M62 50 H68" stroke="#8a7d6a" strokeWidth="2" />
      <Manometro x={56} y={50} angulo={-60} />
    </>
  );
}

// garrafa desenhada a partir da boca (0, 0); tem 50 de altura
const GARRAFA = "M-3 0 h6 v13 c0 4 6.5 6 6.5 11 v23 a3 3 0 0 1 -3 3 h-13 a3 3 0 0 1 -3 -3 v-23 c0 -5 6.5 -7 6.5 -11 Z";
const PASSO = 65; // distância entre as garrafas na esteira
const BOCA = 62; // altura da boca da garrafa parada embaixo do bico

// envase: a esteira anda um passo e para; a garrafa embaixo do bico enche e a seguinte recebe a tampa
function Envase({ id }: { id: string }) {
  return (
    <>
      <defs>
        <Metais id={id} />
        <clipPath id={`${id}-garrafa`}>
          <path d={GARRAFA} />
        </clipPath>
        <clipPath id={`${id}-area`}>
          <rect x="0" y="0" width="200" height="130" />
        </clipPath>
      </defs>

      {/* estrutura da máquina: colunas, viga, tanque de enchimento e bico */}
      <rect x="14" y="4" width="5" height="108" fill={`url(#${id}-inox)`} />
      <rect x="181" y="4" width="5" height="108" fill={`url(#${id}-inox)`} />
      <rect x="10" y="4" width="180" height="8" rx="2" fill={`url(#${id}-inox)`} stroke="#8a7d6a" strokeWidth="0.6" />
      <rect x="82" y="12" width="36" height="22" rx="4" fill={`url(#${id}-inox)`} stroke="#8a7d6a" strokeWidth="0.6" />
      <rect x="87" y="17" width="26" height="12" rx="2" fill="#fffaf0" />
      <rect x="87" y="22" width="26" height="7" rx="1" fill="#e3a028" />
      <rect x="97.5" y="34" width="5" height="13" fill={`url(#${id}-inox)`} />
      <path d="M97.5 47 H102.5 L101 51 H99 Z" fill="#8a7d6a" />

      {/* jato de cerveja: sai do bico e entra na boca da garrafa, as duas em x = 100 */}
      <rect x="99" y="51" width="2" height={BOCA - 51 + 4} fill="#e9a72c" className="jato-garrafa" />

      {/* tampadora: desce sobre a garrafa seguinte */}
      <rect x={100 + PASSO - 1.5} y="12" width="3" height="22" fill="#9c907e" />
      <rect x={100 + PASSO - 7} y="32" width="14" height="10" rx="2" fill="#5d5248" className="tampar" />

      {/* garrafas: à esquerda vazias, no meio enchendo, à direita cheias e tampadas */}
      <g clipPath={`url(#${id}-area)`}>
        <g className="passo">
          {[-1, 0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${100 + i * PASSO} ${BOCA})`}>
              <path d={GARRAFA} fill="#6b3d12" opacity="0.28" />
              {i >= 0 && (
                <g clipPath={`url(#${id}-garrafa)`}>
                  <rect x="-10" y="9" width="20" height="41" fill="#c47a12" className={i === 0 ? "encher-garrafa" : undefined} />
                </g>
              )}
              <path d={GARRAFA} fill="none" stroke="#5a3410" strokeWidth="0.8" />
              <rect x="-6" y="22" width="1.6" height="22" rx="0.8" fill="#fff" opacity="0.55" />
              {i >= 1 && <rect x="-4" y="-2.5" width="8" height="3" rx="1" fill="#c9a227" className={i === 1 ? "tampa-nova" : undefined} />}
            </g>
          ))}
          {/* marcas da esteira: andam junto com as garrafas */}
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={-PASSO + i * 13} y="113.5" width="6.5" height="3.5" fill="#776a5d" />
          ))}
        </g>
      </g>
      <rect x="0" y="112" width="200" height="1.5" fill="#3f362e" />
      <rect x="0" y="117" width="200" height="4" fill="#5d5248" />
      {[10, 50, 90, 130, 170].map((x) => (
        <circle key={x} cx={x} cy="124" r="3.5" fill="#857868" stroke="#5d5248" strokeWidth="1" />
      ))}
    </>
  );
}

const DESENHOS: Record<string, (props: { id: string }) => React.ReactNode> = { Brassagem, Fermentacao, Maturacao, Envase };

function Tanque({ etapa, temperatura, selecionado, aoClicar }: {
  etapa: string;
  temperatura?: number;
  selecionado: boolean;
  aoClicar: () => void;
}) {
  const [minimo, maximo] = FAIXA_TEMPERATURA[etapa];
  // cada desenho precisa de ids próprios para os gradientes
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const Desenho = DESENHOS[etapa];

  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-pressed={selecionado}
      className={`group flex min-w-0 flex-1 flex-col gap-2 rounded-xl lg:h-full lg:min-h-0 lg:justify-center p-2 text-left transition sm:p-3 hover:bg-[var(--linha-hover)] ${
        selecionado ? "bg-[var(--linha-hover)] ring-2 ring-cerveja" : ""
      }`}
    >
      {/* no celular o nome fica em cima e a temperatura embaixo, para o nome caber inteiro */}
      <span className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <span className="flex min-w-0 max-w-full items-center gap-2 text-sm font-medium">
          {/* o ícone some quando o espaço é curto; o desenho já mostra a etapa */}
          <span className="text-destaque max-2xl:lg:hidden">
            <IconeEtapa etapa={etapa} />
          </span>
          <span className="truncate">{nome(etapa)}</span>
        </span>
        <span className="font-titulo text-xl font-semibold tabular-nums 2xl:text-2xl">
          {temperatura === undefined ? "—" : `${numero(temperatura, 1)}°`}
        </span>
      </span>

      <svg viewBox="0 0 200 130" overflow="visible" className="desenho transition-transform group-hover:-translate-y-1" aria-hidden>
        <Desenho id={`d${id}`} />
      </svg>

      {temperatura !== undefined && (
        <Faixa valor={temperatura} minimo={minimo} maximo={maximo} de={minimo - 10} ate={maximo + 10} unidade="°C" casas={0} />
      )}
    </button>
  );
}

// as quatro etapas ligadas por canos; clicar num tanque filtra o painel pela etapa
export function LinhaProducao({ temperaturas, etapaSelecionada, aoEscolher }: Props) {
  return (
    <div className="linha-compacta grid grid-cols-2 gap-1 sm:gap-2 lg:flex lg:items-center lg:gap-0 lg:min-h-0 lg:flex-1">
      {ETAPAS.map((etapa, i) => (
        <Fragment key={etapa}>
          {i > 0 && <div className="cano hidden w-8 shrink-0 lg:block" aria-hidden />}
          <Tanque
            etapa={etapa}
            temperatura={temperaturas[etapa]}
            selecionado={etapaSelecionada === etapa}
            aoClicar={() => aoEscolher(etapaSelecionada === etapa ? "" : etapa)}
          />
        </Fragment>
      ))}
    </div>
  );
}
