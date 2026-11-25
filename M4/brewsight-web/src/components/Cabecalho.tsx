"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { iniciais } from "@/lib/formato";
import { encerrarSessao, podeVerUsuarios, useSessao } from "@/lib/sessao";

// placa escura cor de malte, como a fachada de uma cervejaria
export function Cabecalho() {
  const sessao = useSessao();
  // no site exportado o caminho vem com barra no final: /leituras/
  const caminho = usePathname().replace(/(.)\/$/, "$1");

  // a tela de login tem o próprio visual, sem cabeçalho
  if (!sessao || caminho === "/login") return null;

  const links = [
    { href: "/", texto: "Painel" },
    { href: "/leituras", texto: "Leituras" },
    // só o Administrador vê o link; a API também recusa os outros perfis
    ...(podeVerUsuarios(sessao.perfil) ? [{ href: "/usuarios", texto: "Usuários" }] : []),
  ];

  return (
    <header className="sticky top-0 z-10 bg-placa text-[#f7ecda]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-6 gap-y-1 px-4 pt-3 sm:px-6 lg:px-8 lg:pb-3">
        <Link href="/" className="flex items-center gap-2" aria-label="BrewSight, ir para o painel">
          <Logo fundoEscuro />
        </Link>

        <nav className="order-last -mx-2 flex w-full gap-1 overflow-x-auto text-sm sm:order-none sm:mx-0 sm:w-auto sm:flex-1">
          {links.map((link) => {
            const ativo = link.href === "/" ? caminho === "/" : caminho.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={ativo ? "page" : undefined}
                className={`relative whitespace-nowrap px-3 py-2.5 transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-full after:bg-cerveja after:transition-transform ${
                  ativo
                    ? "font-semibold text-[#f7ecda] after:scale-x-100"
                    : "text-[#f7ecda]/65 after:scale-x-0 hover:text-[#f7ecda] hover:after:scale-x-100"
                }`}
              >
                {link.texto}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <div className="hidden items-center gap-2 text-right md:flex">
            <div className="leading-tight">
              <p className="text-sm">{sessao.nome}</p>
              <p className="text-xs text-cerveja">{sessao.perfil}</p>
            </div>
          </div>
          <span
            aria-hidden
            className="flex size-9 items-center justify-center rounded-full bg-cerveja text-xs font-bold text-malte"
          >
            {iniciais(sessao.nome)}
          </span>
          <button
            type="button"
            onClick={encerrarSessao}
            className="h-9 rounded-md border border-white/20 px-3 text-sm transition hover:bg-white/10 active:scale-95"
          >
            Sair
          </button>
        </div>
      </div>
      <div className="faixa-cerveja" aria-hidden />
    </header>
  );
}
