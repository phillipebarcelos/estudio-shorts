import { describe, it, expect } from "vitest";
import { validarEpisodio } from "../src/motor/validar";
import { episodioMinimo } from "./fixtures/episodio-minimo";

describe("validarEpisodio", () => {
  it("episódio mínimo é válido", () => {
    expect(validarEpisodio(episodioMinimo())).toEqual([]);
  });

  it("personagem desconhecido", () => {
    const ep = episodioMinimo();
    (ep.planos.planos[1].elenco as any).tia = { expr: "feliz", pose: "solto", posicao: 0 };
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("tia");
    expect(erros[0]).toContain("plano 1");
  });

  it("expressão inexistente", () => {
    const ep = episodioMinimo();
    ep.planos.planos[2].elenco.filho!.expr = "sonolenta";
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("sonolenta");
    expect(erros[0]).toContain("filho");
    expect(erros[0]).toContain("plano 2");
  });

  it("depois fora da fala ou não positivo é erro", () => {
    const ep = episodioMinimo();
    const p = ep.planos.planos[ep.planos.planos.length - 1];
    const fala = ep.linha.falas.find((f) => f.id === p.em.fala)!;
    p.em = { ...p.em, depois: fala.duracao + 1 };
    expect(validarEpisodio(ep).some((e) => e.includes("depois"))).toBe(true);
    p.em = { ...p.em, depois: 0 };
    expect(validarEpisodio(ep).some((e) => e.includes("depois"))).toBe(true);
  });

  it("fala inexistente na âncora", () => {
    const ep = episodioMinimo();
    ep.planos.planos[1].em = { fala: "zzz" };
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("zzz");
    expect(erros[0]).toContain("plano 1");
  });

  it("palavra fora do intervalo", () => {
    const ep = episodioMinimo();
    ep.planos.planos[2].em = { fala: "f3", palavra: 9 };
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("palavra 9");
    expect(erros[0]).toContain("3 palavras");
  });

  it("ação transformar sem variante", () => {
    const ep = episodioMinimo();
    ep.planos.planos[1].acoes = [{ quem: "mae", tipo: "transformar", em: { fala: "f2" } }];
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("transformar");
    expect(erros[0]).toContain("plano 1");
  });

  it("variante inexistente", () => {
    const ep = episodioMinimo();
    ep.planos.planos[1].acoes = [{ quem: "mae", tipo: "transformar", variante: "dourado", em: { fala: "f2" } }];
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("dourado");
  });

  it("objeto de tipo desconhecido", () => {
    const ep = episodioMinimo();
    ep.planos.objetos![0].tipo = "foguete";
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("foguete");
  });

  it("alvo rosto:pai sem o pai no elenco do plano", () => {
    const ep = episodioMinimo();
    ep.planos.planos[1].cam.alvo = "rosto:pai";
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("pai");
    expect(erros[0]).toContain("plano 1");
  });

  it("âncora inexistente em ação e objeto", () => {
    const ep = episodioMinimo();
    ep.planos.planos[0].acoes = [{ quem: "mae", tipo: "pular", em: { fala: "xx" } }];
    ep.planos.objetos![0].some = { fala: "yy" };
    const erros = validarEpisodio(ep);
    expect(erros.some((e) => e.includes("xx"))).toBe(true);
    expect(erros.some((e) => e.includes("yy"))).toBe(true);
  });
  it("ação de quem não está no elenco do plano", () => {
    const ep = episodioMinimo();
    ep.planos.planos[1].acoes = [{ quem: "pai", tipo: "pular", em: { fala: "f2" } }];
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("plano 1");
    expect(erros[0]).toContain("pai");
    expect(erros[0]).toContain("elenco");
  });

  it("ação ancorada fora do próprio plano", () => {
    const ep = episodioMinimo();
    // plano 1 vai de f2 (2 s) até f3 palavra 1 (4,4 s); f3 palavra 2 (4,8 s) já é do plano 2
    ep.planos.planos[1].acoes = [{ quem: "mae", tipo: "pular", em: { fala: "f3", palavra: 2 } }];
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("plano 1");
    expect(erros[0]).toContain("fora do plano");
    ep.planos.planos[1].acoes = [{ quem: "mae", tipo: "pular", em: { fala: "f1" } }];
    expect(validarEpisodio(ep)[0]).toContain("fora do plano");
    ep.planos.planos[1].acoes = [{ quem: "mae", tipo: "pular", em: { fala: "f3", palavra: 0 } }];
    expect(validarEpisodio(ep)).toEqual([]);
  });

  it("planos com âncoras fora de ordem", () => {
    const ep = episodioMinimo();
    ep.planos.planos[2].em = { fala: "f1" };
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("fora de ordem");
  });

  it("nomes herdados de Object não contam como personagem", () => {
    const ep = episodioMinimo();
    (ep.planos.planos[1].elenco as any).constructor = { expr: "feliz", pose: "solto", posicao: 0 };
    ep.planos.planos[1].acoes = [{ quem: "toString" as any, tipo: "pular" }];
    const erros = validarEpisodio(ep);
    expect(erros.some((e) => e.includes('"constructor" desconhecido'))).toBe(true);
    expect(erros.some((e) => e.includes('"toString" desconhecido'))).toBe(true);
  });

  it("forma de cam.alvo desconhecida", () => {
    const ep = episodioMinimo();
    (ep.planos.planos[1].cam as any).alvo = "rosto-mae";
    const erros = validarEpisodio(ep);
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain("rosto-mae");
    expect(erros[0]).toContain("plano 1");
  });
});
