import { AMARELO, TEXTO, TINTA } from "./estilo";

// Carimbo de etapa ("DIA 1"): entra grande e assenta; `pop` vai de 0 a 1 (spring).
export const Carimbo: React.FC<{ texto: string; pop: number }> = ({ texto, pop }) => (
  <div
    style={{
      ...TEXTO,
      position: "absolute",
      top: 260,
      left: 0,
      right: 0,
      fontSize: texto.length > 8 ? 92 : 150,
      color: AMARELO,
      WebkitTextStroke: `16px ${TINTA}`,
      paintOrder: "stroke fill",
      transform: `scale(${2.2 - 1.2 * pop}) rotate(-6deg)`,
    }}
  >
    {texto}
  </div>
);
