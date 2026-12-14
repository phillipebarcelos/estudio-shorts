import { describe, expect, it } from "vitest";
import { episodioMinimo } from "./fixtures/episodio-minimo";
import { FPS, duracaoEmQuadros, falaNo, planoNo, quadroDaAncora, resolverAcoes, resolverPlanos } from "../src/motor/linhaDoTempo";
import type { Plano } from "../src/motor/tipos";

const base = (em: Plano["em"], extra: Partial<Plano> = {}): Plano => ({
  em, cenario: "casa", cam: { alvo: "grupo", z: 1 }, elenco: {}, ...extra,
});

describe("linha do tempo", () => {
  it("âncora sem palavra = round(fala.inicio * 60)", () => {
    const { linha } = episodioMinimo();
    expect(FPS).toBe(60);
    expect(quadroDaAncora({ fala: "f2" }, linha)).toBe(120);
  });

  it("âncora com palavra = round((fala.inicio + palavra.inicio) * 60)", () => {
    const { linha } = episodioMinimo();
    expect(quadroDaAncora({ fala: "f3", palavra: 1 }, linha)).toBe(Math.round(4.4 * 60));
  });

  it("depois soma segundos ao início da palavra", () => {
    const { linha } = episodioMinimo();
    expect(quadroDaAncora({ fala: "f3", palavra: 1, depois: 0.5 }, linha)).toBe(Math.round(4.9 * 60));
  });

  it("fala inexistente lança erro", () => {
    const { linha } = episodioMinimo();
    expect(() => quadroDaAncora({ fala: "zz" }, linha)).toThrow(/zz/);
  });

  it("duracaoEmQuadros = ceil(total * fps)", () => {
    const { linha } = episodioMinimo();
    expect(duracaoEmQuadros(linha)).toBe(360);
    expect(duracaoEmQuadros({ ...linha, total: 6.001 })).toBe(361);
  });

  it("primeiro plano começa em 0 mesmo que a âncora seja 0,15 s", () => {
    const e = episodioMinimo();
    e.linha.falas[0].inicio = 0.15;
    const r = resolverPlanos(e.planos, e.linha);
    expect(r[0].de).toBe(0);
    expect(r[0].indice).toBe(0);
  });

  it("fim do último plano = duracaoEmQuadros; fim de cada um = de do próximo", () => {
    const e = episodioMinimo();
    const r = resolverPlanos(e.planos, e.linha);
    expect(r[r.length - 1].fim).toBe(duracaoEmQuadros(e.linha));
    expect(r[0].fim).toBe(r[1].de);
    expect(r.map((p) => p.de)).toEqual([0, 120, 264]);
  });

  it("plano anterior ao anterior lança erro com os dois índices", () => {
    const e = episodioMinimo();
    e.planos.planos = [base({ fala: "f1" }), base({ fala: "f3" }), base({ fala: "f2" })];
    expect(() => resolverPlanos(e.planos, e.linha)).toThrow(/1.*2|2.*1/);
  });

  it("dois planos no mesmo quadro: o segundo vai para de + 1", () => {
    const e = episodioMinimo();
    e.planos.planos = [base({ fala: "f1" }), base({ fala: "f2" }), base({ fala: "f2" }), base({ fala: "f2" })];
    const r = resolverPlanos(e.planos, e.linha);
    expect(r.map((p) => p.de)).toEqual([0, 120, 121, 122]);
    expect(r.every((p) => p.fim - p.de >= 1)).toBe(true);
  });

  it("ação sem em começa no início do plano; com em usa a âncora", () => {
    const e = episodioMinimo();
    e.planos.planos[1].acoes = [
      { quem: "mae", tipo: "entrar" },
      { quem: "mae", tipo: "andar", em: { fala: "f2", palavra: 1 } },
    ];
    const a = resolverAcoes(resolverPlanos(e.planos, e.linha), e.linha);
    expect(a[0].de).toBe(120);
    expect(a[0].quadros).toBe(30);
    expect(a[1].de).toBe(Math.round(2.4 * 60));
    expect(a[1].quadros).toBe(48);
  });

  it("ação pular sem duracao dura 40 quadros; com duracao usa round(duracao*fps)", () => {
    const e = episodioMinimo();
    e.planos.planos[0].acoes = [
      { quem: "filho", tipo: "pular" },
      { quem: "filho", tipo: "tremer", duracao: 1 },
    ];
    const a = resolverAcoes(resolverPlanos(e.planos, e.linha), e.linha);
    expect(a[0].quadros).toBe(40);
    expect(a[1].quadros).toBe(60);
  });

  it("planoNo devolve o plano ativo no quadro", () => {
    const e = episodioMinimo();
    const r = resolverPlanos(e.planos, e.linha);
    expect(planoNo(r, 0).indice).toBe(0);
    expect(planoNo(r, 119).indice).toBe(0);
    expect(planoNo(r, 120).indice).toBe(1);
    expect(planoNo(r, 9999).indice).toBe(2);
  });

  it("falaNo retorna a fala até 0,1 s após o fim e undefined entre falas", () => {
    const { linha } = episodioMinimo();
    expect(falaNo(linha, 0)?.id).toBe("f1");
    expect(falaNo(linha, 71)?.id).toBe("f1"); // 1,183 s < 1,2 + 0,1
    expect(falaNo(linha, 80)).toBeUndefined(); // 1,33 s
    expect(falaNo(linha, 130)?.id).toBe("f2");
  });
});
