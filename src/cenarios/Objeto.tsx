import { Bloco } from "../personagens/Bloco";

const TINTA = "#1d1d2b";

// Cada objeto é desenhado com a base no ponto (0,0): (x, y) do episódio é onde ele se apoia.
const OBJETOS: Record<string, React.FC> = {
  celular: () => (
    <g>
      <circle cx={0} cy={-70} r={110} fill="#9fe8ff" opacity={0.25} />
      <Bloco x={-40} y={-140} w={80} h={140} cor="#222" r={10} />
      <rect x={-32} y={-130} width={64} height={112} rx={4} fill="#9fe8ff" />
      <rect x={-10} y={-14} width={20} height={6} rx={3} fill="#555" />
    </g>
  ),
  controle: () => (
    <g>
      <Bloco x={-110} y={-70} w={70} h={70} cor="#3a3f4b" r={16} />
      <Bloco x={40} y={-70} w={70} h={70} cor="#3a3f4b" r={16} />
      <Bloco x={-90} y={-110} w={180} h={72} cor="#4a5060" r={14} />
      <rect x={-72} y={-84} width={44} height={14} fill="#f4f4f4" />
      <rect x={-57} y={-99} width={14} height={44} fill="#f4f4f4" />
      <circle cx={42} cy={-86} r={10} fill="#ff5e7e" stroke={TINTA} strokeWidth={3} />
      <circle cx={66} cy={-70} r={10} fill="#ffd23c" stroke={TINTA} strokeWidth={3} />
    </g>
  ),
  bolo: () => (
    <g>
      <Bloco x={-140} y={-22} w={280} h={22} cor="#eeeeee" r={6} />
      <Bloco x={-110} y={-150} w={220} h={130} cor="#8a4b2a" r={8} />
      <rect x={-110} y={-96} width={220} height={18} fill="#f7c4d4" />
      <Bloco x={-116} y={-166} w={232} h={36} cor="#f7c4d4" r={10} />
      {[-70, -20, 40].map((x, i) => (
        <rect key={i} x={x} y={-138} width={18} height={26 + i * 8} rx={9} fill="#f7c4d4" />
      ))}
      {[-60, 0, 60].map((x) => (
        <g key={x}>
          <Bloco x={x - 8} y={-230} w={16} h={66} cor={x === 0 ? "#7fc4ff" : "#ffd23c"} r={3} />
          <path d={`M${x},-262 q14,16 0,30 q-14,-14 0,-30 Z`} fill="#ff8a3d" stroke={TINTA} strokeWidth={3} />
        </g>
      ))}
    </g>
  ),
  placa: () => (
    <g>
      <Bloco x={-14} y={-260} w={28} h={260} cor="#8a5a2b" r={4} />
      <Bloco x={-130} y={-360} w={260} h={150} cor="#ffd23c" r={10} />
      <Bloco x={-16} y={-338} w={32} h={70} cor={TINTA} r={6} />
      <Bloco x={-16} y={-256} w={32} h={28} cor={TINTA} r={6} />
    </g>
  ),
  relogio: () => (
    <g>
      <Bloco x={-80} y={-230} w={44} h={34} cor="#c9c9c9" r={10} />
      <Bloco x={36} y={-230} w={44} h={34} cor="#c9c9c9" r={10} />
      <Bloco x={-60} y={-24} w={24} h={24} cor="#4a4f5c" r={4} />
      <Bloco x={36} y={-24} w={24} h={24} cor="#4a4f5c" r={4} />
      <Bloco x={-80} y={-206} w={160} h={186} cor="#e84a5f" r={22} />
      <Bloco x={-58} y={-184} w={116} h={116} cor="#ffffff" r={14} />
      <rect x={-4} y={-160} width={8} height={36} rx={4} fill={TINTA} />
      <rect x={-4} y={-130} width={30} height={8} rx={4} fill={TINTA} />
    </g>
  ),
};

// Surge com um "pop" (passa um pouco do tamanho e volta) conforme surgimento vai de 0 a 1.
const pop = (t: number) => {
  const u = Math.min(1, Math.max(0, t));
  const k = 1.70158;
  return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2);
};

export const ObjetoCena: React.FC<{ tipo: string; x: number; y: number; surgimento: number }> = ({ tipo, x, y, surgimento }) => {
  const Desenho = OBJETOS[tipo];
  if (!Desenho) throw new Error(`objeto desconhecido: "${tipo}"`);
  return (
    <g transform={`translate(${x},${y}) scale(${pop(surgimento)})`} opacity={Math.min(1, surgimento * 3)}>
      <Desenho />
    </g>
  );
};
