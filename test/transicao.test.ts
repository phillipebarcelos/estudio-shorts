import { describe, expect, it } from "vitest";
import { resolverPlanos } from "../src/motor/linhaDoTempo";
import { QUADROS_TRANSICAO, transicaoNo } from "../src/motor/transicao";
import { episodioMinimo } from "./fixtures/episodio-minimo";
import type { Plano } from "../src/motor/tipos";

const base = (o: Partial<Plano> = {}): Plano => ({
  em: { fala: "f1" }, cenario: "casa", cam: { alvo: "rosto:mae", z: 2 },
  elenco: { mae: { expr: "feliz", pose: "solto", posicao: 300 } }, ...o,
});
const resolve = (ps: Plano[]) => resolverPlanos({ planos: ps }, episodioMinimo().linha);

describe("transicaoNo", () => {
  it("1º plano não tem transição (o 1º quadro fica igual ao último)", () => {
    const r = resolve([base(), base({ em: { fala: "f2" } })]);
    expect(transicaoNo(r, r[0], 0)).toBeUndefined();
  });
  it("mesmo cenário dissolve; p vai de 0 a quase 1 e acaba em QUADROS_TRANSICAO.dissolver", () => {
    const r = resolve([base(), base({ em: { fala: "f2" } })]);
    const a = transicaoNo(r, r[1], r[1].de)!;
    expect(a.tipo).toBe("dissolver");
    expect(a.p).toBe(0);
    expect(a.anterior).toBe(r[0]);
    expect(transicaoNo(r, r[1], r[1].de + QUADROS_TRANSICAO.dissolver - 1)!.p).toBeGreaterThan(0.9);
    expect(transicaoNo(r, r[1], r[1].de + QUADROS_TRANSICAO.dissolver)).toBeUndefined();
  });
  it("cenário novo desliza", () => {
    const r = resolve([base(), base({ em: { fala: "f2" }, cenario: "rua" })]);
    expect(transicaoNo(r, r[1], r[1].de + 1)!.tipo).toBe("deslizar");
  });
  it("plano curto: a transição não passa da metade dele", () => {
    const r = resolve([base(), base({ em: { fala: "f1", palavra: 1 } }), base({ em: { fala: "f2" } })]);
    const meio = Math.floor((r[1].fim - r[1].de) / 2);
    if (meio < QUADROS_TRANSICAO.dissolver) expect(transicaoNo(r, r[1], r[1].de + meio)).toBeUndefined();
  });
});
