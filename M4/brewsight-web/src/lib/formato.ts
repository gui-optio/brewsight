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
