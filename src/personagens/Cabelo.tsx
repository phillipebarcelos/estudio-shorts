import { Forma, ret } from "./Forma";
import { T, TRACO, sombra } from "./estilo";

// Cabelos e chapéus, em coordenadas da cabeça (x de -150 a 150, y de 0 no topo a 288 no queixo).
// "tras" vai antes da cabeça; "frente" vai depois da cabeça e antes do rosto (olhos e sobrancelhas ficam por cima).
export type Penteado = "bone" | "coque" | "social" | "branco" | "baguncado";

// Quanto o penteado sobe acima do topo da cabeça (unidades da cabeça).
export const ACIMA_DA_CABECA: Record<Penteado, number> = { bone: 156, coque: 142, social: 34, branco: 110, baguncado: 80 };

export interface CoresCabelo { cabelo: string; acessorio: string; grisalho?: string }

const Nuvem: React.FC<{ bolas: [number, number, number][]; cor: string }> = ({ bolas, cor }) => (
  <g>
    {bolas.map(([x, y, r], i) => <circle key={`c${i}`} cx={x} cy={y} r={r} fill={TRACO} stroke={TRACO} strokeWidth={T * 2} />)}
    {bolas.map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r} fill={cor} />)}
    {bolas.filter(([x]) => x > 40).map(([x, y, r], i) => (
      <path key={`s${i}`} d={`M${x + r * 0.2},${y - r * 0.75} A${r},${r} 0 0 1 ${x + r * 0.2},${y + r * 0.75}`} fill="none" stroke={sombra(cor, 0.12)} strokeWidth={r * 0.35} />
    ))}
  </g>
);

export const CabeloTras: React.FC<{ tipo: Penteado; c: CoresCabelo }> = ({ tipo, c }) => {
  switch (tipo) {
    case "bone":
      return <path d="M-150,24 L-262,66 Q-276,76 -262,86 L-140,66 Z" fill={sombra(c.acessorio, 0.25)} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />;
    case "coque":
      return (
        <g>
          <Forma d="M-172,20 L-172,250 Q-172,268 -152,268 L-120,268 L-120,20 Z" cor={c.cabelo} corte={-150} />
          <Forma d="M172,20 L172,250 Q172,268 152,268 L120,268 L120,20 Z" cor={c.cabelo} corte={150} />
          <Forma d="M-62,-82 A62,62 0 1 1 62,-82 A62,62 0 1 1 -62,-82 Z" cor={c.cabelo} corte={20} />
          <path d="M-30,-120 Q0,-100 6,-60 M18,-130 Q40,-100 30,-56" fill="none" stroke={sombra(c.cabelo, 0.35)} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case "branco":
      return <Nuvem bolas={[[0, -70, 40]]} cor={c.cabelo} />;
    default:
      return null;
  }
};

export const CabeloFrente: React.FC<{ tipo: Penteado; c: CoresCabelo }> = ({ tipo, c }) => {
  switch (tipo) {
    case "bone": {
      const bone = c.acessorio;
      return (
        <g>
          <path d="M-152,4 L-110,4 L-112,66 L-152,96 Z" fill={c.cabelo} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
          <path d="M152,4 L110,4 L112,66 L152,96 Z" fill={c.cabelo} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
          <Forma d="M-166,26 Q-170,-134 0,-140 Q170,-134 166,26 Q0,8 -166,26 Z" cor={bone} corte={110} />
          <rect x={-14} y={-156} width={28} height={20} rx={8} fill={bone} stroke={TRACO} strokeWidth={T - 2} />
          <path d="M0,-138 L0,-64" stroke={TRACO} strokeWidth={4} opacity={0.4} />
          <path d="M-70,18 Q-72,-64 0,-68 Q72,-64 70,18 Z" fill={c.cabelo} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
          <path d="M-46,-14 L-20,-96 L4,-34 L30,-106 L44,-18 Z" fill={c.cabelo} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
          <path d="M-20,-68 L0,-34 M24,-74 L30,-38" stroke={sombra(c.cabelo, 0.35)} strokeWidth={6} strokeLinecap="round" />
          <rect x={-84} y={-6} width={168} height={32} rx={14} fill={bone} stroke={TRACO} strokeWidth={T} />
          {[-48, -16, 16, 48].map((x) => <circle key={x} cx={x} cy={10} r={5} fill={sombra(bone, 0.3)} />)}
          <path d="M-20,24 L-42,82 L-6,54 L4,90 L24,30 Z" fill={c.cabelo} stroke={TRACO} strokeWidth={T - 2} strokeLinejoin="round" />
        </g>
      );
    }
    case "coque":
      return (
        <g>
          <Forma d="M-170,150 L-170,10 Q-170,-36 -118,-38 L118,-38 Q170,-36 170,10 L170,150 Q152,162 134,150 L128,40 Q70,14 18,38 Q-40,4 -126,42 L-136,150 Q-152,162 -170,150 Z"
            cor={c.cabelo} corte={120} />
          <path d="M-90,-10 Q-40,-30 10,-6 M40,-20 Q90,-30 130,6" fill="none" stroke={sombra(c.cabelo, 0.35)} strokeWidth={6} strokeLinecap="round" />
          <Forma d={ret(-62, -52, 124, 34, 14)} cor={c.acessorio} corte={30} traco={T - 2} />
          {[-34, 0, 34].map((x) => <circle key={x} cx={x} cy={-35} r={5} fill="#fff" opacity={0.7} />)}
        </g>
      );
    case "social": {
      const g = c.grisalho ?? c.cabelo;
      return (
        <g>
          <Forma d="M-164,124 L-164,12 Q-164,-32 -112,-34 L112,-34 Q164,-32 164,12 L164,124 L138,124 L134,40 Q86,26 44,44 Q-6,16 -60,40 Q-100,26 -134,40 L-138,124 Z"
            cor={c.cabelo} corte={120} />
          <path d="M-161,58 L-140,58 L-138,121 L-161,121 Z M161,58 L140,58 L138,121 L161,121 Z" fill={g} />
          <path d="M-161,70 L-142,70 M-161,90 L-142,90 M161,70 L142,70 M161,90 L142,90" stroke={sombra(g, 0.25)} strokeWidth={4} />
          <path d="M-164,124 L-164,12 Q-164,-32 -112,-34 L112,-34 Q164,-32 164,12 L164,124 L138,124 L134,40 Q86,26 44,44 Q-6,16 -60,40 Q-100,26 -134,40 L-138,124 Z"
            fill="none" stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
          <path d="M-60,4 Q-20,-14 30,2" fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.25} />
        </g>
      );
    }
    case "branco":
      return <Nuvem bolas={[[-150, 40, 46], [-110, -6, 52], [-40, -30, 56], [40, -30, 56], [110, -6, 52], [150, 40, 46], [-160, 120, 32], [160, 120, 32]]} cor={c.cabelo} />;
    case "baguncado":
      return (
        <g>
          <Forma d="M-162,110 L-162,20 L-184,-8 L-136,-4 L-128,-52 L-86,-20 L-52,-74 L-14,-24 L28,-80 L56,-22 L104,-60 L112,-6 L170,-18 L162,24 L162,110 L140,110 L136,46 Q70,62 20,40 Q-40,66 -136,46 L-140,110 Z"
            cor={c.cabelo} corte={110} />
          <path d="M-60,-20 L-40,12 M20,-30 L30,10 M90,-10 L96,20" stroke={sombra(c.cabelo, 0.35)} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
  }
};
