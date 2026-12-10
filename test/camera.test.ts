import { describe, expect, it } from "vitest";
import { camera } from "../src/motor/camera";
import { CHAO_Y, estadoDoElenco } from "../src/motor/elenco";
import { resolverPlanos } from "../src/motor/linhaDoTempo";
import { episodioMinimo } from "./fixtures/episodio-minimo";
import type { Plano } from "../src/motor/tipos";

function monta(extra: Partial<Plano>, elenco: Plano["elenco"]) {
  const ep = episodioMinimo();
  const plano: Plano = { em: { fala: "f1" }, cenario: "casa", cam: { alvo: "rosto:mae", z: 2 }, elenco, ...extra };
  const [p] = resolverPlanos({ planos: [plano] }, ep.linha);
  return { p, el: estadoDoElenco(p, [], 0) };
}
const mae = { mae: { expr: "feliz", pose: "solto", posicao: 300 } };

describe("camera", () => {
  it("rosto:mae mira o centro da cabeça: y - (alturaCorpo - alturaCabeca/2)", () => {
    const { p, el } = monta({}, mae);
    const q = camera(p, el, 0);
    expect(q.y).toBe(CHAO_Y - (606 - 239 / 2));
    expect(q.x).toBe(300);
  });
  it("rosto aplica a escala do personagem", () => {
    const { p, el } = monta({}, { mae: { ...mae.mae, variante: "gigante" } });
    expect(el.mae!.escala).toBe(1.8);
    expect(camera(p, el, 0).y).toBeCloseTo(CHAO_Y - 486.5 * 1.8, 6);
  });
  it("corpo mira o meio do corpo: y - alturaCorpo/2*escala", () => {
    const { p, el } = monta({ cam: { alvo: "corpo:mae", z: 1.5 } }, mae);
    expect(camera(p, el, 0).y).toBe(CHAO_Y - 303);
  });
  it("empurrão +5% ao longo do plano; semEmpurrao constante", () => {
    const a = monta({}, mae);
    expect(camera(a.p, a.el, a.p.fim).z).toBeCloseTo(2 * 1.05, 5);
    expect(camera(a.p, a.el, a.p.de).z).toBeCloseTo(2, 5);
    const b = monta({ semEmpurrao: true }, mae);
    expect(camera(b.p, b.el, b.p.fim).z).toBe(camera(b.p, b.el, b.p.de).z);
  });
  it("tremor decai em 25 quadros", () => {
    const { p, el } = monta({ tremor: true }, mae);
    expect(camera(p, el, p.de + 1).sx).not.toBe(0); // quadro 0 tem sin(0)=0
    expect(camera(p, el, p.de + 25).sx).toBeCloseTo(0, 9);
    expect(camera(p, el, p.de + 25).sy).toBeCloseTo(0, 9);
    const s = monta({}, mae);
    expect(camera(s.p, s.el, 0).sx).toBe(0);
  });
  it("grupo centraliza mãe e pai", () => {
    const { p, el } = monta({ cam: { alvo: "grupo", z: 1 }, semEmpurrao: true }, {
      mae: { expr: "feliz", pose: "solto", posicao: 300 }, pai: { expr: "feliz", pose: "solto", posicao: 780 },
    });
    const q = camera(p, el, 0);
    expect(q.x).toBe(540);
    expect(q.z).toBeGreaterThan(0);
  });
  it("fixo usa x,y", () => {
    const { p, el } = monta({ cam: { alvo: "fixo", z: 1, x: 100, y: 200 } }, mae);
    const q = camera(p, el, 0);
    expect([q.x, q.y]).toEqual([100, 200]);
  });
});
