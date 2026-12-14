import { describe, expect, it } from "vitest";
import { RODIZIO_TRANSICAO, TRANSICAO, VOLUME, derivarEfeitos, duracaoDaTransicao, mudancasNaTela } from "../src/motor/efeitos";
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
  it("troca de expressão gera um som de transição baixo (não mais boing)", () => {
    const { ep, r, acoes } = monta([base(), base({ em: { fala: "f2" }, elenco: { mae: { expr: "brava", pose: "solto", posicao: 300 } } })]);
    const e = derivarEfeitos(r, acoes, ep.linha).filter((x) => x.de === r[1].de && x.som !== "pop");
    expect(e).toHaveLength(1);
    expect(RODIZIO_TRANSICAO).toContain(e[0].som);
    expect(e[0].volume).toBe(TRANSICAO.volume);
  });
  it("rodízio: cortes seguidos usam sons diferentes; cenário novo usa sopro; um som só por plano", () => {
    const ancoras = [{ fala: "f1" }, { fala: "f1", palavra: 1 }, { fala: "f1", palavra: 2 }, { fala: "f2" }, { fala: "f2", palavra: 1 }, { fala: "f3" }];
    const { ep, r, acoes } = monta(ancoras.map((em, i) => base({ em, cam: { alvo: "rosto:mae", z: i % 2 ? 4 : 2 } })));
    const t = derivarEfeitos(r, acoes, ep.linha).filter((x) => x.volume === TRANSICAO.volume);
    expect(t).toHaveLength(5);
    for (let k = 1; k < t.length; k++) expect(t[k].som).not.toBe(t[k - 1].som);
    const c = monta([base(), base({ em: { fala: "f2" }, cenario: "rua" })]);
    expect(derivarEfeitos(c.r, c.acoes, c.ep.linha).find((x) => x.de === c.r[1].de && x.som !== "pop")?.som).toBe("sopro");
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
    const w = e.find((x) => x.volume === TRANSICAO.volume)!;
    expect(RODIZIO_TRANSICAO).toContain(w.som);
    expect(w.duracao).toBe(duracaoDaTransicao(r[1].fim - r[1].de));
    expect(e.some((x) => x.som === "impacto" && x.volume === VOLUME.carimbo && x.de === r[1].de + 2)).toBe(true);
    expect(e.some((x) => x.som === "impacto" && x.volume === VOLUME.tremor && x.de === r[1].de)).toBe(true);
    expect(e.some((x) => x.som === ("puf" as string) && x.volume === 0.5 && x.de === r[1].de)).toBe(true);
    expect([...e].sort((a, b) => a.de - b.de)).toEqual(e);
  });
});

describe("som de ação contínua", () => {
  it("giros emendados da mesma pessoa soam uma vez; outra pessoa ou depois de uma pausa soa de novo", () => {
    const { ep, r } = monta([base()]);
    const g = (quem: "mae" | "filho", de: number) => ({ quem, tipo: "girar" as const, de, quadros: 30 });
    const acoes = [g("mae", 0), g("mae", 30), g("mae", 62), g("filho", 40), g("mae", 200)];
    const giros = derivarEfeitos(r, acoes, ep.linha).filter((x) => x.som === "giro").map((x) => x.de);
    expect(giros).toEqual([0, 40, 200]);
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
  it("é bem baixo: no máximo 0,04, abaixo de todos os outros efeitos", () => {
    expect(TRANSICAO.volume).toBeLessThanOrEqual(0.04);
    for (const v of Object.values(VOLUME)) expect(TRANSICAO.volume).toBeLessThan(v);
  });
});
