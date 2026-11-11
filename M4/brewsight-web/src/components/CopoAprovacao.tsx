"use client";

import { useId } from "react";
import { useContagem } from "@/lib/contagem";
import { numero } from "@/lib/formato";

// caneca de chope: corpo largo de vidro grosso, alça do lado e fundo pesado
const INTERNO = "M19 16 H109 V152 Q109 158 103 158 H25 Q19 158 19 152 Z";
const EXTERNO = "M15 14 H113 V168 Q113 176 105 176 H23 Q15 176 15 168 Z";
const ALCA = "M113 42 C144 42 147 52 147 90 C147 128 144 138 113 138";

// gotas de condensação no lado de fora da caneca
const GOTAS = [
  [32, 70, 1.8], [40, 104, 1.3], [30, 132, 1.5], [58, 146, 1.2], [92, 64, 1.5], [98, 100, 1.1], [84, 128, 1.6], [70, 86, 1],
];

// colunas de gás saindo do fundo
const GAS = [
  [44, 2, 0], [44, 1.5, 1], [64, 2.2, 0.4], [64, 1.6, 1.5], [64, 1.3, 2.4], [84, 1.8, 0.8], [84, 1.4, 2], [54, 1.2, 2.9], [76, 1.3, 3.3],
];

// o percentual de leituras aprovadas aparece como uma caneca enchendo
export function CopoAprovacao({ percentual }: { percentual: number }) {
  const mostrado = useContagem(percentual);
  const id = useId();
  // o líquido vai do fundo (y=158) até perto da boca (y=36), deixando lugar para a espuma
  const superficie = 158 - (122 * mostrado) / 100;

  return (
    <div className="flex items-center gap-4 sm:gap-6">
      <svg
        viewBox="0 0 160 186"
        className="h-40 w-auto shrink-0 drop-shadow-[0_8px_10px_rgb(120_70_10/0.18)] min-[400px]:h-44 sm:h-52 lg:h-[clamp(9.5rem,28vh,18rem)]"
        role="img"
        aria-label={`Caneca ${numero(percentual, 1)}% cheia`}
      >
        <defs>
          <clipPath id={`${id}-copo`}>
            <path d={INTERNO} />
          </clipPath>
          <clipPath id={`${id}-liquido`}>
            <rect x="0" y={superficie} width="160" height={186 - superficie} />
          </clipPath>
          <linearGradient id={`${id}-cerveja`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbd56a" />
            <stop offset="0.35" stopColor="#efb137" />
            <stop offset="0.75" stopColor="#d58a15" />
            <stop offset="1" stopColor="#b0650a" />
          </linearGradient>
          {/* bordas do líquido mais escuras e meio mais claro: dá volume à caneca */}
          <linearGradient id={`${id}-volume`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7a3f00" stopOpacity="0.4" />
            <stop offset="0.25" stopColor="#7a3f00" stopOpacity="0" />
            <stop offset="0.75" stopColor="#7a3f00" stopOpacity="0" />
            <stop offset="1" stopColor="#7a3f00" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id={`${id}-espuma`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffdf7" />
            <stop offset="1" stopColor="#f3e2b8" />
          </linearGradient>
          <linearGradient id={`${id}-vidro`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#efe6d6" stopOpacity="0.9" />
            <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#e6dac4" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* alça de vidro: contorno fino, corpo claro e um reflexo */}
        <path d={ALCA} fill="none" stroke="#6b5137" strokeOpacity="0.45" strokeWidth="10" strokeLinecap="round" />
        <path d={ALCA} fill="none" stroke="#f7f0e2" strokeWidth="8" strokeLinecap="round" />
        <path d={ALCA} fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="1.6" strokeLinecap="round" transform="translate(-1.5 -1)" />

        {/* vidro: parede fina e fundo grosso */}
        <path d={EXTERNO} fill={`url(#${id}-vidro)`} />
        {/* a cerveja aparece amarelada através do fundo grosso */}
        {mostrado > 0 && <rect x="19" y="158" width="90" height="16" rx="6" fill="#f0bd52" opacity="0.35" />}
        {/* parte vazia da caneca */}
        <path d={INTERNO} fill="#efe8db" />

        <g clipPath={`url(#${id}-copo)`}>
          {/* cerveja */}
          <rect x="0" y={superficie} width="160" height={186 - superficie} fill={`url(#${id}-cerveja)`} />
          <rect x="0" y={superficie} width="160" height={186 - superficie} fill={`url(#${id}-volume)`} />

          {/* gás subindo, só dentro do líquido */}
          <g clipPath={`url(#${id}-liquido)`}>
            {GAS.map(([x, r, atraso], i) => (
              <circle
                key={i}
                cx={x}
                cy="156"
                r={r}
                fill="#fff6dc"
                opacity="0.8"
                style={{ animation: `subir-copo ${3 + (i % 3) * 0.6}s ease-in ${atraso}s infinite` }}
              />
            ))}
          </g>

          {/* colarinho: espuma com a borda de cima em bolhas */}
          <rect x="0" y={superficie - 14} width="160" height="16" fill={`url(#${id}-espuma)`} />
          {[20, 27, 35, 42, 50, 57, 65, 73, 80, 88, 95, 103, 109].map((x, i) => (
            <circle key={x} cx={x} cy={superficie - 14 + ((i * 5) % 3)} r={3.5 + ((i * 7) % 4) * 0.8} fill="#fffdf7" />
          ))}
          <rect x="0" y={superficie + 1} width="160" height="3" fill="#fff3cf" opacity="0.6" />
        </g>

        {/* gomos da caneca: faixas de luz no vidro */}
        <rect x="26" y="18" width="5" height="138" rx="2.5" fill="#fff" opacity="0.35" />
        <rect x="34" y="18" width="1.5" height="138" rx="0.75" fill="#fff" opacity="0.3" />
        <rect x="99" y="18" width="3" height="138" rx="1.5" fill="#fff" opacity="0.18" />
        {/* sombra suave nas laterais: o vidro é redondo */}
        <rect x="15" y="14" width="5" height="160" fill="#6b5137" opacity="0.08" />
        <rect x="108" y="14" width="5" height="160" fill="#6b5137" opacity="0.1" />

        {/* gotas de condensação, só onde tem cerveja gelada */}
        {GOTAS.filter(([, y]) => y > superficie).map(([x, y, r], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 1.3} fill="#fff" opacity="0.45" />
            <circle cx={x - r * 0.3} cy={y - r * 0.4} r={r * 0.35} fill="#fff" opacity="0.9" />
          </g>
        ))}

        {/* contorno do vidro e da boca */}
        <path d={EXTERNO} fill="none" stroke="#6b5137" strokeOpacity="0.5" strokeWidth="1" strokeLinejoin="round" />
        <path d={INTERNO} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="0.8" />
        <path d="M15 14 H113" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <path d="M15 14 H113" stroke="#6b5137" strokeOpacity="0.35" strokeWidth="0.6" transform="translate(0 -1)" />
      </svg>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-destaque">Aprovação</p>
        <p className="mt-1 font-titulo text-4xl font-semibold tabular-nums min-[400px]:text-5xl sm:text-6xl lg:text-4xl xl:text-5xl 2xl:text-6xl">
          {numero(mostrado, 1)}
          <span className="text-3xl">%</span>
        </p>
        <p className="mt-2 max-w-48 text-sm text-texto-2">das leituras saíram aprovadas no controle de qualidade</p>
      </div>
    </div>
  );
}
