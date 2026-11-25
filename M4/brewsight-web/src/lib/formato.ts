// o banco guarda os nomes sem acento; a tela mostra escritos corretamente
const NOMES: Record<string, string> = {
  Fermentacao: "Fermentação",
  Maturacao: "Maturação",
  Observacao: "Observação",
  Manha: "Manhã",
};

export const nome = (valor: string) => NOMES[valor] ?? valor;

// ordem real do processo, para os gráficos não dependerem da ordem da API
export const ETAPAS = ["Brassagem", "Fermentacao", "Maturacao", "Envase"];

export const STATUS = ["Aprovado", "Observacao", "Reprovado"];

export const COR_STATUS: Record<string, string> = {
  Aprovado: "var(--status-bom)",
  Observacao: "var(--status-atencao)",
  Reprovado: "var(--status-critico)",
};

export const ICONE_STATUS: Record<string, string> = {
  Aprovado: "✓",
  Observacao: "!",
  Reprovado: "✕",
};

// a API descreve o desvio em texto; o começo da mensagem diz qual medição saiu do limite
const INICIO_DO_ALARME = {
  temperaturaC: "Temperatura",
  oxigenioPpm: "Oxigênio",
  conformidadePct: "Conformidade",
};

export type CampoComLimite = keyof typeof INICIO_DO_ALARME;

export const temDesvio = (alarmes: string[], campo: CampoComLimite) =>
  alarmes.some((alarme) => alarme.startsWith(INICIO_DO_ALARME[campo]));

// a API usa ponto decimal nas mensagens: "1.25 ppm" -> "1,25 ppm"
export const textoAlarme = (alarme: string) => alarme.replace(/(\d)\.(\d)/g, "$1,$2");

export const numero = (valor: number, casas = 0) =>
  valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

// "2026-05-16T03:30:00" -> "16/05/2026 03:30", sem passar por fuso horário
export function dataHora(valor: string) {
  const [data, hora] = valor.split("T");
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano} ${hora.slice(0, 5)}`;
}

// limites usados na tela: são as mesmas regras do AlarmeService da API
export const FAIXA_TEMPERATURA: Record<string, [number, number]> = {
  Brassagem: [60, 72],
  Fermentacao: [8, 15],
  Maturacao: [0, 6],
  Envase: [0, 8],
};
export const OXIGENIO_MAXIMO = 1.25;
export const CONFORMIDADE_MINIMA = 90;

export const NOMES_MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

// o dataset tem leituras de fevereiro a maio de 2026; o calendário vai de fevereiro até o mês atual
export const temLeituras = (ano: number, mes: number) => ano === 2026 && mes >= 1 && mes <= 4;

export type Mes = { ano: number; mes: number };

export function mesesAteHoje(): Mes[] {
  const hoje = new Date();
  const lista: Mes[] = [];
  let ano = 2026;
  let mes = 1; // começa em fevereiro (o mês 0 é janeiro)
  while (ano * 12 + mes <= hoje.getFullYear() * 12 + hoje.getMonth()) {
    lista.push({ ano, mes });
    mes++;
    if (mes === 12) {
      mes = 0;
      ano++;
    }
  }
  return lista;
}

// primeiro e último dia do mês, no formato que a API recebe (aaaa-mm-dd)
export function intervaloDoMes({ ano, mes }: Mes) {
  const mm = String(mes + 1).padStart(2, "0");
  const ultimoDia = new Date(ano, mes + 1, 0).getDate();
  return { inicio: `${ano}-${mm}-01`, fim: `${ano}-${mm}-${ultimoDia}` };
}

// as iniciais do selo do usuário: primeiro nome + último sobrenome, em maiúsculas.
// "Gabriel Gestor" -> "GG"; "maria da silva souza" -> "MS"; só "Teste" -> "T".
// "da", "de", "dos" e afins não contam como sobrenome
const LIGACOES = ["da", "das", "de", "do", "dos", "e"];
export function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter((p) => !LIGACOES.includes(p.toLowerCase()));
  if (partes.length === 0 || partes[0] === "") return "?";
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}
