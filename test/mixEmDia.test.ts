import { afterEach, describe, expect, test } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { problemaDoMix } from "../ferramentas/audio/mixar";
import { criarRunner } from "../ferramentas/episodio";
import { principal as verificar } from "../ferramentas/verificar";

const pastas: string[] = [];
afterEach(() => { while (pastas.length) rmSync(pastas.pop()!, { recursive: true, force: true }); });

// Raiz com planos.json, linha.json, voz/n1.wav e mix.wav; `idade` dá o mtime (s desde 2000) de cada um.
function raiz(idade: { planos: number; linha: number; voz: number; mix?: number }): string {
  const r = mkdtempSync(join(tmpdir(), "mix-em-dia-"));
  pastas.push(r);
  const ep = join(r, "episodios", "EP007");
  const pub = join(r, "public", "episodios", "EP007");
  mkdirSync(ep, { recursive: true });
  mkdirSync(join(pub, "voz"), { recursive: true });
  const arq: [string, number | undefined][] = [
    [join(ep, "planos.json"), idade.planos], [join(pub, "linha.json"), idade.linha],
    [join(pub, "voz", "n1.wav"), idade.voz], [join(pub, "mix.wav"), idade.mix],
  ];
  for (const [c, t] of arq) {
    if (t === undefined) continue;
    writeFileSync(c, "x");
    const d = new Date(Date.UTC(2000, 0, 1) + t * 1000);
    utimesSync(c, d, d);
  }
  return r;
}

describe("problemaDoMix", () => {
  test("mix mais novo que tudo: em dia", () => {
    expect(problemaDoMix("EP007", raiz({ planos: 1, linha: 2, voz: 3, mix: 10 }))).toBeUndefined();
  });
  test("sem mix.wav: manda rodar mix", () => {
    expect(problemaDoMix("EP007", raiz({ planos: 1, linha: 2, voz: 3 }))).toMatch(/não encontrado.*npm run episodio -- mix EP007/);
  });
  for (const [nome, idade] of [
    ["planos.json", { planos: 20, linha: 2, voz: 3, mix: 10 }],
    ["linha.json", { planos: 1, linha: 20, voz: 3, mix: 10 }],
    ["n1.wav", { planos: 1, linha: 2, voz: 20, mix: 10 }],
  ] as const) {
    test(`${nome} mais novo que o mix: desatualizado, manda rodar mix`, () => {
      const p = problemaDoMix("EP007", raiz(idade));
      expect(p).toMatch(/desatualizado/);
      expect(p).toContain(nome);
      expect(p).toMatch(/npm run episodio -- mix EP007/);
    });
  }
  test("o passo checar mix do render falha com mix desatualizado", () => {
    const r = raiz({ planos: 20, linha: 2, voz: 3, mix: 10 });
    const erro = console.error;
    console.error = () => {};
    try {
      expect(criarRunner(r)({ nome: "checar mix", interno: "checarMix" }, "EP007")).toBe(1);
      const ok = raiz({ planos: 1, linha: 2, voz: 3, mix: 10 });
      expect(criarRunner(ok)({ nome: "checar mix", interno: "checarMix" }, "EP007")).toBe(0);
    } finally {
      console.error = erro;
    }
  });
});

describe("verificar", () => {
  const calar = () => {
    const erros: string[] = [];
    const [e, l] = [console.error, console.log];
    console.error = (s: string) => { erros.push(String(s)); };
    console.log = () => {};
    return { erros, volta: () => { console.error = e; console.log = l; } };
  };
  test("--video com mix desatualizado falha e manda rodar mix", () => {
    const c = calar();
    try {
      expect(verificar(["EP007", "--video"], raiz({ planos: 20, linha: 2, voz: 3, mix: 10 }))).not.toBe(0);
      expect(c.erros.join("\n")).toMatch(/desatualizado.*npm run episodio -- mix EP007/);
    } finally { c.volta(); }
  });
  test("número fora do formato EPnnn é uso incorreto (código 2)", () => {
    const c = calar();
    try {
      expect(verificar(["ep7"], raiz({ planos: 1, linha: 2, voz: 3 }))).toBe(2);
      expect(verificar(["EP07"], raiz({ planos: 1, linha: 2, voz: 3 }))).toBe(2);
      expect(c.erros.join("\n")).toMatch(/EP001/);
    } finally { c.volta(); }
  });
});
