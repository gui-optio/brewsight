// um ícone para cada etapa do processo, usado no painel, na tabela e no detalhe
const DESENHOS: Record<string, React.ReactNode> = {
  // brassagem: o mosto é aquecido
  Brassagem: <path d="M12 3c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-4 0-7Z" />,
  // fermentação: as bolhas do fermento
  Fermentacao: (
    <>
      <circle cx="9" cy="15" r="4" />
      <circle cx="16" cy="8" r="3" />
      <circle cx="16.5" cy="17" r="1.8" />
    </>
  ),
  // maturação: descanso em baixa temperatura
  Maturacao: (
    <>
      <path d="M10 14V5a2 2 0 0 1 4 0v9" />
      <circle cx="12" cy="17" r="3.5" />
      <path d="M17 6h3M17 10h3" />
    </>
  ),
  // envase: a garrafa
  Envase: <path d="M10 2h4v4l2 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3Z M8 13h8" />,
};

export function IconeEtapa({ etapa, tamanho = 18 }: { etapa: string; tamanho?: number }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {DESENHOS[etapa]}
    </svg>
  );
}
