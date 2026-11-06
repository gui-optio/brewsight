"use client";

import { useSyncExternalStore } from "react";

export type Sessao = { token: string; nome: string; perfil: string; expiraEm: string };

const CHAVE = "brewsight.sessao";

// undefined = ainda não leu o navegador; null = ninguém logado
let atual: Sessao | null | undefined;
const ouvintes = new Set<() => void>();

// sessionStorage some ao fechar a aba: o login não fica guardado no computador
function lerDoNavegador(): Sessao | null {
  try {
    const salva = sessionStorage.getItem(CHAVE);
    if (!salva) return null;
    const sessao = JSON.parse(salva) as Sessao;
    return new Date(sessao.expiraEm) > new Date() ? sessao : null;
  } catch {
    return null;
  }
}

function trocar(nova: Sessao | null) {
  atual = nova;
  try {
    if (nova) sessionStorage.setItem(CHAVE, JSON.stringify(nova));
    else sessionStorage.removeItem(CHAVE);
  } catch {
    // sem acesso ao armazenamento, a sessão dura só até recarregar a página
  }
  ouvintes.forEach((avisar) => avisar());
}

export const iniciarSessao = (sessao: Sessao) => trocar(sessao);
export const encerrarSessao = () => trocar(null);

function sessaoAtual() {
  if (atual === undefined) atual = lerDoNavegador();
  return atual;
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export function useSessao() {
  return useSyncExternalStore(assinar, sessaoAtual, () => undefined);
}

export function cabecalhoDeAcesso(): Record<string, string> {
  const sessao = sessaoAtual();
  return sessao ? { Authorization: `Bearer ${sessao.token}` } : {};
}

// esconder aqui é só conveniência: quem bloqueia de verdade é a API
export const podeExportar = (perfil: string) => perfil === "Gestor" || perfil === "Administrador";
export const podeVerUsuarios = (perfil: string) => perfil === "Administrador";
