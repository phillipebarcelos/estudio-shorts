import { spring } from "remotion";
import type { FalaLinha } from "../motor/tipos";
import { FPS } from "../motor/linhaDoTempo";
import { AMARELO, TEXTO, TINTA } from "./estilo";

type Palavra = FalaLinha["palavras"][number];
// conectivos não terminam um bloco: puxam a palavra seguinte ("a vó", "na praça")
const CONECTIVOS = new Set(["a", "o", "as", "os", "e", "da", "de", "do", "na", "no", "em", "pra", "que"]);

/**
 * Quebra a fala em blocos de 1 a 3 palavras, para a legenda mostrar pouco texto, grande, por vez:
 * fecha o bloco com 2 palavras (se a última não for conectivo) ou com 3.
 */
export function blocos(palavras: Palavra[]): Palavra[][] {
  const out: Palavra[][] = [];
  let atual: Palavra[] = [];
  for (const p of palavras) {
    atual.push(p);
    const conectivo = CONECTIVOS.has(p.texto.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase());
    if (atual.length >= 3 || (atual.length === 2 && !conectivo)) {
      out.push(atual);
      atual = [];
    }
  }
  if (atual.length) {
    // sobra de 1 conectivo vai para o bloco anterior
    if (out.length && atual.length === 1 && CONECTIVOS.has(atual[0].texto.toLowerCase()) && out[out.length - 1].length < 3) out[out.length - 1].push(...atual);
    else out.push(atual);
  }
  return out;
}

const MOLA = { damping: 10, stiffness: 220 };

// Legenda do narrador: um bloco de 1 a 3 palavras por vez, grande, com a palavra atual em amarelo.
// `t` = segundos desde o início da fala (palavra.inicio é relativo à fala).
export const Legenda: React.FC<{ fala: FalaLinha; t: number }> = ({ fala, t }) => {
  const bs = blocos(fala.palavras);
  let i = bs.findIndex((b, k) => t >= b[0].inicio && (k === bs.length - 1 || t < bs[k + 1][0].inicio));
  if (i < 0) i = 0;
  const bloco = bs[i];
  const pop = spring({ frame: Math.round((t - bloco[0].inicio) * FPS), fps: FPS, config: MOLA });
  const grande = bloco.reduce((n, p) => n + p.texto.length, 0) > 12;
  return (
    <div
      style={{
        ...TEXTO,
        position: "absolute",
        top: 1330,
        left: 30,
        right: 30,
        fontSize: grande ? 100 : 132,
        color: "#fff",
        WebkitTextStroke: `18px ${TINTA}`,
        paintOrder: "stroke fill",
        transform: `scale(${0.55 + 0.45 * pop}) rotate(${(i % 2 ? 2 : -2) * pop}deg)`,
        textShadow: `0 10px 0 ${TINTA}`,
      }}
    >
      {bloco.map((p, k) => {
        const prox = bloco[k + 1] ?? bs[i + 1]?.[0];
        const atual = t >= p.inicio && (!prox || t < prox.inicio);
        return (
          <span
            key={k}
            style={{ color: atual ? AMARELO : "#fff", display: "inline-block", transform: atual ? "scale(1.1)" : undefined, margin: "0 24px" }}
          >
            {p.texto.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};
