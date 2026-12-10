import { describe, expect, it } from "vitest";
import { blocos } from "../src/texto/Legenda";

const ps = (t: string) => t.split(" ").map((texto, i) => ({ texto, inicio: i * 0.3 }));
const txt = (t: string) => blocos(ps(t)).map((b) => b.map((p) => p.texto).join(" "));

describe("legenda em blocos", () => {
  it("1 a 3 palavras por bloco; conectivo não fecha bloco", () => {
    expect(txt("Dia um a vó conta e dá uma voltinha")).toEqual(["Dia um", "a vó", "conta e dá", "uma voltinha"]);
    expect(txt("Dia quatro a família inteira gira")).toEqual(["Dia quatro", "a família", "inteira gira"]);
  });
  it("sobra de conectivo vai para o bloco anterior", () => {
    expect(txt("girar e")).toEqual(["girar e"]);
  });
  it("todo bloco tem 1 a 3 palavras e nada se perde", () => {
    const t = "Dia cinco três da manhã a vó gira deitada";
    const b = blocos(ps(t));
    expect(b.flat().map((p) => p.texto).join(" ")).toBe(t);
    for (const x of b) expect(x.length).toBeGreaterThanOrEqual(1), expect(x.length).toBeLessThanOrEqual(3);
  });
});
