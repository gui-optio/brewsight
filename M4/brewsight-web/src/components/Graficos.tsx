"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Indicadores } from "@/lib/api";
import { COR_STATUS, ETAPAS, ICONE_STATUS, STATUS, nome, numero } from "@/lib/formato";

const EIXO = { fill: "var(--texto-2)", fontSize: 12 };

const DICA = {
  contentStyle: {
    background: "var(--superficie)",
    border: "1px solid var(--borda)",
    borderRadius: 8,
    fontSize: 13,
  },
  labelStyle: { color: "var(--texto)", fontWeight: 500 },
  itemStyle: { color: "var(--texto-2)" },
  cursor: { fill: "var(--borda)", opacity: 0.4 },
};

export function GraficoStatus({ dados }: { dados: Indicadores }) {
  const linhas = STATUS.map((status) => {
    const quantidade = dados.leiturasPorStatus[status] ?? 0;
    const percentual = dados.totalLeituras ? (quantidade * 100) / dados.totalLeituras : 0;
    return {
      status,
      rotulo: `${ICONE_STATUS[status]} ${nome(status)}`,
      quantidade,
      texto: `${numero(quantidade)} (${numero(percentual, 1)}%)`,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={linhas} layout="vertical" margin={{ top: 4, right: 96, bottom: 4, left: 8 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="rotulo"
          width={104}
          tick={EIXO}
          tickLine={false}
          axisLine={{ stroke: "var(--borda)" }}
        />
        <Tooltip {...DICA} formatter={(valor) => [numero(Number(valor)), "Leituras"]} />
        <Bar
          dataKey="quantidade"
          barSize={24}
          radius={[0, 4, 4, 0]}
          isAnimationActive={false}
          // poucas reprovadas viram uma barra invisível; o valor exato fica no rótulo
          minPointSize={(valor) => (Number(valor) > 0 ? 4 : 0)}
        >
          {linhas.map((linha) => (
            <Cell key={linha.status} fill={COR_STATUS[linha.status]} />
          ))}
          <LabelList dataKey="texto" position="right" fill="var(--texto)" fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function GraficoTemperatura({ dados }: { dados: Indicadores }) {
  const linhas = ETAPAS.filter((etapa) => etapa in dados.temperaturaMediaPorEtapa).map((etapa) => ({
    etapa: nome(etapa),
    temperatura: dados.temperaturaMediaPorEtapa[etapa],
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={linhas} margin={{ top: 20, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--borda)" />
        <XAxis
          dataKey="etapa"
          interval={0}
          tick={EIXO}
          tickLine={false}
          axisLine={{ stroke: "var(--borda)" }}
        />
        <YAxis tick={EIXO} tickLine={false} axisLine={false} width={32} unit="°" />
        <Tooltip {...DICA} formatter={(valor) => [`${numero(Number(valor), 2)} °C`, "Média"]} />
        <Bar
          dataKey="temperatura"
          fill="var(--serie-1)"
          barSize={24}
          radius={[4, 4, 0, 0]}
          isAnimationActive={false}
        >
          <LabelList
            dataKey="temperatura"
            position="top"
            fill="var(--texto)"
            fontSize={12}
            formatter={(valor) => numero(Number(valor), 1)}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
