import { spring } from "remotion";
import { FPS } from "../motor/linhaDoTempo";
import { AMARELO, TEXTO, TINTA } from "./estilo";

const CORAL = "#FF5A36";
const MOLA = { damping: 9, stiffness: 200 };
const RAIOS = 14;

// Carimbo de etapa ("DIA 1"): cai do alto girando, bate, treme e fica pulsando sobre um sol de raios.
// `desde` = quadros desde que o carimbo entrou.
export const Carimbo: React.FC<{ texto: string; desde: number }> = ({ texto, desde }) => {
  const pop = spring({ frame: desde, fps: FPS, config: MOLA });
  const batida = Math.max(0, 1 - Math.abs(desde - 8) / 8); // tremor logo depois de bater
  const pulso = 1 + 0.035 * Math.sin(desde / 6);
  const giro = -6 - 18 * (1 - pop) + 1.5 * Math.sin(desde / 9) + Math.sin(desde * 2.1) * 4 * batida;
  const escala = (2.6 - 1.6 * pop) * pulso;
  const longo = texto.length > 8;
  return (
    <div style={{ position: "absolute", top: 200, left: 0, right: 0, height: 360, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <svg width={720} height={720} viewBox="-360 -360 720 720" style={{ position: "absolute", opacity: 0.9 * pop, transform: `rotate(${desde * 0.8}deg) scale(${pop})` }}>
        {Array.from({ length: RAIOS }, (_, k) => {
          const a = (k / RAIOS) * 2 * Math.PI, b = a + Math.PI / RAIOS;
          return <polygon key={k} points={`0,0 ${360 * Math.cos(a)},${360 * Math.sin(a)} ${360 * Math.cos(b)},${360 * Math.sin(b)}`} fill={AMARELO} opacity={0.35} />;
        })}
      </svg>
      <div
        style={{
          ...TEXTO,
          position: "relative",
          background: CORAL,
          border: `12px solid ${TINTA}`,
          borderRadius: 40,
          boxShadow: `0 16px 0 ${TINTA}`,
          padding: longo ? "10px 40px" : "4px 56px 14px",
          fontSize: longo ? 110 : 180,
          color: AMARELO,
          WebkitTextStroke: `16px ${TINTA}`,
          paintOrder: "stroke fill",
          transform: `scale(${escala}) rotate(${giro}deg)`,
        }}
      >
        {texto}
      </div>
    </div>
  );
};
