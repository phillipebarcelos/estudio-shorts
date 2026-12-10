import { FONTE } from "./fonte";

// Tipografia comum dos textos na tela: Fredoka 700 (identidade "Os Kubo").
export const TEXTO: React.CSSProperties = {
  fontFamily: FONTE,
  fontWeight: 700,
  letterSpacing: "0.04em", // a Fredoka é estreita; com o contorno grosso as letras grudariam
  wordSpacing: "0.12em",
  textAlign: "center",
  lineHeight: 1.1,
};
export const TINTA = "#111827"; // Preto Traço
export const AMARELO = "#FFD60A"; // Amarelo Solar
