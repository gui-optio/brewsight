export function Aviso({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div role="status" className="rounded-lg border border-borda bg-superficie p-6 text-sm">
      <p className="font-medium">{titulo}</p>
      <p className="mt-1 text-texto-2">{texto}</p>
    </div>
  );
}
