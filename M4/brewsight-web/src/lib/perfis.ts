// perfis de acesso e o que cada um pode fazer: são as mesmas regras do SecurityConfig.java da API.
// esconder botão na tela é só conveniência; quem bloqueia de verdade é a API

export type Usuario = { id: number; nome: string; email: string; perfil: string; ativo: boolean };

export const PERFIS = [
  { nome: "Operacional", curto: "Oper.", cor: "var(--zona-ideal)" },
  { nome: "Gestor", curto: "Gestor", cor: "var(--cerveja)" },
  { nome: "Administrador", curto: "Admin.", cor: "var(--cobre)" },
];

export const ACOES = [
  { texto: "Ver painel e leituras", perfis: ["Operacional", "Gestor", "Administrador"] },
  { texto: "Exportar CSV", perfis: ["Gestor", "Administrador"] },
  { texto: "Cuidar dos usuários", perfis: ["Administrador"] },
];

export const corDoPerfil = (perfil: string) => PERFIS.find((p) => p.nome === perfil)?.cor ?? "var(--borda)";
