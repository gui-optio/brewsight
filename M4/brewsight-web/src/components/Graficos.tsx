"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Indicadores } from "@/lib/api";
import { COR_STATUS, ICONE_STATUS, STATUS, nome, numero } from "@/lib/formato";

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

export function GraficoStatus({ dados, altura = 200 }: { dados: Indicadores; altura?: number | `${number}%` }) {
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
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={linhas} layout="vertical" margin={{ top: 4, right: 96, bottom: 4, left: 8 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="rotulo"
          width={104}
          // mostra os três rótulos mesmo quando o gráfico fica baixo
          interval={0}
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
