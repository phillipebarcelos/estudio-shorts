import { describe, expect, it } from "vitest";
import { TRANSICAO, derivarEfeitos, duracaoDaTransicao, mudancasNaTela } from "../src/motor/efeitos";
import { resolverAcoes, resolverPlanos } from "../src/motor/linhaDoTempo";
import { episodioMinimo } from "./fixtures/episodio-minimo";
import type { Plano } from "../src/motor/tipos";

const base = (o: Partial<Plano> = {}): Plano => ({
  em: { fala: "f1" }, cenario: "casa", cam: { alvo: "rosto:mae", z: 2 },
  elenco: { mae: { expr: "feliz", pose: "solto", posicao: 300 } }, ...o,
});
function monta(planos: Plano[]) {
  const ep = episodioMinimo();
  const r = resolverPlanos({ planos }, ep.linha);
  return { ep, r, acoes: resolverAcoes(r, ep.linha) };
}

describe("derivarEfeitos", () => {
  it("troca de expressão gera boing", () => {
    const { ep, r, acoes } = monta([base(), base({ em: { fala: "f2" }, elenco: { mae: { expr: "brava", pose: "solto", posicao: 300 } } })]);
    const e = derivarEfeitos(r, acoes, ep.linha);
    expect(e.some((x) => x.som === "boing" && x.de === r[1].de)).toBe(true);
  });
  it("transformar gera puf no de da ação; cair gera splash", () => {
    const { ep, r, acoes } = monta([base({ acoes: [
      { quem: "mae", tipo: "transformar", variante: "gigante", em: { fala: "f2" } },
      { quem: "mae", tipo: "cair", em: { fala: "f3" } },
    ] })]);
    const e = derivarEfeitos(r, acoes, ep.linha);
    expect(e.find((x) => x.som === "puf")?.de).toBe(acoes[0].de);
    expect(e.find((x) => x.som === "splash")?.de).toBe(acoes[1].de);
  });
  it("fala de narrador não gera pop; de personagem gera", () => {
    const { ep, r, acoes } = monta([base()]);
    const pops = derivarEfeitos(r, acoes, ep.linha).filter((x) => x.som === "pop" && x.de < 300);
    expect(pops.map((p) => p.de)).toEqual([120, 240]);
  });
  it("corte, carimbo, tremor e efeitoExtra", () => {
    const { ep, r, acoes } = monta([base(), base({ em: { fala: "f2" }, cam: { alvo: "rosto:filho", z: 3 }, carimbo: "1", tremor: true, efeitoExtra: { som: "puf" } })]);
    const e = derivarEfeitos(r, acoes, ep.linha);
    const w = e.find((x) => x.som === "whoosh")!;
    expect(w.volume).toBe(TRANSICAO.volume);
    expect(w.duracao).toBe(duracaoDaTransicao(r[1].fim - r[1].de));
    expect(e.some((x) => x.som === "impacto" && x.volume === 0.7 && x.de === r[1].de + 2)).toBe(true);
    expect(e.some((x) => x.som === "impacto" && x.volume === 0.55 && x.de === r[1].de)).toBe(true);
    expect(e.some((x) => x.som === ("puf" as string) && x.volume === 0.5 && x.de === r[1].de)).toBe(true);
    expect([...e].sort((a, b) => a.de - b.de)).toEqual(e);
  });
});

describe("mudancasNaTela", () => {
  it("agrupa plano e ação a 2 quadros", () => {
    const { ep, r } = monta([base(), base({ em: { fala: "f2" } })]);
    const acoes = [{ quem: "mae" as const, tipo: "pular" as const, de: r[1].de + 2, quadros: 10 }];
    const m = mudancasNaTela(r, acoes, [], ep.linha, 360);
    expect(m.filter((q) => Math.abs(q - r[1].de) <= 3)).toHaveLength(1);
  });
  it("inclui objetos, falas e fim-30", () => {
    const { ep, r } = monta([base()]);
    const m = mudancasNaTela(r, [], ep.planos.objetos!, ep.linha, 360);
    expect(m).toContain(330);
    expect(m).toContain(120);
  });
});

describe("som de transição", () => {
  it("dura 25% da cena, entre 0,06 s e 0,28 s", () => {
    expect(duracaoDaTransicao(60)).toBe(15); // cena de 1 s → 0,25 s
    expect(duracaoDaTransicao(36)).toBe(9); // cena de 0,6 s → 0,15 s
    expect(duracaoDaTransicao(12)).toBe(4); // cena de 0,2 s → piso de 0,06 s
    expect(duracaoDaTransicao(600)).toBe(17); // cena longa → teto de 0,28 s
  });
  it("é mais baixo que antes", () => {
    expect(TRANSICAO.volume).toBeLessThan(0.5);
  });
});
