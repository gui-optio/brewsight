// título de página no estilo de rótulo: uma etiqueta pequena em cima e o título grande
export function Titulo({ etiqueta, titulo, texto }: { etiqueta: string; titulo: string; texto?: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-destaque">{etiqueta}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{titulo}</h1>
      {texto && <p className="mt-1 text-sm text-texto-2">{texto}</p>}
    </div>
  );
}
