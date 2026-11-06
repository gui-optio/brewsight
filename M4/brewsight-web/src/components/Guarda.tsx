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

  if (naTelaDeLogin) return sessao ? null : children;
  if (!sessao) return <Aviso titulo="Verificando acesso…" texto="Só um instante." />;
  return children;
}
