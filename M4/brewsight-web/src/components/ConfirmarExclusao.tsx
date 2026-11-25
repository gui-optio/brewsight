"use client";

import { useEffect, useRef, useState } from "react";
import { Icone } from "@/components/Icone";
import { enviar } from "@/lib/api";
import { BOTAO_PERIGO, BOTAO_SECUNDARIO } from "@/lib/botoes";
import { iniciais } from "@/lib/formato";
import { corDoPerfil, type Usuario } from "@/lib/perfis";

type Props = {
  usuario: Usuario;
  aoFechar: () => void;
  aoExcluir: (mensagem: string) => void;
};

// pergunta antes de excluir, porque a exclusão apaga o cadastro de vez
export function ConfirmarExclusao({ usuario, aoFechar, aoExcluir }: Props) {
  const janela = useRef<HTMLDialogElement>(null);
  const [erro, setErro] = useState("");
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    janela.current?.showModal();
  }, []);

  async function excluir() {
    setExcluindo(true);
    setErro("");
    try {
      await enviar(`/api/usuarios/${usuario.id}`, "DELETE");
      aoExcluir(`Cadastro de ${usuario.nome} excluído.`);
    } catch (e) {
      setErro((e as Error).message);
      setExcluindo(false);
    }
  }

  return (
    <dialog
      ref={janela}
      onClose={aoFechar}
      aria-labelledby="titulo-exclusao"
      className="m-auto w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-borda bg-superficie p-0 text-texto shadow-[0_30px_80px_-20px_rgb(28_19_10/0.55)] backdrop:bg-[rgb(28_19_10/0.55)] backdrop:backdrop-blur-sm"
    >
      {/* faixa vermelha suave no topo com o ícone */}
      <div className="flex flex-col items-center gap-4 bg-linear-to-b from-status-critico/10 to-transparent px-6 pt-7 pb-5 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-status-critico text-white shadow-[0_10px_24px_-8px_rgb(208_59_59/0.8)] ring-4 ring-status-critico/15">
          <Icone nome="lixeira" className="size-6" />
        </span>
        <div>
          <h2 id="titulo-exclusao" className="font-titulo text-2xl font-semibold">
            Excluir usuário?
          </h2>
          <p className="mt-1 text-sm text-texto-2">Essa ação não pode ser desfeita.</p>
        </div>

        {/* quem vai ser excluído */}
        <div className="flex w-full items-center gap-3 rounded-2xl border border-borda bg-superficie p-3 text-left">
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-malte"
            style={{ background: corDoPerfil(usuario.perfil) }}
          >
            {iniciais(usuario.nome)}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold">{usuario.nome}</span>
            <span className="block truncate text-xs text-texto-2">{usuario.email}</span>
          </span>
        </div>

        {erro && (
          <p role="alert" className="w-full rounded-xl border-l-4 border-status-critico bg-status-critico/10 px-3 py-2 text-left text-sm">
            {erro}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 px-6 pb-6">
        <button type="button" autoFocus onClick={() => janela.current?.close()} className={BOTAO_SECUNDARIO}>
          Cancelar
        </button>
        <button type="button" onClick={excluir} disabled={excluindo} className={BOTAO_PERIGO}>
          {excluindo ? "Excluindo…" : "Excluir"}
        </button>
      </div>
    </dialog>
  );
}
