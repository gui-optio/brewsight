// estilos dos botões, para todas as telas ficarem iguais

// botão principal: cor de cerveja com brilho em cima e sombra âmbar
export const BOTAO_PRINCIPAL =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-linear-to-b from-cerveja-clara to-cerveja px-4 text-sm font-semibold text-malte ring-1 ring-cerveja-escura/35 shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_6px_16px_-6px_rgb(184_106_12/0.7)] transition hover:-translate-y-px hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_10px_20px_-6px_rgb(184_106_12/0.8)] active:translate-y-0 active:shadow-[inset_0_2px_4px_rgb(28_19_10/0.2)] disabled:pointer-events-none disabled:opacity-50";

// botão secundário: fundo claro com borda, para Cancelar e afins
export const BOTAO_SECUNDARIO =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-borda bg-superficie px-4 text-sm font-semibold text-texto-2 transition hover:border-cerveja hover:bg-espuma hover:text-texto disabled:pointer-events-none disabled:opacity-50";

// botão pequeno das linhas de tabela
export const BOTAO_PEQUENO =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-borda bg-superficie px-3 text-xs font-semibold text-texto-2 shadow-[0_1px_2px_rgb(28_19_10/0.06)] transition hover:border-cerveja hover:bg-espuma hover:text-texto disabled:cursor-not-allowed disabled:opacity-40";

// botão de ação que não tem volta, como excluir
export const BOTAO_PERIGO =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-status-critico px-4 text-sm font-semibold text-white ring-1 ring-black/10 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_16px_-6px_rgb(208_59_59/0.7)] transition hover:-translate-y-px hover:brightness-105 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50";
