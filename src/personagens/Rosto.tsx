import { T, TRACO, sombra, useIdSvg } from "./estilo";

// Rosto no estilo "Os Kubo", em coordenadas da cabeça: x de -150 a 150, y de 0 (topo) a 288 (queixo).
// As 8 expressões do motor; cada personagem acrescenta seus traços (cílios, óculos, bigode, rugas, chupeta).

const BOCA = "#5B1A1A";
const LINGUA = "#F06A7A";
const DENTE = "#FFFFFF";
const OLHO_Y = 128;
const SOBRANCELHA_Y = 48;

type Boca = "sorriso" | "o" | "confiante" | "grito" | "ondulada" | "brava" | "aberta" | "reta";
interface Expressao {
  sobL: [number, number]; // [dy, rotação] da sobrancelha esquerda
  sobR: [number, number];
  olhar: [number, number]; // deslocamento da íris
  iris: number; // escala da íris
  olho: number; // escala do olho
  palpebra: number; // 0..1, quanto a pálpebra cobre de cima
  boca: Boca;
}

export const EXPRESSOES: Record<string, Expressao> = {
  feliz: { sobL: [-4, -4], sobR: [-4, 4], olhar: [0, 2], iris: 1, olho: 1, palpebra: 0, boca: "sorriso" },
  curiosa: { sobL: [-16, -10], sobR: [0, 6], olhar: [10, -6], iris: 1, olho: 1.05, palpebra: 0, boca: "o" },
  determinada: { sobL: [4, 14], sobR: [4, -14], olhar: [0, 0], iris: 1, olho: 0.95, palpebra: 0.22, boca: "confiante" },
  assustada: { sobL: [-22, -12], sobR: [-22, 12], olhar: [0, 0], iris: 0.62, olho: 1.18, palpebra: 0, boca: "grito" },
  confusa: { sobL: [-18, -14], sobR: [6, 10], olhar: [-10, -4], iris: 1, olho: 1, palpebra: 0, boca: "ondulada" },
  brava: { sobL: [10, 24], sobR: [10, -24], olhar: [0, 4], iris: 0.9, olho: 0.92, palpebra: 0.3, boca: "brava" },
  vidrada: { sobL: [-10, 0], sobR: [-10, 0], olhar: [0, 6], iris: 1.25, olho: 1.12, palpebra: 0, boca: "aberta" },
  cansada: { sobL: [2, -10], sobR: [2, 10], olhar: [0, 8], iris: 1, olho: 1, palpebra: 0.55, boca: "reta" },
};

const OLHOS_ARREGALADOS = new Set(["assustada", "vidrada", "curiosa"]);

function desenharBoca(b: Boca, linha: string): React.ReactNode {
  switch (b) {
    case "sorriso":
      return (
        <g>
          <path d="M-62,204 Q0,211 62,204 Q56,270 0,274 Q-56,270 -62,204 Z" fill={BOCA} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
          <path d="M-50,208 Q0,214 50,208 L46,226 Q0,232 -46,226 Z" fill={DENTE} />
          <path d="M-30,262 Q0,238 30,262 Q0,272 -30,262 Z" fill={LINGUA} />
        </g>
      );
    case "o":
      return <ellipse cx={6} cy={230} rx={18} ry={22} fill={BOCA} stroke={TRACO} strokeWidth={T} />;
    case "confiante":
      return <path d="M-40,226 Q10,242 46,214" fill="none" stroke={linha} strokeWidth={T + 2} strokeLinecap="round" />;
    case "grito":
      return (
        <g>
          <ellipse cx={0} cy={240} rx={34} ry={42} fill={BOCA} stroke={TRACO} strokeWidth={T} />
          <path d="M-26,210 Q0,202 26,210 L22,222 Q0,216 -22,222 Z" fill={DENTE} />
          <ellipse cx={0} cy={264} rx={18} ry={9} fill={LINGUA} />
        </g>
      );
    case "ondulada":
      return (
        <path d="M-44,228 Q-30,214 -14,228 Q0,242 14,228 Q30,214 44,228" fill="none" stroke={linha} strokeWidth={T} strokeLinecap="round" />
      );
    case "brava":
      return (
        <g>
          <path d="M-46,240 Q0,206 46,240 L40,252 Q0,236 -40,252 Z" fill={BOCA} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
          <path d="M-34,236 Q0,216 34,236" fill="none" stroke={DENTE} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    case "aberta":
      return (
        <g>
          <path d="M-26,220 Q0,224 26,220 Q22,254 0,256 Q-22,254 -26,220 Z" fill={BOCA} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
          <ellipse cx={0} cy={248} rx={11} ry={6} fill={LINGUA} />
        </g>
      );
    case "reta":
      return <path d="M-34,230 Q0,238 34,226" fill="none" stroke={linha} strokeWidth={T} strokeLinecap="round" />;
  }
}

const Olho: React.FC<{ x: number; e: Expressao; palpebra: number; escala: number; piscando: boolean; pele: string; iris: string; cilios: boolean }> = (
  { x, e, palpebra, escala, piscando, pele, iris, cilios },
) => {
  const id = useIdSvg("o");
  const y = OLHO_Y;
  const rx = 44 * e.olho * escala;
  const ry = 50 * e.olho * escala;
  const lado = x < 0 ? -1 : 1;
  const Cilios = () =>
    cilios ? (
      <g stroke={TRACO} strokeWidth={6} strokeLinecap="round">
        {[0.5, 0.8, 1.1].map((a) => {
          const px = x + lado * rx * Math.cos(a);
          const py = y - ry * Math.sin(a) * (piscando ? 0 : 1 - palpebra * 1.4);
          return <line key={a} x1={px} y1={py} x2={px + lado * 18 * Math.cos(a - 0.3)} y2={py - 18 * Math.sin(a - 0.3)} />;
        })}
      </g>
    ) : null;
  if (piscando)
    return (
      <g>
        <path d={`M${x - rx},${y} Q${x},${y + 18} ${x + rx},${y}`} fill="none" stroke={TRACO} strokeWidth={T} strokeLinecap="round" />
        <Cilios />
      </g>
    );
  const [dx, dy] = e.olhar;
  const ri = 29 * e.iris * escala;
  const linhaPalpebra = y - ry - 4 + (2 * ry + 8) * palpebra;
  return (
    <g>
      <defs><clipPath id={id}><ellipse cx={x} cy={y} rx={rx} ry={ry} /></clipPath></defs>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <circle cx={x + dx} cy={y + dy + 4} r={ri} fill={iris} />
        <circle cx={x + dx} cy={y + dy + 4} r={ri * 0.58} fill={TRACO} />
        <circle cx={x + dx + ri * 0.35} cy={y + dy - ri * 0.3} r={ri * 0.3} fill="#fff" />
        <circle cx={x + dx - ri * 0.35} cy={y + dy + ri * 0.45} r={ri * 0.13} fill="#fff" />
        {palpebra > 0 && (
          <g>
            <rect x={x - rx - 4} y={y - ry - 4} width={2 * rx + 8} height={(2 * ry + 8) * palpebra} fill={pele} />
            <line x1={x - rx} x2={x + rx} y1={linhaPalpebra} y2={linhaPalpebra} stroke={TRACO} strokeWidth={T - 2} />
          </g>
        )}
      </g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={TRACO} strokeWidth={T} />
      <Cilios />
    </g>
  );
};

const Sobrancelha: React.FC<{ x: number; v: [number, number]; cor: string }> = ({ x, v, cor }) => (
  <rect x={-38} y={-11} width={76} height={22} rx={11} fill={cor} stroke={TRACO} strokeWidth={5}
    transform={`translate(${x},${SOBRANCELHA_Y + v[0]}) rotate(${v[1]})`} />
);

export interface TracosRosto {
  cilios?: boolean;
  labios?: string; // cor das bocas de linha (batom)
  oculos?: "retangular" | "redondo";
  corOculos?: string;
  bigode?: string; // cor do bigode
  rugas?: boolean;
  chupeta?: string; // cor da chupeta (tapa a boca, menos rindo ou gritando)
  olhos?: number; // escala dos olhos (bebê: maior)
  palpebraBase?: number; // olhar "de sono" que o personagem tem sempre
}

export const Rosto: React.FC<{ expr: string; piscando: boolean; pele: string; sobrancelha: string; iris: string; tracos: TracosRosto }> = (
  { expr, piscando, pele, sobrancelha, iris, tracos },
) => {
  const e = EXPRESSOES[expr];
  if (!e) throw new Error(`expressão desconhecida: "${expr}"`);
  const pisca = piscando && expr !== "assustada";
  const palpebra = OLHOS_ARREGALADOS.has(expr) ? e.palpebra : Math.max(e.palpebra, tracos.palpebraBase ?? 0);
  const escala = tracos.olhos ?? 1;
  const chupeta = expr !== "feliz" && expr !== "assustada" ? tracos.chupeta : undefined;
  const olho = (x: number) => (
    <Olho x={x} e={e} palpebra={palpebra} escala={escala} piscando={pisca} pele={pele} iris={iris} cilios={!!tracos.cilios} />
  );
  return (
    <g>
      <ellipse cx={-104} cy={190} rx={30} ry={17} fill="#F28B82" opacity={0.45} />
      <ellipse cx={104} cy={190} rx={30} ry={17} fill="#F28B82" opacity={0.45} />
      {tracos.rugas && (
        <g fill="none" stroke={sombra(pele, 0.35)} strokeWidth={5} strokeLinecap="round">
          <path d="M-128,110 L-142,104 M-128,128 L-144,128 M-128,146 L-142,152" />
          <path d="M128,110 L142,104 M128,128 L144,128 M128,146 L142,152" />
          <path d="M-96,182 Q-70,192 -44,182 M44,182 Q70,192 96,182" />
        </g>
      )}
      {olho(-70)}
      {olho(70)}
      {tracos.oculos === "retangular" && (
        <g fill="#ffffff" fillOpacity={0.12} stroke={tracos.corOculos ?? TRACO} strokeWidth={11}>
          <rect x={-130} y={70} width={118} height={112} rx={18} />
          <rect x={12} y={70} width={118} height={112} rx={18} />
          <path d="M-12,110 L12,110 M-130,104 L-152,98 M130,104 L152,98" fill="none" />
        </g>
      )}
      {tracos.oculos === "redondo" && (
        <g fill="#ffffff" fillOpacity={0.12} stroke={tracos.corOculos ?? "#8A6A3A"} strokeWidth={8}>
          <circle cx={-70} cy={128} r={62} />
          <circle cx={70} cy={128} r={62} />
          <path d="M-10,116 Q0,104 10,116 M-132,120 L-152,112 M132,120 L152,112" fill="none" />
        </g>
      )}
      <path d="M-4,158 Q18,162 18,178 Q14,190 -6,186" fill={sombra(pele, 0.12)} stroke={TRACO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {!chupeta && desenharBoca(e.boca, tracos.labios ?? TRACO)}
      {tracos.bigode && (
        <path d="M-74,214 Q-66,184 -24,188 Q-6,190 0,198 Q6,190 24,188 Q66,184 74,214 Q46,204 22,210 Q6,204 0,210 Q-6,204 -22,210 Q-46,204 -74,214 Z"
          fill={tracos.bigode} stroke={TRACO} strokeWidth={T - 2} strokeLinejoin="round" />
      )}
      {chupeta && (
        <g>
          <ellipse cx={0} cy={232} rx={46} ry={26} fill={chupeta} stroke={TRACO} strokeWidth={T} />
          <ellipse cx={-14} cy={224} rx={12} ry={6} fill="#fff" opacity={0.5} />
          <circle cx={0} cy={262} r={18} fill="none" stroke={TRACO} strokeWidth={T + 6} />
          <circle cx={0} cy={262} r={18} fill="none" stroke={sombra(chupeta, 0.1)} strokeWidth={T - 2} />
        </g>
      )}
      {expr === "cansada" && (
        <g fill="none" stroke="#8C6BA8" strokeWidth={6} opacity={0.6} strokeLinecap="round">
          <path d="M-104,176 Q-70,190 -36,176" />
          <path d="M36,176 Q70,190 104,176" />
        </g>
      )}
      <Sobrancelha x={-70} v={e.sobL} cor={sobrancelha} />
      <Sobrancelha x={70} v={e.sobR} cor={sobrancelha} />
    </g>
  );
};
