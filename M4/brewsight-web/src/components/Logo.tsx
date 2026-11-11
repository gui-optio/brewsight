// símbolo do BrewSight: uma gota de cerveja (brew) que também é um olho que observa (sight).
// a pupila escura é o sensor e o ponto claro é a leitura. o mesmo desenho está em app/icon.svg
export function Simbolo({ tamanho = 28 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" aria-hidden>
      {/* gota: o lado esquerdo mais claro dá o volume sem precisar de gradiente */}
      <path d="M16 2.5C16 2.5 6.5 13.2 6.5 19.6a9.5 9.5 0 0 0 19 0C25.5 13.2 16 2.5 16 2.5Z" fill="#e3a028" />
      <path d="M16 2.5C16 2.5 6.5 13.2 6.5 19.6a9.5 9.5 0 0 0 9.5 9.5Z" fill="#f3c35a" />
      {/* olho: pupila e brilho */}
      <circle cx="16" cy="19.4" r="5.2" fill="#1c130a" />
      <circle cx="18" cy="17.5" r="1.6" fill="#fff8e8" />
    </svg>
  );
}

// símbolo e nome juntos. "sight" leva a cor de destaque: âmbar no fundo escuro, marrom no claro
export function Logo({ tamanho = 28, fundoEscuro = false }: { tamanho?: number; fundoEscuro?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Simbolo tamanho={tamanho} />
      <span className="font-titulo font-bold tracking-[-0.03em]" style={{ fontSize: tamanho * 0.8 }}>
        brew<span className={fundoEscuro ? "text-cerveja" : "text-destaque"}>sight</span>
      </span>
    </span>
  );
}
