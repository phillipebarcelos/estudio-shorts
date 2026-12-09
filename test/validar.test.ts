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
});
