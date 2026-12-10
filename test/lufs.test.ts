import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { lufsIntegrado, picoDbfs, quedaEntreFalasDb } from "../ferramentas/audio/lufs";
import { escreverWav, lerWav } from "../ferramentas/audio/wav";

const senoide = (seg: number, db: number, sr = 48000, f = 1000) => {
  const a = 10 ** (db / 20);
  const out = new Float32Array(Math.round(seg * sr));
  for (let i = 0; i < out.length; i++) out[i] = a * Math.sin((2 * Math.PI * f * i) / sr);
  return out;
};

describe("lufsIntegrado (BS.1770-4)", () => {
  it("senoide 1 kHz a 0 dBFS, 10 s, 48 kHz ≈ -3,01 LUFS", () => {
    expect(lufsIntegrado(senoide(10, 0), 48000)).toBeCloseTo(-3.01, 1);
    expect(Math.abs(lufsIntegrado(senoide(10, 0), 48000) + 3.01)).toBeLessThanOrEqual(0.1);
  });
  it("a mesma a -20 dBFS ≈ -23,01 LUFS", () => {
    expect(Math.abs(lufsIntegrado(senoide(10, -20), 48000) + 23.01)).toBeLessThanOrEqual(0.1);
  });
  it("10 s de silêncio + 10 s de senoide a -20 dBFS ≈ -23,01 (o gate exclui o silêncio)", () => {
    const s = senoide(10, -20);
    const x = new Float32Array(s.length * 2);
    x.set(s, s.length);
    expect(Math.abs(lufsIntegrado(x, 48000) + 23.01)).toBeLessThanOrEqual(0.1);
  });
  it("em outras taxas (44,1 kHz e 22,05 kHz) o K-weighting é recalculado", () => {
    expect(Math.abs(lufsIntegrado(senoide(10, 0, 44100), 44100) + 3.01)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(lufsIntegrado(senoide(10, 0, 22050), 22050) + 3.01)).toBeLessThanOrEqual(0.1);
  });
  it("silêncio puro → -Infinity", () => {
    expect(lufsIntegrado(new Float32Array(48000 * 2), 48000)).toBe(-Infinity);
  });
});

describe("picoDbfs e quedaEntreFalasDb", () => {
  it("pico da senoide a -6 dBFS ≈ -6", () => {
    expect(picoDbfs(senoide(1, -6))).toBeCloseTo(-6, 1);
  });
  it("nível constante → queda 0; 10% das janelas 20 dB abaixo → queda ≈ 20", () => {
    expect(quedaEntreFalasDb(senoide(10, -20), 48000)).toBeCloseTo(0, 1);
    const x = senoide(10, -20);
    for (let i = 0; i < 48000 * 1.5; i++) x[i] *= 0.1; // 6 janelas de 40 a -40 dB
    expect(quedaEntreFalasDb(x, 48000)).toBeCloseTo(20, 0);
  });
});

describe("wav", () => {
  const dir = mkdtempSync(join(tmpdir(), "wav-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  it("ida e volta em 16 bits mono preserva taxa e amostras (±1 LSB)", () => {
    const s = senoide(0.5, -3, 22050, 440);
    const c = join(dir, "a.wav");
    escreverWav(c, s, 22050);
    const r = lerWav(c);
    expect(r.sr).toBe(22050);
    expect(r.amostras.length).toBe(s.length);
    let erro = 0;
    for (let i = 0; i < s.length; i++) erro = Math.max(erro, Math.abs(r.amostras[i] - s[i]));
    expect(erro).toBeLessThan(2 / 32768);
  });
});
