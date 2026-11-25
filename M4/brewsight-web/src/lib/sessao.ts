"use client";

import { useEffect, useState } from "react";

// o e-mail vem do formulário de login; o resto vem da resposta da API
export type Sessao = { token: string; nome: string; email: string; perfil: string; expiraEm: string };

const CHAVE = "brewsight.sessao";
const EVENTO = "brewsight-sessao";

// sessionStorage some ao fechar a aba: o login não fica guardado no computador
function lerSessao(): Sessao | null {
  const salva = sessionStorage.getItem(CHAVE);
  if (!salva) return null;
  const sessao = JSON.parse(salva) as Sessao;
  return new Date(sessao.expiraEm) > new Date() ? sessao : null;
}

// guarda ou apaga a sessão e avisa as telas abertas que ela mudou
export function iniciarSessao(sessao: Sessao) {
  sessionStorage.setItem(CHAVE, JSON.stringify(sessao));
  window.dispatchEvent(new Event(EVENTO));
}

export function encerrarSessao() {
  sessionStorage.removeItem(CHAVE);
  window.dispatchEvent(new Event(EVENTO));
}

// undefined = ainda não leu o navegador; null = ninguém logado
export function useSessao() {
  const [sessao, setSessao] = useState<Sessao | null | undefined>(undefined);

  useEffect(() => {
    const atualizar = () => setSessao(lerSessao());
    atualizar();
    window.addEventListener(EVENTO, atualizar);
    return () => window.removeEventListener(EVENTO, atualizar);
  }, []);

  return sessao;
}

export function cabecalhoDeAcesso(): Record<string, string> {
  const sessao = lerSessao();
  return sessao ? { Authorization: `Bearer ${sessao.token}` } : {};
}

// esconder aqui é só conveniência: quem bloqueia de verdade é a API
export const podeExportar = (perfil: string) => perfil === "Gestor" || perfil === "Administrador";
export const podeVerUsuarios = (perfil: string) => perfil === "Administrador";
