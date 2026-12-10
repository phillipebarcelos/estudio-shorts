import { useId } from "react";

// Traço e cores-base da identidade "Os Kubo" (fontes/identidade.jpeg).
export const TRACO = "#111827"; // Preto Traço
export const T = 9; // espessura do contorno, em unidades do desenho
export const PALETA = {
  amarelo: "#FFD60A", azul: "#1D63FF", vermelho: "#FF3B30", verde: "#10B981", roxo: "#8B5CF6", traco: TRACO,
};

const canal = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);

export function misturar(a: string, b: string, t: number): string {
  const v = [0, 1, 2].map((i) => Math.round(canal(a, i) + (canal(b, i) - canal(a, i)) * t).toString(16).padStart(2, "0"));
  return `#${v.join("")}`;
}

// Tom de sombra do cel-shading: a cor um pouco mais escura e quente.
export const sombra = (cor: string, t = 0.2) => misturar(cor, "#2a1a3a", t);

// id estável por posição na árvore (mesmo desenho → mesmo SVG), seguro para url(#...).
export function useIdSvg(prefixo: string): string {
  return prefixo + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}
