// Medições de áudio em TypeScript sobre amostras (ITU-R BS.1770-4 e o método de queda do spike).

// K-weighting (BS.1770-4): prefiltro de prateleira alta + passa-altas RLB. Coeficientes recalculados
// para a taxa pedida pelas fórmulas bilineares (as mesmas da libebur128); a 48 kHz batem com a norma.
function coeficientesK(sr: number) {
  let f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196;
  let K = Math.tan((Math.PI * f0) / sr);
  const Vh = 10 ** (G / 20), Vb = Vh ** 0.4996667741545416;
  let a0 = 1 + K / Q + K * K;
  const pb = [(Vh + (Vb * K) / Q + K * K) / a0, (2 * (K * K - Vh)) / a0, (Vh - (Vb * K) / Q + K * K) / a0];
  const pa = [1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0];
  f0 = 38.13547087602444; Q = 0.5003270373238773;
  K = Math.tan((Math.PI * f0) / sr);
  a0 = 1 + K / Q + K * K;
  const rb = [1, -2, 1];
  const ra = [1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0];
  return { pb, pa, rb, ra };
}

function biquad(x: Float64Array, b: number[], a: number[]): Float64Array {
  const y = new Float64Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v;
    y[i] = v;
  }
  return y;
}

// Loudness integrada (mono, G = 1): blocos de 400 ms com 75% de sobreposição, gate absoluto -70 LUFS
// e gate relativo -10 LU. Sem nenhum bloco acima do gate: -Infinity.
export function lufsIntegrado(amostras: Float32Array, sr: number): number {
  const { pb, pa, rb, ra } = coeficientesK(sr);
  const y = biquad(biquad(Float64Array.from(amostras), pb, pa), rb, ra);
  const bloco = Math.round(0.4 * sr), passo = Math.round(0.1 * sr);
  // soma acumulada para tirar a média quadrática de cada bloco em O(1)
  const acum = new Float64Array(y.length + 1);
  for (let i = 0; i < y.length; i++) acum[i + 1] = acum[i] + y[i] * y[i];
  const z: number[] = [];
  for (let i = 0; i + bloco <= y.length; i += passo) z.push((acum[i + bloco] - acum[i]) / bloco);
  const L = (ms: number) => -0.691 + 10 * Math.log10(ms);
  const media = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
  const absoluto = z.filter((ms) => L(ms) > -70);
  if (absoluto.length === 0) return -Infinity;
  const gateRelativo = L(media(absoluto)) - 10;
  const final = absoluto.filter((ms) => L(ms) > gateRelativo);
  return L(media(final));
}

// Pico de amostra em dBFS.
export function picoDbfs(amostras: Float32Array): number {
  let p = 0;
  for (const v of amostras) p = Math.max(p, Math.abs(v));
  return 20 * Math.log10(p);
}

// Método do spike (medir-som.mjs): RMS em janelas de 0,25 s; queda = mediana - percentil 10 (em dB).
export function quedaEntreFalasDb(amostras: Float32Array, sr: number): number {
  const janela = Math.round(sr / 4);
  const db: number[] = [];
  for (let i = 0; i + janela <= amostras.length; i += janela) {
    let soma = 0;
    for (let j = 0; j < janela; j++) soma += amostras[i + j] * amostras[i + j];
    db.push(20 * Math.log10(Math.sqrt(soma / janela) + 1e-9));
  }
  const ord = [...db].sort((a, b) => a - b);
  return ord[Math.floor(ord.length / 2)] - ord[Math.floor(ord.length * 0.1)];
}
