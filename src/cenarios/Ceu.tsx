import { CHAO_Y } from "../motor/elenco";
import { Bloco } from "../personagens/Bloco";

// Peças comuns aos cenários. O mundo tem 1080×1920 e o chão em CHAO_Y; tudo é desenhado bem além
// das bordas para a câmera poder abrir (grupo) ou tremer sem mostrar vazio.
export const ESQ = -1600;
export const DIR = 2680;
export const TOPO = -2200;
export const FUNDO = 3800;

export const Ceu: React.FC<{ quadro: number; noite?: boolean; id: string }> = ({ quadro, noite, id }) => (
  <g>
    <defs>
      <linearGradient id={`ceu-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={noite ? "#0b1440" : "#5cc2ff"} />
        <stop offset="1" stopColor={noite ? "#2a3b7a" : "#d6f1ff"} />
      </linearGradient>
    </defs>
    <rect x={ESQ} y={TOPO} width={DIR - ESQ} height={CHAO_Y - TOPO} fill={`url(#ceu-${id})`} />
    {noite ? (
      <>
        <Bloco x={820} y={260} w={120} h={120} cor="#fff6c8" r={16} />
        <Estrelas quadro={quadro} />
      </>
    ) : (
      [[100, 420], [700, 260], [380, 700], [950, 560]].map(([cx, cy], i) => {
        const x = ((((cx + quadro * (0.4 + i * 0.1)) % 1500) + 1500) % 1500) - 250; // módulo sempre positivo (quadro < 0 no Studio)
        return (
          <g key={i} opacity={0.95}>
            <Bloco x={x} y={cy} w={180} h={60} cor="#ffffff" r={10} />
            <Bloco x={x + 40} y={cy - 40} w={90} h={50} cor="#ffffff" r={10} />
          </g>
        );
      })
    )}
  </g>
);

export const Estrelas: React.FC<{ quadro: number }> = ({ quadro }) => (
  <g>
    {Array.from({ length: 22 }).map((_, i) => (
      <rect key={i} x={((i * 173) % 1300) - 100} y={120 + ((i * 97) % 760)} width={10} height={10} fill="#fff"
        opacity={0.5 + 0.5 * Math.sin(quadro / 8 + i)} />
    ))}
  </g>
);

export const Poste: React.FC<{ x: number; noite?: boolean }> = ({ x, noite }) => (
  <g>
    {noite && <circle cx={x} cy={CHAO_Y - 560} r={170} fill="#ffe27a" opacity={0.28} />}
    <Bloco x={x - 14} y={CHAO_Y - 540} w={28} h={540} cor="#4a4f5c" r={4} />
    <Bloco x={x - 50} y={CHAO_Y - 600} w={100} h={64} cor={noite ? "#ffe27a" : "#f4f1dc"} r={10} />
  </g>
);
