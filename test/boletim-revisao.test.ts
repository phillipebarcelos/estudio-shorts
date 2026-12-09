// Critérios endurecidos na revisão: loop, premissa, final e planos vazios.
import { describe, expect, it } from "vitest";
import { carregarEpisodio } from "../ferramentas/carregar";
import { gerarBoletim, type Item } from "../src/verificacao/boletim";
import { validarEpisodio } from "../src/motor/validar";
import type { Episodio } from "../src/motor/tipos";

const ep0 = (): Episodio => structuredClone(carregarEpisodio("EP000"));
const item = (itens: Item[], nome: string) => itens.find((x) => x.criterio.startsWith(nome))!;
const sit = (ep: Episodio, nome: string) => item(gerarBoletim(ep), nome).situacao;
const ultimo = (ep: Episodio) => ep.planos.planos[ep.planos.planos.length - 1];

describe("Loop", () => {
  it("EP000 passa", () => expect(sit(ep0(), "Loop")).toBe("ok"));
  for (const [campo, mexe] of [
    ["cenario", (ep: Episodio) => { ultimo(ep).cenario = "rua"; }],
    ["semEmpurrao", (ep: Episodio) => { delete ultimo(ep).semEmpurrao; }],
    ["tremor", (ep: Episodio) => { ultimo(ep).tremor = true; }],
    ["carimbo", (ep: Episodio) => { ultimo(ep).carimbo = "FIM"; }],
    ["elenco", (ep: Episodio) => { ultimo(ep).elenco.filho!.expr = "feliz"; }],
  ] as const) {
    it(`${campo} diferente do primeiro plano falha`, () => {
      const ep = ep0();
      mexe(ep);
      expect(sit(ep, "Loop")).toBe("falhou");
    });
  }
  it("último plano com ações falha", () => {
    const ep = ep0();
    ultimo(ep).acoes = [{ quem: "filho", tipo: "pular" }];
    expect(sit(ep, "Loop")).toBe("falhou");
  });
  it("objeto visível no fim e não no começo falha", () => {
    const ep = ep0();
    const o = ep.planos.objetos![0];
    delete o.some;
    expect(sit(ep, "Loop")).toBe("falhou");
  });
});

describe("Premissa", () => {
  it("EP000 passa", () => expect(sit(ep0(), "Premissa")).toBe("ok"));
  it("1ª fala que não é do narrador falha", () => {
    const ep = ep0();
    ep.linha.falas[0].quem = "filho";
    expect(sit(ep, "Premissa")).toBe("falhou");
  });
  it("1ª fala diferente da premissa falha", () => {
    const ep = ep0();
    ep.linha.falas[0].texto = "Na minha cidade, tudo é diferente.";
    expect(sit(ep, "Premissa")).toBe("falhou");
  });
  it("1ª fala que começa com a premissa passa", () => {
    const ep = ep0();
    ep.linha.falas[0].texto = `${ep.roteiro.premissa} E ninguém avisou.`;
    expect(sit(ep, "Premissa")).toBe("ok");
  });
  it("premissa e 1ª fala iguais mas sem 'Na minha cidade'/'Nessa cidade' falha", () => {
    const ep = ep0();
    ep.roteiro.premissa = ep.linha.falas[0].texto = "Na casa da vó tudo vira jogo.";
    expect(sit(ep, "Premissa")).toBe("falhou");
  });
});

describe("Final", () => {
  const com = (texto: string) => {
    const ep = ep0();
    ep.linha.falas[ep.linha.falas.length - 1].texto = texto;
    return sit(ep, "Final");
  };
  it("'Comenta Aqui' falha (palavra não está toda em maiúsculas)", () => expect(com("Comenta Aqui se você joga!")).toBe("falhou"));
  it("'Comenta A' falha (uma letra só)", () => expect(com("Comenta A palavra!")).toBe("falhou"));
  it("'Comenta CONTROLE…' e 'Comenta AÇÃO!' passam", () => {
    expect(com("Comenta CONTROLE se na sua casa também é assim!")).toBe("ok");
    expect(com("Comenta AÇÃO!")).toBe("ok");
  });
});

describe("planos vazios", () => {
  it("validarEpisodio aponta 'planos.json sem planos' e o boletim não quebra", () => {
    const ep = ep0();
    ep.planos.planos = [];
    expect(validarEpisodio(ep)).toContain("planos.json sem planos");
    const itens = gerarBoletim(ep);
    expect(item(itens, "Loop").situacao).toBe("falhou");
    expect(item(itens, "Rosto").situacao).toBe("falhou");
  });
});
