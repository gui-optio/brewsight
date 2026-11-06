"use client";

import { Aviso } from "@/components/Aviso";
import { montarUrl, useApi } from "@/lib/api";
import { podeVerUsuarios, useSessao } from "@/lib/sessao";

type Usuario = { id: number; nome: string; email: string; perfil: string; ativo: boolean };

const CELULA = "whitespace-nowrap px-3 py-2 text-left";

function Lista() {
  const { dados, erro } = useApi<Usuario[]>(montarUrl("/api/usuarios", {}));

  if (erro) {
    return <Aviso titulo="Não foi possível carregar os usuários" texto={`${erro}. Confira se a API está no ar.`} />;
  }
  if (!dados) return <Aviso titulo="Carregando usuários…" texto="Buscando dados na API." />;

  return (
    <div className="overflow-x-auto rounded-lg border border-borda bg-superficie">
      <table className="w-full text-sm">
        <thead className="border-b border-borda text-texto-2">
          <tr>
            <th className={`${CELULA} font-medium`}>Nome</th>
            <th className={`${CELULA} font-medium`}>E-mail</th>
            <th className={`${CELULA} font-medium`}>Perfil</th>
            <th className={`${CELULA} font-medium`}>Situação</th>
          </tr>
        </thead>
        <tbody>
          {dados.map((u) => (
            <tr key={u.id} className="border-b border-borda last:border-0">
              <td className={CELULA}>{u.nome}</td>
              <td className={CELULA}>{u.email}</td>
              <td className={CELULA}>{u.perfil}</td>
              <td className={CELULA}>{u.ativo ? "Ativo" : "Inativo"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Usuarios() {
  const sessao = useSessao();

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Usuários</h1>
        <p className="text-sm text-texto-2">Pessoas com acesso ao BrewSight</p>
      </div>
      {sessao && podeVerUsuarios(sessao.perfil) ? (
        <Lista />
      ) : (
        <Aviso titulo="Acesso restrito" texto="Esta tela é exclusiva do perfil Administrador." />
      )}
    </div>
  );
}
