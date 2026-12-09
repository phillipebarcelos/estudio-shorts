import { describe, expect, it } from "vitest";
import { ganhoDaMusicaPelaVoz } from "../ferramentas/audio/mixar";

// Voz sintética: 1 s de "fala", 1 s de silêncio, 1 s de "fala" (48 kHz, ~-20 dBFS RMS).
function rajadas(sr = 48000): Float32Array {
  const x = new Float32Array(3 * sr);
  for (let i = 0; i < x.length; i++) {
    if (i >= sr && i < 2 * sr) continue;
    x[i] = 0.14 * Math.sin((2 * Math.PI * 200 * i) / sr);
  }
  return x;
}

describe("ganhoDaMusicaPelaVoz (ducking pela envoltória da voz)", () => {
  const sr = 48000;
  const g = ganhoDaMusicaPelaVoz(rajadas(sr), sr, 0.3);
  const em = (t: number) => g[Math.round(t * sr)];

  it("abaixa para o nível de ducking durante as rajadas", () => {
    for (const t of [0.15, 0.5, 0.9, 2.1, 2.5, 2.9]) expect(em(t), `t=${t}`).toBeCloseTo(0.3, 3);
  });
  it("volta a 1,0 no silêncio entre as rajadas (fora das rampas)", () => {
    for (const t of [1.6, 1.7, 1.85]) expect(em(t), `t=${t}`).toBeCloseTo(1, 3);
  });
  it("rampas de ~80 ms: já abaixado no começo da fala; sobe depois da soltura", () => {
    expect(em(2.0)).toBeLessThan(0.35); // a rampa de descida termina quando a fala começa
    expect(em(1.0 + 0.05)).toBeLessThan(1); // ainda abaixado logo após o fim (soltura)
    expect(g.every((v) => v <= 1 && v >= 0.3 - 1e-6)).toBe(true);
  });
  it("sem voz: ganho 1,0 em tudo", () => {
    const s = ganhoDaMusicaPelaVoz(new Float32Array(sr), sr, 0.3);
    expect(s.every((v) => v === 1)).toBe(true);
  });
});
