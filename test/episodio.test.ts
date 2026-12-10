import { afterEach, describe, expect, test } from "vitest";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { criarEpisodio, executarPassos, lerArgumentos, passosDe, principal, proximoNumero, resumoDoBoletim, statusDoEpisodio, type Passo } from "../ferramentas/episodio";

const pastas: string[] = [];
afterEach(() => { while (pastas.length) rmSync(pastas.pop()!, { recursive: true, force: true }); });

function raizTemp(eps: string[] = []): string {
  const raiz = mkdtempSync(join(tmpdir(), "estudio-ep-"));
  pastas.push(raiz);
  cpSync(join(process.cwd(), "episodios", "_modelo"), join(raiz, "episodios", "_modelo"), { recursive: true });
  for (const n of eps) mkdirSync(join(raiz, "episodios", n), { recursive: true });
  return raiz;
}

describe("proximoNumero", () => {
  test("com EP000 e EP001 o próximo é EP002", () => expect(proximoNumero(raizTemp(["EP000", "EP001"]))).toBe("EP002"));
  test("ignora pastas _ e sem episódios dá EP000", () => expect(proximoNumero(raizTemp())).toBe("EP000"));
});

describe("novo", () => {
  test("cria os 3 JSON com status regra", () => {
    const raiz = raizTemp(["EP000"]);
    expect(criarEpisodio(raiz)).toBe("EP001");
    for (const f of ["episodio", "roteiro", "planos"]) expect(existsSync(join(raiz, "episodios", "EP001", `${f}.json`))).toBe(true);
    const meta = JSON.parse(readFileSync(join(raiz, "episodios", "EP001", "episodio.json"), "utf8"));
    expect(meta).toMatchObject({ numero: "EP001", status: "regra", voz: "rascunho" });
  });
  test("não sobrescreve episódio existente", () => {
    expect(() => criarEpisodio(raizTemp(["EP005"]), "EP005")).toThrow(/já existe/);
  });
});

describe("argumentos", () => {
  test("válidos e inválidos", () => {
    expect(lerArgumentos(["status", "EP000"])).toEqual({ comando: "status", numero: "EP000" });
    expect(lerArgumentos(["novo"])).toEqual({ comando: "novo", numero: undefined });
    expect(typeof lerArgumentos(["status"])).toBe("string");
    expect(typeof lerArgumentos(["xpto", "EP000"])).toBe("string");
    expect(typeof lerArgumentos(["mix", "abc"])).toBe("string");
    expect(typeof lerArgumentos([])).toBe("string");
  });
  test("uso incorreto devolve 2", () => expect(principal(["xpto"], raizTemp(), () => 0)).toBe(2));
});

describe("planejamento de passos", () => {
  const nomes = (p: Passo[]) => p.map((x) => x.nome);
  test("produzir: voz, validar, mix, verificar, render, marca", () => {
    expect(nomes(passosDe("produzir", "EP001"))).toEqual(["voz", "indexar", "validar", "mix", "verificar --video", "checar mix", "indexar", "render", "marcar produzido"]);
  });
  test("render checa o mix e reindexa antes de renderizar", () => {
    expect(nomes(passosDe("render", "EP001"))).toEqual(["checar mix", "indexar", "render"]);
  });
  test("o render usa o id do episódio e saida/<EP>.mp4", () => {
    const r = passosDe("render", "EP001").find((p) => p.nome === "render") as { args: string[] };
    expect(r.args).toEqual(["remotion", "render", "src/index.ts", "EP001", "saida/EP001.mp4"]);
  });
  test("elevenlabs não gera passos de voz", () => expect(passosDe("voz", "EP001", "elevenlabs")).toEqual([]));
});

describe("execução", () => {
  const log = () => {};
  test("para no primeiro erro e devolve o código", () => {
    const rodados: string[] = [];
    const r = executarPassos(passosDe("produzir", "EP001"), "EP001", (p) => { rodados.push(p.nome); return p.nome === "validar" ? 1 : 0; }, Date.now, log);
    expect(r.codigo).toBe(1);
    expect(rodados).toEqual(["voz", "indexar", "validar"]);
  });
  test("mede o tempo de cada passo", () => {
    let t = 0;
    const r = executarPassos(passosDe("render", "EP001"), "EP001", () => 0, () => (t += 1000), log);
    expect(r.tempos.map((x) => x.segundos)).toEqual([1, 1, 1]);
  });
  test("produzir com boletim reprovado sai com 1 e não renderiza", () => {
    const raiz = raizTemp(["EP001"]);
    writeFileSync(join(raiz, "episodios", "EP001", "episodio.json"), JSON.stringify({ numero: "EP001", regra: "", status: "regra", voz: "rascunho" }));
    const rodados: string[] = [];
    const codigo = principal(["produzir", "EP001"], raiz, (p) => { rodados.push(p.nome); return p.nome === "verificar --video" ? 1 : 0; });
    expect(codigo).toBe(1);
    expect(rodados).not.toContain("render");
  });
  test("elevenlabs falha com mensagem clara", () => {
    const raiz = raizTemp(["EP001"]);
    writeFileSync(join(raiz, "episodios", "EP001", "episodio.json"), JSON.stringify({ numero: "EP001", regra: "", status: "regra", voz: "elevenlabs" }));
    expect(principal(["voz", "EP001"], raiz, () => 0)).toBe(1);
  });
});

describe("status", () => {
  test("lista artefatos e o resumo do boletim", () => {
    const raiz = raizTemp();
    criarEpisodio(raiz, "EP001");
    expect(statusDoEpisodio(raiz, "EP001").join("\n")).toMatch(/status regra[\s\S]*mix.wav não[\s\S]*ainda não gerado/);
    writeFileSync(join(raiz, "episodios", "EP001", "boletim.md"), "# Boletim EP001\n\n**2 critério(s) obrigatório(s) falharam.**\n");
    expect(resumoDoBoletim(raiz, "EP001")).toBe("2 critério(s) obrigatório(s) falharam.");
  });
});
