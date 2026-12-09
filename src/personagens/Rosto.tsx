// Expressões do spike (Mae.tsx), generalizadas por cor de pele e de sobrancelha.
// O rosto é desenhado nas coordenadas do spike e deslocado para que a linha dos olhos fique em y=0;
// Personagem.tsx o posiciona e escala conforme a cabeça de cada um.

const TINTA = "#1d1d2b";
const ESCURO = "#5b1a1a";
const LINHA_OLHOS = -335; // y dos olhos no desenho original

type Desenho = {
  sobL: [number, number]; // [deslocamento y, rotação] sobrancelha esquerda
  sobR: [number, number];
  pupila: [number, number, number, number]; // dx, dy, largura, altura
  olhoEscala: number;
  palpebra: number; // 0..1 quanto da parte de cima do olho fica coberta
  boca: React.ReactNode;
};

export const EXPRESSOES: Record<string, Desenho> = {
  feliz: {
    sobL: [0, 0], sobR: [0, 0], pupila: [0, 2, 18, 24], olhoEscala: 1, palpebra: 0,
    boca: <path d="M-40,-292 Q0,-236 40,-292 Z" fill={ESCURO} stroke={TINTA} strokeWidth={5} />,
  },
  curiosa: {
    sobL: [-10, -6], sobR: [0, 4], pupila: [7, -5, 18, 24], olhoEscala: 1, palpebra: 0,
    boca: <circle cx={4} cy={-280} r={11} fill={ESCURO} stroke={TINTA} strokeWidth={5} />,
  },
  determinada: {
    sobL: [2, 12], sobR: [2, -12], pupila: [0, 0, 18, 24], olhoEscala: 1, palpebra: 0.15,
    boca: <path d="M-34,-286 Q0,-266 34,-286" fill="none" stroke={TINTA} strokeWidth={9} strokeLinecap="round" />,
  },
  assustada: {
    sobL: [-16, -10], sobR: [-16, 10], pupila: [0, 0, 11, 13], olhoEscala: 1.2, palpebra: 0,
    boca: <ellipse cx={0} cy={-276} rx={22} ry={30} fill={ESCURO} stroke={TINTA} strokeWidth={5} />,
  },
  confusa: {
    sobL: [-14, -12], sobR: [5, 10], pupila: [-7, -2, 18, 24], olhoEscala: 1, palpebra: 0,
    boca: (
      <path d="M-32,-282 L-16,-290 L0,-280 L16,-290 L32,-282" fill="none" stroke={TINTA} strokeWidth={8}
        strokeLinejoin="round" strokeLinecap="round" />
    ),
  },
  brava: {
    sobL: [8, 24], sobR: [8, -24], pupila: [0, 3, 18, 22], olhoEscala: 0.95, palpebra: 0.25,
    boca: <path d="M-34,-278 Q0,-294 34,-278" fill="none" stroke={TINTA} strokeWidth={10} strokeLinecap="round" />,
  },
  vidrada: {
    sobL: [-6, 0], sobR: [-6, 0], pupila: [0, 8, 10, 12], olhoEscala: 1.15, palpebra: 0,
    boca: <ellipse cx={0} cy={-280} rx={12} ry={9} fill={ESCURO} stroke={TINTA} strokeWidth={5} />,
  },
  cansada: {
    sobL: [0, -12], sobR: [0, 12], pupila: [0, 6, 18, 20], olhoEscala: 1, palpebra: 0.55,
    boca: (
      <path d="M-26,-280 Q-13,-288 0,-280 Q13,-272 26,-280" fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
    ),
  },
};

const Olho: React.FC<{ x: number; d: Desenho; piscando: boolean; pele: string }> = ({ x, d, piscando, pele }) => {
  const [dx, dy, pw, ph] = d.pupila;
  const w = 40 * d.olhoEscala;
  const h = 44 * d.olhoEscala;
  const y = LINHA_OLHOS;
  if (piscando) return <rect x={x - w / 2} y={y - 4} width={w} height={8} rx={4} fill={TINTA} />;
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} fill="#fff" stroke={TINTA} strokeWidth={4} />
      <rect x={x - pw / 2 + dx} y={y - ph / 2 + dy} width={pw} height={ph} rx={4} fill={TINTA} />
      <rect x={x - pw / 2 + dx + 3} y={y - ph / 2 + dy + 3} width={6} height={6} fill="#fff" />
      {d.palpebra > 0 && <rect x={x - w / 2 - 2} y={y - h / 2 - 2} width={w + 4} height={(h + 4) * d.palpebra} fill={pele} />}
    </g>
  );
};

const Sobrancelha: React.FC<{ x: number; v: [number, number]; cor: string }> = ({ x, v, cor }) => (
  <rect x={-23} y={-6} width={46} height={12} rx={4} fill={cor} transform={`translate(${x},${-374 + v[0]}) rotate(${v[1]})`} />
);

const Oculos: React.FC = () => (
  <g fill="#ffffff" fillOpacity={0.15} stroke="#3a2a20" strokeWidth={7}>
    <rect x={-74} y={-364} width={64} height={58} rx={10} />
    <rect x={10} y={-364} width={64} height={58} rx={10} />
    <path d="M-10,-340 L10,-340" fill="none" />
  </g>
);

export const Rosto: React.FC<{
  expr: string;
  pele: string;
  sobrancelha: string;
  piscando: boolean;
  oculos?: boolean;
  bigode?: string; // cor do bigode
}> = ({ expr, pele, sobrancelha, piscando, oculos, bigode }) => {
  const d = EXPRESSOES[expr];
  if (!d) throw new Error(`expressão desconhecida: "${expr}"`);
  const pisca = piscando && expr !== "assustada";
  return (
    <g transform={`translate(0,${-LINHA_OLHOS})`}>
      <rect x={-78} y={-306} width={26} height={14} rx={7} fill="#ff8a8a" opacity={0.55} />
      <rect x={52} y={-306} width={26} height={14} rx={7} fill="#ff8a8a" opacity={0.55} />
      <Olho x={-42} d={d} piscando={pisca} pele={pele} />
      <Olho x={42} d={d} piscando={pisca} pele={pele} />
      {oculos && <Oculos />}
      <Sobrancelha x={-42} v={d.sobL} cor={sobrancelha} />
      <Sobrancelha x={42} v={d.sobR} cor={sobrancelha} />
      {d.boca}
      {bigode && (
        <g>
          <rect x={-46} y={-322} width={44} height={17} rx={7} fill={bigode} stroke={TINTA} strokeWidth={4} />
          <rect x={2} y={-322} width={44} height={17} rx={7} fill={bigode} stroke={TINTA} strokeWidth={4} />
        </g>
      )}
      {expr === "cansada" && (
        <>
          <rect x={-60} y={-308} width={36} height={6} rx={3} fill="#7a5a8a" opacity={0.6} />
          <rect x={24} y={-308} width={36} height={6} rx={3} fill="#7a5a8a" opacity={0.6} />
        </>
      )}
    </g>
  );
};
