import { describe, expect, it } from "vitest";
import { episodioMinimo } from "./fixtures/episodio-minimo";
import { CHAO_Y, estadoDoElenco, objetosVisiveis } from "../src/motor/elenco";
import { resolverAcoes, resolverPlanos } from "../src/motor/linhaDoTempo";
import type { Acao, Plano } from "../src/motor/tipos";

function monta(acoes: Acao[], posicao = 100) {
  const ep = episodioMinimo();
  const plano: Plano = {
    em: { fala: "f1" }, cenario: "casa", cam: { alvo: "grupo", z: 1 },
    elenco: { mae: { expr: "feliz", pose: "solto", posicao } }, acoes,
  };
  const planos = resolverPlanos({ planos: [plano] }, ep.linha);
  return { ep, plano: planos[0], acoes: resolverAcoes(planos, ep.linha) };
}

describe("estadoDoElenco", () => {
  it("sem ações = elenco do plano", () => {
    const { plano } = monta([]);
    const e = estadoDoElenco(plano, [], 10).mae!;
    expect(e).toMatchObject({ x: 100, y: CHAO_Y, rotacao: 0, escala: 1, variante: "normal", visivel: true, expr: "feliz", pose: "solto", puf: 0 });
    expect(estadoDoElenco(plano, [], 10).filho).toBeUndefined();
  });

  it("pular: origem, pico no meio, destino", () => {
    const { plano, acoes } = monta([{ quem: "mae", tipo: "pular", ate: 300, duracao: 40 / 60 }]);
    const a = acoes[0];
    expect(estadoDoElenco(plano, acoes, a.de).mae!.x).toBe(100);
    const meio = estadoDoElenco(plano, acoes, a.de + a.quadros / 2).mae!;
    expect(Math.abs(meio.y - (CHAO_Y - 320))).toBeLessThanOrEqual(1);
    const fim = estadoDoElenco(plano, acoes, a.de + a.quadros).mae!;
    expect(fim.x).toBe(300);
    expect(fim.y).toBe(CHAO_Y);
  });

  it("sair: depois do fim fica invisível", () => {
    const { plano, acoes } = monta([{ quem: "mae", tipo: "sair" }]);
    const a = acoes[0];
    expect(estadoDoElenco(plano, acoes, a.de + 1).mae!.visivel).toBe(true);
    expect(estadoDoElenco(plano, acoes, a.de + a.quadros).mae!.visivel).toBe(false);
  });

  it("entrar: começa fora da tela e termina na posição", () => {
    const { plano, acoes } = monta([{ quem: "mae", tipo: "entrar" }]);
    const a = acoes[0];
    expect(estadoDoElenco(plano, acoes, a.de).mae!.x).toBe(100 - 900);
    expect(estadoDoElenco(plano, acoes, a.de + a.quadros).mae!.x).toBe(100);
  });

  it("transformar gigante: troca no quadro de", () => {
    const ep = episodioMinimo();
    const plano = resolverPlanos({ planos: [{ em: { fala: "f1" }, cenario: "casa", cam: { alvo: "grupo", z: 1 }, elenco: { mae: { expr: "a", pose: "b", posicao: 0 } }, acoes: [{ quem: "mae", tipo: "transformar", variante: "gigante", em: { fala: "f1", palavra: 2 } }] }] }, ep.linha);
    const acoes = resolverAcoes(plano, ep.linha);
    const de = acoes[0].de;
    const antes = estadoDoElenco(plano[0], acoes, de - 1).mae!;
    expect(antes.escala).toBe(1);
    expect(antes.variante).toBe("normal");
    const em0 = estadoDoElenco(plano[0], acoes, de).mae!;
    expect(em0.variante).toBe("gigante");
    expect(em0.escala).toBe(1.8);
    const meio = estadoDoElenco(plano[0], acoes, de + Math.round(acoes[0].quadros / 2)).mae!;
    expect(meio.puf).toBeGreaterThan(0.9);
    expect(estadoDoElenco(plano[0], acoes, de + acoes[0].quadros + 5).mae!.variante).toBe("gigante");
  });

  it("andar e pular sobrepostos: x segue o pulo", () => {
    const { plano, acoes } = monta([
      { quem: "mae", tipo: "andar", ate: 500, duracao: 1 },
      { quem: "mae", tipo: "pular", ate: 200, duracao: 0.5, em: { fala: "f1", palavra: 1 } },
    ]);
    const pulo = acoes[1];
    const x = estadoDoElenco(plano, acoes, pulo.de + pulo.quadros).mae!.x;
    expect(x).toBe(200);
    const meio = estadoDoElenco(plano, acoes, pulo.de + 5).mae!.x;
    expect(meio).toBeLessThan(260);
  });

  it("tremer termina no base e oscila", () => {
    const { plano, acoes } = monta([{ quem: "mae", tipo: "tremer" }]);
    const a = acoes[0];
    const xs = Array.from({ length: a.quadros }, (_, i) => estadoDoElenco(plano, acoes, a.de + i).mae!.x);
    expect(Math.max(...xs.map((x) => Math.abs(x - 100)))).toBeGreaterThan(5);
    expect(estadoDoElenco(plano, acoes, a.de + a.quadros).mae!.x).toBe(100);
  });

  it("girar: 0→360 e volta a 0", () => {
    const { plano, acoes } = monta([{ quem: "mae", tipo: "girar" }]);
    const a = acoes[0];
    expect(estadoDoElenco(plano, acoes, a.de + a.quadros / 2).mae!.rotacao).toBeGreaterThan(100);
    expect(estadoDoElenco(plano, acoes, a.de + a.quadros).mae!.rotacao).toBe(0);
  });

  it("cair afunda 150 e persiste", () => {
    const { plano, acoes } = monta([{ quem: "mae", tipo: "cair" }]);
    const a = acoes[0];
    expect(estadoDoElenco(plano, acoes, a.de + a.quadros + 10).mae!.y).toBe(CHAO_Y + 150);
  });
});

describe("objetosVisiveis", () => {
  it("invisível antes de aparece, visível depois, invisível depois de some", () => {
    const ep = episodioMinimo();
    const p = { planos: ep.planos.planos, objetos: [{ id: "o1", tipo: "bolo", posicao: { x: 0, y: 0 }, aparece: { fala: "f2" }, some: { fala: "f3" } }] };
    expect(objetosVisiveis(p, ep.linha, 119)).toHaveLength(0);
    const v = objetosVisiveis(p, ep.linha, 126);
    expect(v).toHaveLength(1);
    expect(v[0].surgimento).toBeCloseTo(0.5);
    expect(objetosVisiveis(p, ep.linha, 200)[0].surgimento).toBe(1);
    expect(objetosVisiveis(p, ep.linha, 240)).toHaveLength(0);
  });
});
