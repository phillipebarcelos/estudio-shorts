import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Linha } from "../src/motor/tipos";

// Invariantes de qualquer linha.json (rascunho ou ElevenLabs). Não roda PowerShell.
function validar(linha: Linha) {
  expect(linha.falas.length).toBeGreaterThan(0);
  let fim = 0;
  for (const f of linha.falas) {
    expect(f.duracao, f.id).toBeGreaterThan(0);
    expect(f.inicio, `${f.id} sobrepõe a anterior`).toBeGreaterThanOrEqual(fim - 1e-6);
    fim = f.inicio + f.duracao;
    expect(f.palavras.length, f.id).toBeGreaterThan(0);
    let anterior = -1;
    for (const p of f.palavras) {
      expect(p.inicio, `${f.id}: palavra "${p.texto}" fora da ordem`).toBeGreaterThanOrEqual(anterior);
      expect(p.inicio).toBeGreaterThanOrEqual(0);
      anterior = p.inicio;
    }
    // inicio relativo à fala: a última palavra começa antes do fim da fala
    expect(f.palavras[f.palavras.length - 1].inicio, `${f.id}: inicio não é relativo`).toBeLessThan(f.duracao);
  }
  expect(linha.total).toBeGreaterThanOrEqual(fim);
}

const ler = (c: string) => JSON.parse(readFileSync(c, "utf8")) as Linha;

describe("linha.json", () => {
  it("amostra gerada pela voz de rascunho", () => {
    validar(ler("test/fixtures/voz-amostra-linha.json"));
  });
  it.skipIf(!existsSync("public/episodios/EP000/linha.json"))("EP000", () => {
    validar(ler("public/episodios/EP000/linha.json"));
  });
});
