"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { enviar } from "@/lib/api";
import { Icone } from "@/components/Icone";
import { BOTAO_PRINCIPAL, BOTAO_SECUNDARIO } from "@/lib/botoes";
import { PERFIS, type Usuario } from "@/lib/perfis";
import { REGRAS_DA_SENHA, senhaSegura } from "@/lib/senha";

// todo usuário tem e-mail da empresa; na tela só se digita a parte antes do @
const DOMINIO = "@brewsight.com";

type Props = {
  usuario: Usuario | null; // null = cadastro de um usuário novo
  souEu: boolean; // o administrador editando a própria conta
  aoFechar: () => void;
  aoSalvar: (mensagem: string) => void;
};

const ROTULO = "flex flex-col gap-1.5 text-xs font-semibold text-texto-2";
const CAMPO =
  "h-11 w-full rounded-xl border border-borda bg-fundo/40 px-3 text-sm font-normal text-texto transition placeholder:text-texto-2/60 hover:border-cerveja focus:border-cerveja focus:bg-superficie focus-visible:outline-none! focus:ring-4 focus:ring-cerveja/20";

// janela de cadastro e edição. A API confere tudo de novo e devolve a mensagem se recusar
export function FormularioUsuario({ usuario, souEu, aoFechar, aoSalvar }: Props) {
  const janela = useRef<HTMLDialogElement>(null);
  const [nome, setNome] = useState(usuario?.nome ?? "");
  const [email, setEmail] = useState(usuario?.email.split("@")[0] ?? "");
  const [perfil, setPerfil] = useState(usuario?.perfil ?? "Operacional");
  const [senha, setSenha] = useState("");
  const [ativo, setAtivo] = useState(usuario?.ativo ?? true);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  // abre como janela por cima da tela; Esc fecha
  useEffect(() => {
    janela.current?.showModal();
  }, []);

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    // senha em branco só vale na edição (mantém a atual)
    if (senha !== "" && !senhaSegura(senha)) {
      setErro("A senha ainda não cumpre todas as regras da lista.");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      const dados = { nome, email: email.trim() + DOMINIO, perfil, senha, ativo };
      if (usuario) {
        await enviar(`/api/usuarios/${usuario.id}`, "PUT", dados);
        aoSalvar(`Dados de ${nome.trim()} atualizados.`);
      } else {
        await enviar("/api/usuarios", "POST", dados);
        aoSalvar(`Cadastro de ${nome.trim()} criado.`);
      }
    } catch (e) {
      setErro((e as Error).message);
      setSalvando(false);
    }
  }

  return (
    <dialog
      ref={janela}
      onClose={aoFechar}
      aria-labelledby="titulo-formulario"
      className="m-auto w-[min(34rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-borda bg-superficie p-0 text-texto shadow-[0_30px_80px_-20px_rgb(28_19_10/0.55)] backdrop:bg-[rgb(28_19_10/0.55)] backdrop:backdrop-blur-sm"
    >
      <form onSubmit={salvar}>
        {/* topo com ícone, título e botão de fechar */}
        <div className="flex items-center gap-4 border-b border-borda bg-linear-to-b from-espuma to-superficie px-5 py-4 sm:px-6">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-b from-cerveja-clara to-cerveja text-malte ring-1 ring-cerveja-escura/30 shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]">
            <Icone nome={usuario ? "lapis" : "pessoa"} className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-destaque">
              {usuario ? "Editar usuário" : "Novo usuário"}
            </p>
            <h2 id="titulo-formulario" className="font-titulo text-xl font-semibold leading-tight break-words">
              {usuario ? usuario.nome : "Dar acesso ao BrewSight"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => janela.current?.close()}
            aria-label="Fechar"
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-texto-2 transition hover:bg-borda/60 hover:text-texto"
          >
            <Icone nome="fechar" />
          </button>
        </div>

        <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={ROTULO}>
              Nome
              <input required value={nome} onChange={(e) => setNome(e.target.value)} className={CAMPO} placeholder="Ex.: Maria Souza" />
            </label>
            <label className={ROTULO}>
              E-mail
              {/* o domínio fica fixo do lado direito do campo */}
              <span className="flex h-11 items-center rounded-xl border border-borda bg-fundo/40 transition hover:border-cerveja has-[:focus]:border-cerveja has-[:focus]:bg-superficie has-[:focus]:ring-4 has-[:focus]:ring-cerveja/20">
                <input
                  required
                  value={email}
                  // quem colar o e-mail inteiro fica só com a parte antes do @
                  onChange={(e) => setEmail(e.target.value.split("@")[0].toLowerCase())}
                  pattern="[a-z0-9._\-]+"
                  title="Use letras, números, ponto, hífen ou _"
                  className="h-full min-w-0 flex-1 bg-transparent pl-3 text-sm font-normal text-texto placeholder:text-texto-2/60 focus-visible:outline-none!"
                  placeholder="maria.souza"
                  autoComplete="off"
                />
                <span className="pr-3 text-sm font-normal text-texto-2">{DOMINIO}</span>
              </span>
            </label>
          </div>

          <fieldset className="flex flex-col gap-1.5">
            <legend className={`${ROTULO} mb-1.5`}>Perfil</legend>
            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
              {PERFIS.map((p) => {
                const escolhido = perfil === p.nome;
                // a própria conta do administrador não pode perder o perfil Administrador
                const bloqueado = souEu && p.nome !== "Administrador";
                return (
                  <label
                    key={p.nome}
                    className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-2 text-sm font-semibold transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-destaque ${
                      escolhido
                        ? "border-cerveja bg-cerveja/15 shadow-[inset_0_0_0_1px_var(--cerveja)]"
                        : "border-borda text-texto-2 hover:border-cerveja hover:text-texto"
                    } ${bloqueado ? "cursor-not-allowed opacity-40" : ""}`}
                  >
                    <input
                      type="radio"
                      name="perfil"
                      value={p.nome}
                      checked={escolhido}
                      disabled={bloqueado}
                      onChange={() => setPerfil(p.nome)}
                      className="sr-only"
                    />
                    {/* escolhido: a bolinha da cor do perfil vira um ✓ */}
                    <span
                      aria-hidden
                      className={`flex shrink-0 items-center justify-center rounded-full text-malte ring-1 ring-black/20 transition-all ${escolhido ? "size-4" : "size-2.5"}`}
                      style={{ background: p.cor }}
                    >
                      {escolhido && <Icone nome="certo" className="size-3" />}
                    </span>
                    <span className="whitespace-nowrap">{p.nome}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className={ROTULO}>
            {usuario ? "Nova senha" : "Senha inicial"}
            <input
              type="password"
              required={!usuario}
              value={senha}
              onChange={(e) => {
                setSenha(e.target.value);
                setErro("");
              }}
              className={CAMPO}
              placeholder={usuario ? "Em branco mantém a senha atual" : "Pelo menos 8 caracteres"}
              autoComplete="new-password"
            />
          </label>

          {/* regras da senha, marcadas enquanto a pessoa digita */}
          {(!usuario || senha !== "") && (
            <ul className="-mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {REGRAS_DA_SENHA.map((regra) => {
                const ok = regra.ok(senha);
                return (
                  <li key={regra.texto} className={`flex items-center gap-1.5 transition-colors ${ok ? "text-status-bom" : "text-texto-2"}`}>
                    <span
                      aria-hidden
                      className={`flex size-4 items-center justify-center rounded-full ${ok ? "bg-status-bom text-white" : "border border-borda"}`}
                    >
                      {ok && <Icone nome="certo" className="size-3" />}
                    </span>
                    {regra.texto}
                    <span className="sr-only">{ok ? "(cumprida)" : "(pendente)"}</span>
                  </li>
                );
              })}
            </ul>
          )}

          {usuario && (
            <label
              className={`flex items-center justify-between gap-3 rounded-xl border border-borda bg-fundo/60 p-3 ${souEu ? "opacity-50" : "cursor-pointer"}`}
            >
              <span>
                <span className="block text-sm font-semibold">{ativo ? "Ativo" : "Inativo"}</span>
                <span className="block text-xs text-texto-2">
                  {souEu
                    ? "Você não pode desativar a sua própria conta"
                    : ativo
                      ? "Pode entrar no sistema"
                      : "Não consegue mais entrar no sistema"}
                </span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={ativo}
                disabled={souEu}
                onChange={(e) => setAtivo(e.target.checked)}
                className="peer sr-only"
              />
              {/* interruptor desenhado: verde quando ativo */}
              <span
                aria-hidden
                className="relative h-6 w-11 shrink-0 rounded-full bg-borda transition peer-checked:bg-[var(--status-bom)] peer-focus-visible:outline-2 peer-focus-visible:outline-destaque after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
              />
            </label>
          )}

          {erro && (
            <p role="alert" className="rounded-xl border-l-4 border-status-critico bg-status-critico/10 px-3 py-2 text-sm">
              {erro}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-borda bg-fundo/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button type="button" onClick={() => janela.current?.close()} className={BOTAO_SECUNDARIO}>
            Cancelar
          </button>
          <button type="submit" disabled={salvando} className={`${BOTAO_PRINCIPAL} sm:min-w-40`}>
            <Icone nome="certo" />
            {salvando ? "Salvando…" : usuario ? "Salvar alterações" : "Cadastrar"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
