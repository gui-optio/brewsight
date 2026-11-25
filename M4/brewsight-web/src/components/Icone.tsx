// ícones de traço simples usados nos botões
const DESENHOS = {
  mais: "M12 5v14M5 12h14",
  lapis: "M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4",
  desligar: "M12 3v8M7.5 6.5a7 7 0 1 0 9 0",
  fechar: "M6 6l12 12M18 6L6 18",
  baixar: "M12 4v11M7 10l5 5 5-5M5 20h14",
  pessoa: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0",
  certo: "M5 12l5 5 9-10",
  lixeira: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
};

export function Icone({ nome, className = "size-4" }: { nome: keyof typeof DESENHOS; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d={DESENHOS[nome]} />
    </svg>
  );
}
