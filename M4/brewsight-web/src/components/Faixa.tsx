import { numero } from "@/lib/formato";

type Props = {
  valor: number;
  // faixa ideal; um dos lados pode não ter limite
  minimo?: number;
  maximo?: number;
  // começo e fim da régua desenhada
  de: number;
  ate: number;
  unidade: string;
  casas?: number;
};

const posicao = (valor: number, de: number, ate: number) =>
  `${Math.min(Math.max(((valor - de) / (ate - de)) * 100, 0), 100)}%`;

// régua com a faixa ideal pintada e um marcador onde está o valor
export function Faixa({ valor, minimo, maximo, de, ate, unidade, casas = 1 }: Props) {
  const inicio = minimo ?? de;
  const fim = maximo ?? ate;
  const dentro = valor >= inicio && valor <= fim;

  let texto = `entre ${numero(inicio, casas)} e ${numero(fim, casas)} ${unidade}`;
  if (minimo === undefined) texto = `até ${numero(fim, casas)} ${unidade}`;
  if (maximo === undefined) texto = `a partir de ${numero(inicio, casas)} ${unidade}`;

  return (
    <div>
      <div className="relative h-2.5 rounded-full bg-borda">
        <div
          className="absolute inset-y-0 rounded-full bg-[var(--zona-ideal)]"
          style={{ left: posicao(inicio, de, ate), right: `calc(100% - ${posicao(fim, de, ate)})` }}
        />
        <div
          className="absolute -top-1 h-[18px] w-1.5 -translate-x-1/2 rounded-full bg-texto ring-2 ring-superficie transition-[left] duration-700"
          style={{ left: posicao(valor, de, ate) }}
        />
      </div>
      <p className="mt-2 text-xs text-texto-2">
        <span className="font-semibold text-texto">{dentro ? "✓ Dentro do ideal" : "! Fora do ideal"}</span>
        <span className="faixa-ideal block">Ideal {texto}</span>
      </p>
    </div>
  );
}
