import { montarUrl, type Filtro } from "@/lib/api";
import { cabecalhoDeAcesso, encerrarSessao } from "@/lib/sessao";

// a API monta o arquivo; aqui só baixamos
export async function exportarLeituras(filtro: Filtro) {
  const resposta = await fetch(montarUrl("/api/leituras/exportar", filtro), {
    headers: cabecalhoDeAcesso(),
  });
  if (resposta.status === 401) encerrarSessao();
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status}`);

  const endereco = URL.createObjectURL(await resposta.blob());
  const link = document.createElement("a");
  link.href = endereco;
  link.download = "leituras-brewsight.csv";
  link.click();
  URL.revokeObjectURL(endereco);
}
