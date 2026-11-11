type Props = { titulo: string; texto: string; carregando?: boolean };

export function Aviso({ titulo, texto, carregando }: Props) {
  return (
    <div role="status" className="surgir rounded-xl border border-borda bg-superficie p-6 text-sm">
      <div className="flex items-center gap-3">
        {carregando && (
          <span className="carregando flex gap-1" aria-hidden>
            <span />
            <span />
            <span />
          </span>
        )}
        <p className="font-medium">{titulo}</p>
      </div>
      <p className="mt-1 text-texto-2">{texto}</p>
    </div>
  );
}
