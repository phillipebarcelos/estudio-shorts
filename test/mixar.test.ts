import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { carregarEpisodio } from "../ferramentas/carregar";
import { lufsIntegrado, picoDbfs, quedaEntreFalasDb } from "../ferramentas/audio/lufs";
import { caberEm, caminhoDaVoz, caminhoDoMix, medirSom, medirSomDoEpisodio, mixar } from "../ferramentas/audio/mixar";
import { SONS, gerarSons } from "../ferramentas/audio/sons";
import { escreverWav } from "../ferramentas/audio/wav";
import { duracaoEmQuadros } from "../src/motor/linhaDoTempo";
import type { Episodio } from "../src/motor/tipos";

// "Voz" sintética parecida com fala: harmônicos de 180 Hz com sílabas (4 Hz), RMS ~ -20 dBFS, 22.050 Hz.
function vozSintetica(seg: number, sr = 22050): Float32Array {
  const out = new Float32Array(Math.round(seg * sr));
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    const silaba = 0.5 + 0.5 * Math.sin(2 * Math.PI * 4 * t) ** 2;
    let v = 0;
    for (let h = 1; h <= 6; h++) v += Math.sin(2 * Math.PI * 180 * h * t) / h;
    out[i] = v * silaba * 0.11;
  }
  return out;
}

let raiz: string;
let sons: string;
let ep: Episodio;
let mix: Float32Array;

beforeAll(() => {
  raiz = mkdtempSync(join(tmpdir(), "mix-"));
  sons = join(raiz, "sons");
  gerarSons(sons);
  ep = carregarEpisodio("EP000");
  for (const f of ep.linha.falas) {
    const c = caminhoDaVoz(ep, f, raiz);
    mkdirSync(dirname(c), { recursive: true });
    escreverWav(c, vozSintetica(f.duracao), 22050);
  }
  mix = mixar(ep, { raiz, sons });
}, 120_000);
afterAll(() => rmSync(raiz, { recursive: true, force: true }));

describe("gerarSons", () => {
  it("gera os 6 do spike + puf, passos, giro", () => {
    for (const s of ["pop", "whoosh", "boing", "impacto", "splash", "musica", "puf", "passos", "giro"]) {
      expect(SONS).toContain(s);
      expect(existsSync(join(sons, `${s}.wav`)), s).toBe(true);
    }
  });
});

describe("mixar (EP000, voz sintética)", () => {
  it("-14 LUFS ±1 e pico ≤ -1 dBFS", () => {
    const l = lufsIntegrado(mix, 48000);
    expect(l).toBeGreaterThanOrEqual(-15);
    expect(l).toBeLessThanOrEqual(-13);
    expect(picoDbfs(mix)).toBeLessThanOrEqual(-1);
  });
  it("queda entre falas ≤ 3 dB", () => {
    expect(quedaEntreFalasDb(mix, 48000)).toBeLessThanOrEqual(3);
  });
  it("comprimento = duracaoEmQuadros / 60 × 48000 (±1 amostra)", () => {
    expect(Math.abs(mix.length - (duracaoEmQuadros(ep.linha) / 60) * 48000)).toBeLessThanOrEqual(1);
  });
  it("medirSom junta as três medidas", () => {
    const m = medirSom(mix, 48000);
    expect(m.lufs).toBeCloseTo(lufsIntegrado(mix, 48000), 6);
    expect(m.picoDbfs).toBeCloseTo(picoDbfs(mix), 6);
    expect(m.quedaDb).toBeCloseTo(quedaEntreFalasDb(mix, 48000), 6);
  });
  it("medirSomDoEpisodio lê public/episodios/<n>/mix.wav (ausente: undefined)", () => {
    expect(medirSomDoEpisodio("EP000", raiz)).toBeUndefined();
    escreverWav(caminhoDoMix("EP000", raiz), mix, 48000);
    const m = medirSomDoEpisodio("EP000", raiz)!;
    expect(Math.abs(m.lufs - lufsIntegrado(mix, 48000))).toBeLessThan(0.01);
    expect(m.picoDbfs).toBeLessThanOrEqual(-1);
    expect(caminhoDoMix("EP000", raiz).replace(/\\/g, "/")).toMatch(/public\/episodios\/EP000\/mix\.wav$/);
  });
  it("episódio de 55 s com trilha de 40 s: o último segundo tem música (loop)", () => {
    const longo: Episodio = { ...ep, linha: { ...ep.linha, total: 55 } };
    const m = mixar(longo, { raiz, sons });
    const ultimo = m.subarray(m.length - 48000);
    let soma = 0;
    for (const v of ultimo) soma += v * v;
    expect(10 * Math.log10(soma / ultimo.length)).toBeGreaterThan(-40);
  }, 60_000);
  it("voz ausente: erro com os arquivos que faltam e o comando da voz", () => {
    const vazio = mkdtempSync(join(tmpdir(), "mix-sem-voz-"));
    try {
      expect(() => mixar(ep, { raiz: vazio, sons })).toThrow(/n1\.wav[\s\S]*rode npm run episodio -- voz EP000/);
    } finally {
      rmSync(vazio, { recursive: true, force: true });
    }
  });
  it("voz ausente com permitirSilencio vira silêncio com aviso", () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const vazio = mkdtempSync(join(tmpdir(), "mix-sem-voz-"));
    try {
      const m = mixar(ep, { raiz: vazio, sons, permitirSilencio: true });
      expect(m.length).toBe(mix.length);
      expect(aviso).toHaveBeenCalled();
      expect(picoDbfs(m)).toBeLessThanOrEqual(-1);
    } finally {
      aviso.mockRestore();
      rmSync(vazio, { recursive: true, force: true });
    }
  }, 60_000);
});

describe("caberEm", () => {
  it("comprime o som para caber, preservando o envelope (pico no meio)", () => {
    const x = new Float32Array(1000).map((_, i) => Math.sin((Math.PI * i) / 1000));
    const y = caberEm(x, 250);
    expect(y.length).toBe(250);
    const pico = y.indexOf(Math.max(...y));
    expect(pico).toBeGreaterThan(100);
    expect(pico).toBeLessThan(150);
  });
  it("não mexe quando já cabe ou sem limite", () => {
    const x = new Float32Array(100);
    expect(caberEm(x, 200)).toBe(x);
    expect(caberEm(x)).toBe(x);
  });
});
