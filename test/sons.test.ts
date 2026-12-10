import { afterEach, describe, expect, test } from "vitest";
import { mkdtempSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gerarSons, sonsDesatualizados } from "../ferramentas/audio/sons";

const pastas: string[] = [];
afterEach(() => { while (pastas.length) rmSync(pastas.pop()!, { recursive: true, force: true }); });

describe("sonsDesatualizados", () => {
  test("pasta vazia: precisa gerar; logo depois de gerar: em dia", () => {
    const d = mkdtempSync(join(tmpdir(), "sons-"));
    pastas.push(d);
    expect(sonsDesatualizados(d)).toBe(true);
    gerarSons(d);
    expect(sonsDesatualizados(d)).toBe(false);
  });
  test("selo de outra versão de sons.ts ou wav faltando: precisa gerar", () => {
    const d = mkdtempSync(join(tmpdir(), "sons-"));
    pastas.push(d);
    gerarSons(d);
    writeFileSync(join(d, "versao.txt"), "antiga");
    expect(sonsDesatualizados(d)).toBe(true);
    gerarSons(d);
    unlinkSync(join(d, "pop.wav"));
    expect(sonsDesatualizados(d)).toBe(true);
  });
});
