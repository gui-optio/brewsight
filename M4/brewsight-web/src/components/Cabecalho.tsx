"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { encerrarSessao, podeVerUsuarios, useSessao } from "@/lib/sessao";

export function Cabecalho() {
  const sessao = useSessao();
  // no site exportado o caminho vem com barra no final: /leituras/
  const caminho = usePathname().replace(/(.)\/$/, "$1");

  const links = [
    { href: "/", texto: "Dashboard" },
    { href: "/leituras", texto: "Leituras" },
    ...(sessao && podeVerUsuarios(sessao.perfil) ? [{ href: "/usuarios", texto: "Usuários" }] : []),
  ];

  return (
    <header className="border-b border-borda bg-superficie">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Brew<span className="text-destaque">Sight</span>
        </Link>
        {sessao && (
          <>
            <nav className="order-last flex w-full gap-1 text-sm sm:order-none sm:w-auto sm:flex-1">
              {links.map((link) => {
                const ativo = link.href === "/" ? caminho === "/" : caminho.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={ativo ? "page" : undefined}
                    className={`rounded-md px-3 py-1.5 ${
                      ativo ? "bg-fundo font-medium text-texto" : "text-texto-2 hover:text-texto"
                    }`}
                  >
                    {link.texto}
                  </Link>
                );
              })}
            </nav>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-texto-2">
                {sessao.nome} · {sessao.perfil}
              </span>
              <button
                type="button"
                onClick={encerrarSessao}
                className="rounded-md border border-borda px-3 py-1.5 hover:bg-fundo"
              >
                Sair
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
