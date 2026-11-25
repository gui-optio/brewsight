"use client";

import { useEffect, useState } from "react";
import { cabecalhoDeAcesso, encerrarSessao } from "@/lib/sessao";

// em produção aponta para a API na EC2; em desenvolvimento fica vazio e o Next repassa /api
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

export type Indicadores = {
  totalLeituras: number;
  leiturasPorStatus: Record<string, number>;
  percentualAprovado: number;
  temperaturaMediaPorEtapa: Record<string, number>;
  leiturasComAlarme: number;
};

export type Leitura = {
  id: number;
  dataHora: string;
  etapa: string;
  turno: string;
  status: string;
  temperaturaC: number;
  pressaoBar: number;
  densidadeGMl: number;
  oxigenioPpm: number;
  ph: number;
  tempoProcessoH: number;
  atenuacaoPct: number;
  conformidadePct: number;
  alarmes: string[];
};

export type Pagina<T> = {
  content: T[];
  page: { size: number; number: number; totalElements: number; totalPages: number };
};

export type Filtro = { etapa: string; inicio: string; fim: string };

export const FILTRO_VAZIO: Filtro = { etapa: "", inicio: "", fim: "" };

export function montarUrl(caminho: string, parametros: Record<string, string | number>) {
  const busca = new URLSearchParams();
  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor !== "") busca.set(chave, String(valor));
  }
  const texto = busca.toString();
  return `${BASE}${caminho}${texto ? `?${texto}` : ""}`;
}

type Resultado<T> = { url: string; dados?: T; erro?: string; status?: number };

// busca a url sempre que ela muda. Mantém os dados anteriores na tela enquanto
// a nova resposta não chega, para os gráficos não piscarem ao trocar o filtro.
export function useApi<T>(url: string) {
  const [resultado, setResultado] = useState<Resultado<T> | null>(null);
  // muda quando a tela pede para buscar de novo (depois de salvar um cadastro, por exemplo)
  const [vez, setVez] = useState(0);

  useEffect(() => {
    const controle = new AbortController();

    fetch(url, { signal: controle.signal, headers: cabecalhoDeAcesso() })
      .then(async (resposta) => {
        // token vencido ou inválido: volta para o login
        if (resposta.status === 401) encerrarSessao();
        if (!resposta.ok) {
          setResultado({ url, erro: `A API respondeu ${resposta.status}`, status: resposta.status });
          return;
        }
        setResultado({ url, dados: (await resposta.json()) as T });
      })
      .catch((erro: Error) => {
        if (erro.name === "AbortError") return;
        setResultado({ url, erro: erro.message });
      });

    return () => controle.abort();
  }, [url, vez]);

  return {
    dados: resultado?.dados,
    erro: resultado?.url === url ? resultado.erro : undefined,
    status: resultado?.url === url ? resultado.status : undefined,
    carregando: resultado?.url !== url,
    recarregar: () => setVez((v) => v + 1),
  };
}

// envia dados para a API (cadastro e edição). Se a API recusar, o erro traz a mensagem dela
export async function enviar<T>(caminho: string, metodo: "POST" | "PUT" | "DELETE", corpo?: unknown): Promise<T> {
  const resposta = await fetch(montarUrl(caminho, {}), {
    method: metodo,
    headers: { ...cabecalhoDeAcesso(), "Content-Type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  if (resposta.status === 401) encerrarSessao();
  if (!resposta.ok) {
    const dados = (await resposta.json().catch(() => ({}))) as { erro?: string };
    throw new Error(dados.erro ?? `A API respondeu ${resposta.status}`);
  }
  // a exclusão responde 204, sem corpo
  return (resposta.status === 204 ? undefined : await resposta.json()) as T;
}
