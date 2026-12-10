import type { FalaLinha } from "../motor/tipos";
import { AMARELO, TEXTO, TINTA } from "./estilo";

// Legenda do narrador, com a palavra atual em destaque. `t` = segundos desde o início da fala
// (palavra.inicio é relativo à fala).
export const Legenda: React.FC<{ fala: FalaLinha; t: number }> = ({ fala, t }) => (
  <div
    style={{
      ...TEXTO,
      position: "absolute",
      top: 1500,
      left: 60,
      right: 60,
      fontSize: 74,
      color: "#fff",
      WebkitTextStroke: `13px ${TINTA}`,
      paintOrder: "stroke fill",
    }}
  >
    {fala.palavras.map((p, i) => {
      const prox = fala.palavras[i + 1];
      const atual = t >= p.inicio && (!prox || t < prox.inicio);
      return (
        <span
          key={i}
          style={{ color: atual ? AMARELO : "#fff", display: "inline-block", transform: atual ? "scale(1.12)" : undefined, margin: "0 16px" }}
        >
          {p.texto}
        </span>
      );
    })}
  </div>
);
