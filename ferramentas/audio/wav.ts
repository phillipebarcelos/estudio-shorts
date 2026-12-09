// Leitura e escrita de WAV em TypeScript puro (o FFmpeg do Remotion é reduzido: sem astats, asetnsamples, s16le).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Lê PCM inteiro (8/16/24/32 bits) ou ponto flutuante (32/64 bits), inclusive WAVE_FORMAT_EXTENSIBLE.
// Devolve mono: com mais de um canal, a média dos canais.
export function lerWav(caminho: string): { sr: number; amostras: Float32Array } {
  const b = readFileSync(caminho);
  if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WAVE") throw new Error(`${caminho}: não é WAV`);
  let fmt: { formato: number; canais: number; sr: number; bits: number } | undefined;
  let dados: Buffer | undefined;
  for (let p = 12; p + 8 <= b.length; ) {
    const id = b.toString("ascii", p, p + 4);
    const tam = b.readUInt32LE(p + 4);
    const corpo = b.subarray(p + 8, Math.min(b.length, p + 8 + tam));
    if (id === "fmt ") {
      let formato = corpo.readUInt16LE(0);
      if (formato === 0xfffe && corpo.length >= 26) formato = corpo.readUInt16LE(24); // subformato do EXTENSIBLE
      fmt = { formato, canais: corpo.readUInt16LE(2), sr: corpo.readUInt32LE(4), bits: corpo.readUInt16LE(14) };
    } else if (id === "data") {
      dados = corpo;
    }
    p += 8 + tam + (tam % 2); // blocos têm tamanho par
  }
  if (!fmt || !dados) throw new Error(`${caminho}: WAV sem fmt ou data`);
  const { formato, canais, sr, bits } = fmt;
  const bytes = bits / 8;
  const ler = ((): ((o: number) => number) => {
    if (formato === 3 && bits === 32) return (o) => dados!.readFloatLE(o);
    if (formato === 3 && bits === 64) return (o) => dados!.readDoubleLE(o);
    if (formato === 1 && bits === 8) return (o) => (dados![o] - 128) / 128;
    if (formato === 1 && bits === 16) return (o) => dados!.readInt16LE(o) / 32768;
    if (formato === 1 && bits === 24) return (o) => dados!.readIntLE(o, 3) / 8388608;
    if (formato === 1 && bits === 32) return (o) => dados!.readInt32LE(o) / 2147483648;
    throw new Error(`${caminho}: formato WAV não suportado (formato ${formato}, ${bits} bits)`);
  })();
  const n = Math.floor(dados.length / (bytes * canais));
  const amostras = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let c = 0; c < canais; c++) s += ler((i * canais + c) * bytes);
    amostras[i] = s / canais;
  }
  return { sr, amostras };
}

// Grava mono, PCM 16 bits.
export function escreverWav(caminho: string, amostras: Float32Array, sr: number): void {
  const n = amostras.length;
  const b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0, "ascii");
  b.writeUInt32LE(36 + n * 2, 4);
  b.write("WAVEfmt ", 8, "ascii");
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); // PCM
  b.writeUInt16LE(1, 22); // mono
  b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36, "ascii");
  b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, amostras[i]));
    b.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  mkdirSync(dirname(caminho), { recursive: true });
  writeFileSync(caminho, b);
}
