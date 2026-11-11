"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Aviso } from "@/components/Aviso";
import { useSessao } from "@/lib/sessao";

// leva quem não está logado para o login. Isso só organiza a navegação:
// quem protege os dados é a API, que recusa pedidos sem token
export function Guarda({ children }: { children: ReactNode }) {
  const sessao = useSessao();
  const router = useRouter();
  const naTelaDeLogin = usePathname().replace(/\/$/, "") === "/login";

  useEffect(() => {
    if (sessao === null && !naTelaDeLogin) router.replace("/login");
    if (sessao && naTelaDeLogin) router.replace("/");
  }, [sessao, naTelaDeLogin, router]);

  // o login ocupa a tela inteira; as outras páginas ficam numa coluna centralizada
  if (naTelaDeLogin) return sessao ? null : children;

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-5 sm:px-6 lg:min-h-0 lg:px-8 lg:py-5">
      {sessao ? children : <Aviso carregando titulo="Verificando acesso…" texto="Só um instante." />}
    </div>
  );
}
