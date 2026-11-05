"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", texto: "Dashboard" },
  { href: "/leituras", texto: "Leituras" },
];

export function Cabecalho() {
  // no site exportado o caminho vem com barra no final: /leituras/
  const caminho = usePathname().replace(/(.)\/$/, "$1");

  return (
    <header className="border-b border-borda bg-superficie">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Brew<span className="text-destaque">Sight</span>
        </Link>
        <nav className="flex gap-1 text-sm">
          {LINKS.map((link) => {
            const ativo = caminho === link.href;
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
      </div>
    </header>
  );
}
