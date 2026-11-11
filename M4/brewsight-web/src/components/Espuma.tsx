// colarinho de espuma: um creme denso com textura suave e poucas bolhas,
// quase todas perto da cerveja. as posições vêm de um sorteio com semente fixa,
// então o desenho é sempre o mesmo
let semente = 7;
function sortear() {
  semente = (semente * 16807) % 2147483647;
  return semente / 2147483647;
}

const LARGURA = 1600;
const ALTURA = 170;
const FUNDO = 118; // altura média onde a espuma encontra a cerveja

// borda de baixo: pontos com altura sorteada, ligados por uma curva suave
const PONTOS: number[][] = [];
for (let x = 0; x <= LARGURA + 60; x += 40 + sortear() * 50) {
  PONTOS.push([x, FUNDO + sortear() * 12 - 6]);
}
let FORMA = `M0 0 H${LARGURA + 60} V${FUNDO}`;
for (let i = PONTOS.length - 1; i > 0; i--) {
  const [x, y] = PONTOS[i];
  const [xa, ya] = PONTOS[i - 1];
  FORMA += ` Q${x} ${y} ${(x + xa) / 2} ${(y + ya) / 2}`;
}
FORMA += " L0 " + PONTOS[0][1] + " Z";

// poucas bolhas, pequenas, na faixa de baixo da espuma
const BOLHAS: number[][] = [];
for (let i = 0; i < 70; i++) {
  const y = FUNDO - 4 - sortear() ** 2 * 40;
  BOLHAS.push([sortear() * LARGURA, y, 1 + sortear() * 2.6]);
}

export function Espuma() {
  return (
    <svg className="espuma-copo" viewBox={`0 0 ${LARGURA} ${ALTURA}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="espuma-cor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset="0.55" stopColor="#fbf3e0" />
          <stop offset="0.9" stopColor="#f2e0b4" />
          <stop offset="1" stopColor="#ebcf8e" />
        </linearGradient>
        <linearGradient id="espuma-brilho" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </linearGradient>
        {/* manchas suaves de creme, como a espuma real vista de perto */}
        <filter id="espuma-textura" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="3" seed="4" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.72  0 0 0 0 0.58  0 0 0 0 0.32  0.9 0 0 0 -0.42" />
        </filter>
        {/* microbolhas: um granulado bem fino */}
        <filter id="espuma-micro" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed="9" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.7  0 0 0 0 0.55  0 0 0 0 0.3  1.2 0 0 0 -0.62" />
        </filter>
        <filter id="espuma-sombra">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <clipPath id="espuma-forma">
          <path d={FORMA} />
        </clipPath>
      </defs>

      {/* a cerveja fica mais clara logo abaixo da espuma, que deixa uma sombra leve */}
      <rect y={FUNDO - 10} width={LARGURA} height={ALTURA - FUNDO + 10} fill="url(#espuma-brilho)" />
      <path d={FORMA} fill="#8a4a05" opacity="0.25" transform="translate(0 4)" filter="url(#espuma-sombra)" />

      <g clipPath="url(#espuma-forma)">
        <rect width={LARGURA} height={ALTURA} fill="url(#espuma-cor)" />
        <rect width={LARGURA} height={ALTURA} filter="url(#espuma-textura)" opacity="0.55" />
        <rect width={LARGURA} height={ALTURA} filter="url(#espuma-micro)" opacity="0.35" />
        {BOLHAS.map(([x, y, r], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill="rgb(255 250 235 / 0.7)"
            stroke="rgb(170 125 50 / 0.3)"
            strokeWidth="0.6"
            className={i % 9 === 0 ? "estourar" : undefined}
            style={i % 9 === 0 ? { animationDelay: `${(i % 7) * 1.1}s` } : undefined}
          />
        ))}
        {/* borda úmida, mais brilhante, onde a espuma toca a cerveja */}
        <path d={FORMA} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" />
      </g>
    </svg>
  );
}
