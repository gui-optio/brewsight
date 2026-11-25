"use client";

import { useEffect, useState } from "react";
import { Aviso } from "@/components/Aviso";
import { ConfirmarExclusao } from "@/components/ConfirmarExclusao";
import { CAIXA, Opcao } from "@/components/Filtros";
import { FormularioUsuario } from "@/components/FormularioUsuario";
import { Icone } from "@/components/Icone";
import { Titulo } from "@/components/Titulo";
import { enviar, montarUrl, useApi } from "@/lib/api";
import { BOTAO_PEQUENO, BOTAO_PRINCIPAL } from "@/lib/botoes";
import { iniciais, numero } from "@/lib/formato";
import { ACOES, PERFIS, corDoPerfil, type Usuario } from "@/lib/perfis";
import { podeVerUsuarios, useSessao } from "@/lib/sessao";

const contar = (usuarios: Usuario[], perfil: string) => usuarios.filter((u) => u.perfil === perfil).length;

function Marca({ pode }: { pode: boolean }) {
  return (
    <span
      aria-label={pode ? "Pode" : "Não pode"}
      className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
        pode ? "text-black" : "text-texto-2"
      }`}
      style={{ background: pode ? "var(--status-bom)" : "var(--borda)" }}
    >
      {pode ? "✓" : "✕"}
    </span>
  );
}

// colunas da lista: pessoa, e-mail, perfil, situação e ações. Só viram colunas quando o
// quadro tem pelo menos 768 px de largura (@3xl olha a largura do quadro, não da tela)
const COLUNAS =
  "@3xl:grid @3xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1.3fr)_8.5rem_6rem_15.5rem] @3xl:items-center @3xl:gap-4";

// uma pessoa por linha. Usuário inativo fica apagado, para chamar atenção
function Linha({ usuario, souEu, ordem, aoEditar, aoTrocarSituacao, aoExcluir }: {
  usuario: Usuario;
  souEu: boolean;
  ordem: number;
  aoEditar: () => void;
  aoTrocarSituacao: () => void;
  aoExcluir: () => void;
}) {
  const cor = corDoPerfil(usuario.perfil);
  return (
    <li
      className={`surgir flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--linha-hover)] ${COLUNAS} ${
        usuario.ativo ? "" : "opacity-55 grayscale"
      }`}
      style={{ animationDelay: `${ordem * 40}ms` }}
    >
      <div className="flex min-w-0 basis-full items-center gap-3 @3xl:basis-auto">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-malte"
          style={{ background: cor }}
        >
          {iniciais(usuario.nome)}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-2">
            <span className="truncate font-semibold">{usuario.nome}</span>
            {souEu && (
              <span className="shrink-0 rounded-full bg-cerveja/20 px-2 py-0.5 text-[11px] font-semibold text-destaque">Você</span>
            )}
          </p>
          {/* em quadro estreito o e-mail fica embaixo do nome */}
          <p className="truncate text-xs text-texto-2 @3xl:hidden">{usuario.email}</p>
        </div>
      </div>

      <p className="hidden truncate text-sm text-texto-2 @3xl:block">{usuario.email}</p>

      <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-borda px-2.5 py-1 text-xs font-semibold">
        <span aria-hidden className="size-2 rounded-full" style={{ background: cor }} />
        {usuario.perfil}
      </span>

      <span className="inline-flex items-center gap-1.5 text-sm">
        <span
          aria-hidden
          className="size-2 rounded-full"
          style={{ background: usuario.ativo ? "var(--status-bom)" : "var(--status-critico)" }}
        />
        {usuario.ativo ? "Ativo" : "Inativo"}
      </span>

      <div className="flex w-full gap-2 @md:ml-auto @md:w-auto @3xl:justify-end">
        <button type="button" onClick={aoEditar} className={`${BOTAO_PEQUENO} flex-1 @md:flex-none`}>
          <Icone nome="lapis" className="size-3.5" />
          Editar
        </button>
        <button
          type="button"
          onClick={aoTrocarSituacao}
          disabled={souEu}
          title={souEu ? "Você não pode desativar a sua própria conta" : undefined}
          className={`${BOTAO_PEQUENO} flex-1 @md:w-28 @md:flex-none ${
            usuario.ativo
              ? "hover:border-status-critico hover:bg-status-critico/10 hover:text-status-critico"
              : "hover:border-status-bom hover:bg-status-bom/10 hover:text-status-bom"
          }`}
        >
          <Icone nome="desligar" className="size-3.5" />
          {usuario.ativo ? "Desativar" : "Reativar"}
        </button>
        <button
          type="button"
          onClick={aoExcluir}
          disabled={souEu}
          aria-label={`Excluir ${usuario.nome}`}
          title={souEu ? "Você não pode excluir a sua própria conta" : "Excluir"}
          className={`${BOTAO_PEQUENO} w-8 shrink-0 px-0 hover:border-status-critico hover:bg-status-critico/10 hover:text-status-critico`}
        >
          <Icone nome="lixeira" className="size-3.5" />
        </button>
      </div>
    </li>
  );
}

// quantas pessoas há em cada perfil, numa barra só
function Resumo({ usuarios }: { usuarios: Usuario[] }) {
  const ativos = usuarios.filter((u) => u.ativo).length;
  return (
    <section className="surgir cerveja-suave shrink-0 rounded-2xl border border-borda p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-destaque">Equipe</p>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-titulo text-5xl font-semibold tabular-nums">{numero(usuarios.length)}</span>
        <span className="text-sm text-texto-2">
          {usuarios.length === 1 ? "pessoa" : "pessoas"} · {numero(ativos)} {ativos === 1 ? "ativa" : "ativas"}
        </span>
      </div>

      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-borda" aria-hidden>
        {PERFIS.map((perfil) => (
          <div
            key={perfil.nome}
            style={{ background: perfil.cor, width: `${(contar(usuarios, perfil.nome) * 100) / Math.max(usuarios.length, 1)}%` }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-col gap-1.5 text-sm">
        {PERFIS.map((perfil) => (
          <li key={perfil.nome} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: perfil.cor }} />
            <span className="flex-1">{perfil.nome}</span>
            <span className="font-semibold tabular-nums">{numero(contar(usuarios, perfil.nome))}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// tabela de permissões; a coluna do perfil escolhido no filtro fica destacada
function Permissoes({ perfilEscolhido }: { perfilEscolhido: string }) {
  const destaque = (perfil: string) => (perfil === perfilEscolhido ? "bg-cerveja/15" : "");
  return (
    <section
      className="surgir flex flex-col rounded-2xl border border-borda bg-superficie p-5 lg:flex-1"
      style={{ animationDelay: "80ms" }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-destaque">Permissões</p>
      <h2 className="text-xl font-semibold">Quem pode o quê</h2>

      <table className="mt-3 w-full text-sm">
        <thead>
          <tr className="text-xs text-texto-2">
            <th className="py-2 text-left font-medium">
              <span className="sr-only">Ação</span>
            </th>
            {PERFIS.map((perfil) => (
              <th key={perfil.nome} title={perfil.nome} className={`px-1 py-2 font-medium transition-colors ${destaque(perfil.nome)}`}>
                <span className="flex flex-col items-center gap-1">
                  <span aria-hidden className="size-2.5 rounded-full" style={{ background: perfil.cor }} />
                  <span aria-hidden>{perfil.curto}</span>
                  <span className="sr-only">{perfil.nome}</span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ACOES.map((acao) => (
            <tr key={acao.texto} className="border-t border-borda">
              <td className="py-2.5 pr-2">{acao.texto}</td>
              {PERFIS.map((perfil) => (
                <td key={perfil.nome} className={`px-1 py-2.5 text-center transition-colors ${destaque(perfil.nome)}`}>
                  <Marca pode={acao.perfis.includes(perfil.nome)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-auto pt-3 text-xs text-texto-2">
        Desativar bloqueia a entrada e guarda o cadastro. Excluir apaga o cadastro de vez.
      </p>
    </section>
  );
}

function Quadro({ emailLogado }: { emailLogado: string }) {
  const { dados, erro, recarregar } = useApi<Usuario[]>(montarUrl("/api/usuarios", {}));
  const [busca, setBusca] = useState("");
  const [perfil, setPerfil] = useState("");
  // undefined = janela fechada; null = cadastro novo; usuário = edição
  const [editando, setEditando] = useState<Usuario | null | undefined>(undefined);
  const [excluindo, setExcluindo] = useState<Usuario | null>(null);
  const [recado, setRecado] = useState("");

  // o recado de "salvo" some sozinho depois de alguns segundos
  useEffect(() => {
    if (!recado) return;
    const tempo = setTimeout(() => setRecado(""), 3500);
    return () => clearTimeout(tempo);
  }, [recado]);

  function salvou(mensagem: string) {
    setEditando(undefined);
    setExcluindo(null);
    setRecado(mensagem);
    recarregar();
  }

  async function trocarSituacao(u: Usuario) {
    try {
      await enviar(`/api/usuarios/${u.id}`, "PUT", { ...u, senha: "", ativo: !u.ativo });
      salvou(u.ativo ? `Acesso de ${u.nome} desativado: não entra mais no sistema.` : `Acesso de ${u.nome} reativado.`);
    } catch (e) {
      setRecado(`Não foi possível alterar: ${(e as Error).message}`);
    }
  }

  const titulo = <Titulo etiqueta="Administração" titulo="Usuários" />;

  if (erro) {
    return (
      <>
        {titulo}
        <Aviso titulo="Não foi possível carregar os usuários" texto={`${erro}. Confira se a API está no ar.`} />
      </>
    );
  }
  if (!dados) {
    return (
      <>
        {titulo}
        <Aviso carregando titulo="Carregando usuários…" texto="Buscando dados na API." />
      </>
    );
  }

  const termo = busca.trim().toLowerCase();
  const filtrados = dados
    .filter(
      (u) =>
        (perfil === "" || u.perfil === perfil) &&
        (u.nome.toLowerCase().includes(termo) || u.email.toLowerCase().includes(termo)),
    )
    // ativos primeiro; dentro de cada grupo continua a ordem por nome da API
    .sort((a, b) => Number(b.ativo) - Number(a.ativo));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        {titulo}
        <button
          type="button"
          onClick={() => setEditando(null)}
          className={BOTAO_PRINCIPAL}
        >
          <Icone nome="mais" />
          Novo usuário
        </button>
      </div>

      {/* no computador ocupa a altura que sobra: a lista à esquerda rola por dentro, como nas Leituras */}
      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="@container surgir flex min-w-0 flex-col overflow-hidden rounded-2xl border border-borda bg-superficie lg:min-h-0">
          {/* perfil e busca no topo do quadro */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-borda p-4">
            <div className="flex min-w-0 max-w-full flex-col gap-1">
              <span className="text-xs text-texto-2">Perfil</span>
              <div className={`${CAIXA} overflow-x-auto`}>
                <Opcao ativo={perfil === ""} aoClicar={() => setPerfil("")}>
                  Todos <span className="tabular-nums opacity-70">{dados.length}</span>
                </Opcao>
                {PERFIS.map((p) => (
                  <Opcao key={p.nome} ativo={perfil === p.nome} aoClicar={() => setPerfil(p.nome)}>
                    <span aria-hidden className="size-2 rounded-full ring-1 ring-black/20" style={{ background: p.cor }} />
                    {p.nome}
                    <span className="tabular-nums opacity-70">{contar(dados, p.nome)}</span>
                  </Opcao>
                ))}
              </div>
            </div>
            <label className="flex flex-col gap-1 text-xs text-texto-2">
              Buscar por nome ou e-mail
              <input
                type="search"
                placeholder="Ex.: gestor"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="h-9 w-64 max-w-full rounded-md border border-borda bg-superficie px-3 text-sm text-texto transition hover:border-cerveja"
              />
            </label>
          </div>

          <div className="sem-barra lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
            {filtrados.length === 0 ? (
              <p className="py-8 text-center text-sm text-texto-2">Ninguém encontrado. Tente outro nome ou escolha “Todos”.</p>
            ) : (
              <>
                {/* nomes das colunas, só no computador */}
                <div
                  aria-hidden
                  className={`sticky top-0 z-[1] hidden bg-fundo px-4 py-2.5 text-sm font-medium text-texto-2 shadow-[inset_0_-1px_0_var(--borda)] ${COLUNAS}`}
                >
                  <span>Nome</span>
                  <span>E-mail</span>
                  <span>Perfil</span>
                  <span>Situação</span>
                  <span className="text-right">Ações</span>
                </div>
                <ul className="divide-y divide-borda">
                  {filtrados.map((u, i) => (
                    <Linha
                      key={u.id}
                      usuario={u}
                      souEu={u.email === emailLogado}
                      ordem={i}
                      aoEditar={() => setEditando(u)}
                      aoTrocarSituacao={() => trocarSituacao(u)}
                      aoExcluir={() => setExcluindo(u)}
                    />
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="border-t border-borda px-4 py-2.5 text-sm text-texto-2 tabular-nums">
            {numero(filtrados.length)} de {numero(dados.length)} usuários na lista
          </div>
        </section>

        <aside className="sem-barra flex flex-col gap-4 lg:min-h-0 lg:overflow-y-auto">
          <Resumo usuarios={dados} />
          <Permissoes perfilEscolhido={perfil} />
        </aside>
      </div>

      {editando !== undefined && (
        <FormularioUsuario
          usuario={editando}
          souEu={editando?.email === emailLogado}
          aoFechar={() => setEditando(undefined)}
          aoSalvar={salvou}
        />
      )}

      {excluindo && <ConfirmarExclusao usuario={excluindo} aoFechar={() => setExcluindo(null)} aoExcluir={salvou} />}

      {/* recado de confirmação no pé da tela */}
      {recado && (
        <p
          role="status"
          className="surgir fixed bottom-5 left-1/2 z-40 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl bg-placa px-4 py-3 text-sm text-[#f7ecda] shadow-xl"
        >
          {recado}
        </p>
      )}
    </>
  );
}

export function Usuarios() {
  const sessao = useSessao();

  return (
    <div className="surgir flex flex-col gap-4 lg:min-h-0 lg:flex-1">
      {/* o título fica dentro do Quadro, junto do botão de novo usuário */}
      {sessao && podeVerUsuarios(sessao.perfil) ? (
        <Quadro emailLogado={sessao.email} />
      ) : (
        <>
          <Titulo etiqueta="Administração" titulo="Usuários" />
          <Aviso titulo="Acesso restrito" texto="Esta tela é exclusiva do perfil Administrador." />
        </>
      )}
    </div>
  );
}
