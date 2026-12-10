import type { Personagem } from "../motor/tipos";
import { TEXTO, TINTA } from "./estilo";

export const NOMES: Record<Personagem, string> = { mae: "DONA KÁTIA", filho: "CAIO", pai: "SEU KUBO", vo: "VÓ DITA", leo: "LEO" };
// fundo e cor do nome seguem a roupa de cada um (paleta Os Kubo)
const FUNDO: Record<Personagem, string> = { mae: "#EDE4FF", filho: "#FFF3B8", pai: "#D5F5E8", vo: "#FFE0EF", leo: "#D2F4EF" };
const COR_NOME: Record<Personagem, string> = { mae: "#6D3FD8", filho: "#B07A00", pai: "#0B7F5A", vo: "#C2307C", leo: "#0D8F84" };

const LARGURA = 1080;
const MARGEM = 90;
const DESVIO_CAUDA = 250; // a ponta se desloca no máximo isso a partir do centro, para não sair do balão

// Balão da fala de um personagem. Fora de cena, mostra o nome de quem fala. `caudaX` é o x na tela
// de quem fala (quando aparece), para a ponta apontar para ele; `pop` vai de 0 a 1 (spring).
export const Balao: React.FC<{ quem: Personagem; texto: string; foraDeCena: boolean; caudaX?: number; pop: number }> = (
  { quem, texto, foraDeCena, caudaX, pop },
) => {
  const centro = LARGURA / 2;
  const cauda = Math.min(centro + DESVIO_CAUDA, Math.max(centro - DESVIO_CAUDA, caudaX ?? centro)) - MARGEM;
  return (
    <div
      style={{
        position: "absolute",
        top: 140,
        left: MARGEM,
        right: MARGEM,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${0.6 + 0.4 * pop})`,
        transformOrigin: `${cauda}px 100%`,
      }}
    >
      <div
        style={{
          ...TEXTO,
          position: "relative",
          background: FUNDO[quem],
          border: `9px solid ${TINTA}`,
          borderRadius: 48,
          padding: "34px 44px",
          fontSize: 72,
          color: TINTA,
        }}
      >
        {foraDeCena && <div style={{ fontSize: 38, color: COR_NOME[quem], marginBottom: 6 }}>{NOMES[quem]} (fora da tela)</div>}
        {texto}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: -52,
          left: cauda - 30,
          width: 0,
          height: 0,
          borderLeft: "30px solid transparent",
          borderRight: "30px solid transparent",
          borderTop: `52px solid ${TINTA}`,
        }}
      />
    </div>
  );
};
