import { montarUrl, type Filtro, type Leitura, type Pagina } from "@/lib/api";
import { dataHora, nome, textoAlarme } from "@/lib/formato";

// a API limita o tamanho da página, então a exportação percorre as páginas
const TAMANHO = 1000;

const CABECALHO = [
  "ID",
  "Data e hora",
  "Etapa",
  "Turno",
  "Status",
  "Temperatura (°C)",
  "Pressão (bar)",
  "Densidade (g/mL)",
  "Oxigênio (ppm)",
  "pH",
  "Tempo de processo (h)",
  "Atenuação (%)",
  "Conformidade (%)",
  "Alarmes",
];

async function buscarTodas(filtro: Filtro) {
  const leituras: Leitura[] = [];
  let pagina = 0;
  let totalPaginas = 1;

  while (pagina < totalPaginas) {
    const url = montarUrl("/api/leituras", { ...filtro, page: pagina, size: TAMANHO });
    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status}`);
    const dados = (await resposta.json()) as Pagina<Leitura>;
    leituras.push(...dados.content);
    totalPaginas = dados.page.totalPages;
    pagina++;
  }
  return leituras;
}

// ponto e vírgula e vírgula decimal: é o que o Excel em português abre em colunas
const decimal = (valor: number) => String(valor).replace(".", ",");
const texto = (valor: string) => `"${valor.replaceAll('"', '""')}"`;

function linha(l: Leitura) {
  return [
    l.id,
    dataHora(l.dataHora),
    nome(l.etapa),
    nome(l.turno),
    nome(l.status),
    decimal(l.temperaturaC),
    decimal(l.pressaoBar),
    decimal(l.densidadeGMl),
    decimal(l.oxigenioPpm),
    decimal(l.ph),
    decimal(l.tempoProcessoH),
    decimal(l.atenuacaoPct),
    decimal(l.conformidadePct),
    texto(l.alarmes.map(textoAlarme).join(" | ")),
  ].join(";");
}

export async function exportarLeituras(filtro: Filtro) {
  const leituras = await buscarTodas(filtro);
  const conteudo = [CABECALHO.join(";"), ...leituras.map(linha)].join("\r\n");

  // o ﻿ avisa o Excel que o arquivo é UTF-8, senão os acentos quebram
  const arquivo = new Blob(["﻿", conteudo], { type: "text/csv;charset=utf-8" });
  const endereco = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  link.href = endereco;
  link.download = "leituras-brewsight.csv";
  link.click();
  URL.revokeObjectURL(endereco);
}
