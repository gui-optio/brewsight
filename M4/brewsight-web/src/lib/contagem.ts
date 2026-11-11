"use client";

import { useEffect, useRef, useState } from "react";

// faz o número subir do valor anterior até o novo em menos de um segundo
export function useContagem(alvo: number) {
  const [valor, setValor] = useState(0);
  const anterior = useRef(0);

  useEffect(() => {
    const inicio = performance.now();
    const de = anterior.current;
    const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let quadro = 0;

    function passo(agora: number) {
      const progresso = parado ? 1 : Math.min((agora - inicio) / 900, 1);
      const suave = 1 - Math.pow(1 - progresso, 3);
      anterior.current = de + (alvo - de) * suave;
      setValor(anterior.current);
      if (progresso < 1) quadro = requestAnimationFrame(passo);
    }

    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [alvo]);

  return valor;
}
