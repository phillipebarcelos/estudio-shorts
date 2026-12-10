import { AbsoluteFill } from "remotion";
import { FONTE, useFonte } from "./texto/fonte";
import type { Personagem as IdPersonagem } from "./motor/tipos";
import type { EstadoPersonagem } from "./motor/elenco";
import { FICHAS, Personagem } from "./personagens/Personagem";

// Folha do elenco "Os Kubo" em tamanho grande: a família lado a lado e cada um de perto, para conferir o traço.
const est = (e: Partial<EstadoPersonagem>): EstadoPersonagem => ({
  x: 0, y: 0, rotacao: 0, escala: 1, variante: "normal", visivel: true, expr: "feliz", pose: "solto", puf: 0, ...e,
});

const ORDEM: IdPersonagem[] = ["pai", "mae", "vo", "filho", "leo"];

export const Elenco: React.FC = () => {
  useFonte();
  return (
  <AbsoluteFill style={{ backgroundColor: "#F3F6FB" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <text x={540} y={70} textAnchor="middle" fontFamily={FONTE} fontWeight={700} fontSize={48} fill="#111827">OS KUBO</text>
      <g transform="translate(0,760)">
        <ellipse cx={540} cy={4} rx={520} ry={18} fill="#111827" opacity={0.1} />
        {ORDEM.map((q, i) => <Personagem key={q} quem={q} estado={est({ x: 120 + i * 210, escala: 1.1 })} quadro={0} />)}
        {ORDEM.map((q, i) => (
          <text key={q} x={120 + i * 210} y={50} textAnchor="middle" fontFamily={FONTE} fontWeight={700} fontSize={26} fill="#111827">{FICHAS[q].nome}</text>
        ))}
      </g>
      {ORDEM.map((q, i) => {
        const col = i % 3;
        const lin = Math.floor(i / 3);
        const cx = 180 + col * 360;
        const top = 860 + lin * 530;
        return (
          <g key={q}>
            <rect x={cx - 170} y={top} width={340} height={500} rx={24} fill="#fff" stroke="#111827" strokeWidth={4} />
            <svg x={cx - 170} y={top} width={340} height={500} viewBox="-230 -660 460 680">
              <Personagem quem={q} estado={est({ pose: i % 2 ? "maos-na-cintura" : "celular", expr: ["determinada", "brava", "curiosa", "assustada", "vidrada"][i] })} quadro={0} />
            </svg>
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);
};
