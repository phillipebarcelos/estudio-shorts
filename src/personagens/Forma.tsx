import { T, TRACO, sombra, useIdSvg } from "./estilo";

// Forma com cel-shading: cor base, sombra da linha `corte` para a direita e contorno grosso por cima.
// A sombra é um gradiente de corte seco (barato de rasterizar; recorte com clipPath deixava o render lento).
export const Forma: React.FC<{ d: string; cor: string; corte: number; tom?: string; traco?: number }> = (
  { d, cor, corte, tom, traco = T },
) => {
  const id = useIdSvg("f");
  return (
    <g>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={corte} x2={corte + 0.5} y1={0} y2={0}>
          <stop offset={0} stopColor={cor} />
          <stop offset={1} stopColor={tom ?? sombra(cor)} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} stroke={TRACO} strokeWidth={traco} strokeLinejoin="round" />
    </g>
  );
};

// Retângulo arredondado como path (para usar em Forma).
export const ret = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} ` +
  `L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z`;
