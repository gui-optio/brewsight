"use client";

import { useState, type FormEvent } from "react";
import { montarUrl } from "@/lib/api";
import { iniciarSessao, type Sessao } from "@/lib/sessao";

const CAMPO =
  "h-10 rounded-md border border-borda bg-fundo px-3 text-sm text-texto focus-visible:outline-2 focus-visible:outline-destaque";

export function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(evento: FormEvent) {
    evento.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      const resposta = await fetch(montarUrl("/api/auth/login", {}), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      if (resposta.status === 401) {
        setErro("E-mail ou senha incorretos.");
      } else if (!resposta.ok) {
        setErro("Não foi possível entrar agora. Tente de novo em instantes.");
      } else {
        iniciarSessao((await resposta.json()) as Sessao);
      }
    } catch {
      setErro("Não foi possível falar com o servidor. Confira se a API está no ar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto mt-8 w-full max-w-sm rounded-lg border border-borda bg-superficie p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Entrar</h1>
      <p className="mt-1 text-sm text-texto-2">Use seu e-mail e senha da Cervejaria Steinbach.</p>

      <form onSubmit={entrar} className="mt-5 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          E-mail
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={CAMPO}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Senha
          <input
            type="password"
            required
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className={CAMPO}
          />
        </label>
        {erro && (
          <p role="alert" className="text-sm font-medium">
            ! {erro}
          </p>
        )}
        <button
          type="submit"
          disabled={enviando}
          className="h-10 rounded-md bg-texto text-sm font-medium text-superficie disabled:opacity-50"
        >
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
