"use client";

import { useState, type FormEvent } from "react";
import { Espuma } from "@/components/Espuma";
import { Logo } from "@/components/Logo";
import { montarUrl } from "@/lib/api";
import { iniciarSessao, type Sessao } from "@/lib/sessao";

const CAMPO =
  "h-14 w-full rounded-xl border border-borda bg-superficie px-4 text-base text-texto shadow-sm transition placeholder:text-texto-2/60 hover:border-cerveja/60 focus-visible:border-cerveja focus-visible:outline-3 focus-visible:outline-cerveja/30";

// colunas de gás que nascem sempre no mesmo ponto do copo: posição (%), tamanho (px), duração (s) e quantidade
const COLUNAS = [
  [6, 3, 6, 6], [15, 2, 5, 5], [27, 3, 7, 7], [41, 2, 5.5, 5], [58, 3, 6.5, 6], [73, 2, 5, 5], [86, 3, 7, 6], [95, 2, 6, 5],
];

// bolhas soltas, maiores: posição (%), tamanho (px), duração e atraso (s)
const SOLTAS = [
  [11, 6, 9, 2], [22, 9, 11, 6], [35, 5, 8, 1], [50, 7, 10, 4], [65, 10, 12, 8], [80, 6, 9, 3], [47, 4, 7, 5], [91, 8, 11, 7],
];

const BOLHAS = [
  ...COLUNAS.flatMap(([esquerda, tamanho, duracao, quantidade]) =>
    // o espaço entre as bolhas varia um pouco, como no copo de verdade
    Array.from({ length: quantidade }, (_, i) => [esquerda, tamanho, duracao, (duracao / quantidade) * (i + ((i * 7) % 3) * 0.3)]),
  ),
  ...SOLTAS,
];

// metade da tela vira um copo de pilsen: colarinho no topo, gás subindo e o nome no meio
function Cerveja() {
  return (
    <div className="cerveja flex min-h-[340px] flex-col justify-end px-6 pb-10 pt-40 text-malte sm:min-h-[440px] sm:px-12 lg:min-h-dvh lg:justify-center lg:px-16 lg:pb-24 lg:pt-48 xl:px-24">
      <div className="colarinho h-32 lg:h-44" aria-hidden>
        <Espuma />
      </div>

      {BOLHAS.map(([esquerda, tamanho, duracao, atraso], i) => (
        <span
          key={i}
          className="gas"
          aria-hidden
          style={{
            left: `${esquerda}%`,
            ["--t" as string]: `${tamanho}px`,
            animationDuration: `${duracao}s`,
            // atraso negativo: as bolhas já aparecem no meio do caminho quando a tela abre
            animationDelay: `-${atraso}s`,
          }}
        />
      ))}
      <div className="granulado" aria-hidden />

      <div className="surgir relative z-[2] max-w-2xl">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] sm:text-sm">
          <span className="h-px w-8 bg-malte/50" aria-hidden />
          Cervejaria Steinbach
        </p>
        <p className="mt-4 font-titulo text-5xl font-bold leading-[0.9] tracking-[-0.04em] min-[400px]:text-6xl sm:text-7xl lg:text-[clamp(4.5rem,7.5vw,9rem)]">
          brewsight
        </p>
        <p className="mt-6 max-w-md text-lg font-medium leading-snug text-malte/85 lg:text-xl xl:max-w-lg xl:text-2xl">
          Controle de qualidade da pilsen, da brassagem ao envase, em um só painel.
        </p>
      </div>
    </div>
  );
}

function Olho({ aberto }: { aberto: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {!aberto && <path d="M4 4l16 16" />}
    </svg>
  );
}

export function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [verSenha, setVerSenha] = useState(false);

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
        iniciarSessao({ ...((await resposta.json()) as Sessao), email: email.trim().toLowerCase() });
      }
    } catch {
      setErro("Não foi possível falar com o servidor. Confira se a API está no ar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[minmax(0,1.15fr)_minmax(30rem,1fr)]">
      <Cerveja />

      <div className="flex flex-col px-6 py-10 sm:px-12 lg:px-16 lg:py-10 xl:px-24">
        <div className="mx-auto hidden w-full max-w-md items-center lg:flex xl:max-w-lg">
          <Logo tamanho={32} />
        </div>

        <div className="surgir mx-auto flex w-full max-w-md flex-1 flex-col justify-center lg:py-12 xl:max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-destaque">Acesso restrito</p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">Bem-vindo de volta</h1>
          <p className="mt-3 text-base text-texto-2 sm:text-lg">Entre com seu e-mail e senha da cervejaria para acompanhar os indicadores.</p>

          <form onSubmit={entrar} className="mt-10 flex flex-col gap-6">
            <label className="flex flex-col gap-2 text-sm font-semibold">
              E-mail
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="voce@brewsight.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={CAMPO}
              />
            </label>
            <div className="flex flex-col gap-2 text-sm font-semibold">
              <label htmlFor="senha">Senha</label>
              <div className="relative">
                <input
                  id="senha"
                  type={verSenha ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className={`${CAMPO} pr-14`}
                />
                <button
                  type="button"
                  onClick={() => setVerSenha(!verSenha)}
                  aria-label={verSenha ? "Esconder senha" : "Mostrar senha"}
                  className="absolute inset-y-0 right-2 my-auto flex size-10 items-center justify-center rounded-lg text-texto-2 transition hover:bg-[var(--linha-hover)] hover:text-texto"
                >
                  <Olho aberto={!verSenha} />
                </button>
              </div>
            </div>
            {erro && (
              <p role="alert" className="surgir rounded-xl border border-status-critico/30 bg-status-critico/10 px-4 py-3 text-sm font-medium">
                {erro}
              </p>
            )}
            <button
              type="submit"
              disabled={enviando}
              className="mt-2 h-14 rounded-xl bg-cerveja text-lg font-semibold text-malte shadow-[0_4px_0_var(--cerveja-escura)] transition hover:brightness-105 active:translate-y-1 active:shadow-none disabled:opacity-60"
            >
              {enviando ? "Entrando…" : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
