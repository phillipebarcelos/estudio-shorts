// Efeitos sonoros e trilha 8-bit gerados EM CÓDIGO (sem biblioteca, sem direito autoral).
// Os 6 do spike (pop, whoosh, boing, impacto, splash, musica) + puf, passos, giro + os 5 suaves de transição
// (sopro, toque, bolha, deslize, brilho: sem agudo áspero, ataque macio). Mono, 48 kHz, 16 bits.
// Uso: npm run sons [-- <destino>]  (padrão: public/sons)
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { escreverWav } from "./wav";

export const SR_SONS = 48000;
export const DURACAO_TRILHA = 40; // s; a mixagem põe em loop
export const RMS_TRILHA_DB = -16; // nível em que a trilha é gerada (como no spike); o nível na mixagem é ajustado em mixar.ts
export const SONS = ["pop", "whoosh", "boing", "impacto", "splash", "musica", "puf", "passos", "giro", "sopro", "toque", "bolha", "deslize", "brilho"] as const;
export type NomeSom = (typeof SONS)[number];

// Ruído determinístico (mesmo resultado a cada execução).
function criarRuido(semente = 12345) {
  return () => {
    semente = (semente * 1103515245 + 12345) & 0x7fffffff;
    return (semente / 0x7fffffff) * 2 - 1;
  };
}

const gerar = (seg: number, fn: (t: number, i: number) => number) => {
  const out = new Float32Array(Math.floor(seg * SR_SONS));
  for (let i = 0; i < out.length; i++) out[i] = fn(i / SR_SONS, i);
  return out;
};

export function sintetizar(nome: NomeSom, rmsTrilhaDb = RMS_TRILHA_DB): Float32Array {
  const ruido = criarRuido();
  const SR = SR_SONS;
  switch (nome) {
    case "pop": { // balão/fala aparecendo
      let fase = 0;
      return gerar(0.09, (t) => {
        fase += (2 * Math.PI * (900 - 6000 * t)) / SR;
        return Math.sin(fase) * Math.exp(-t * 40) * 0.8;
      });
    }
    case "whoosh": { // corte/zoom de câmera
      let y = 0;
      const dur = 0.28;
      return gerar(dur, (t) => {
        const env = Math.sin((Math.PI * t) / dur) ** 2;
        y += (0.04 + 0.25 * (t / dur)) * (ruido() - y);
        return y * env * 1.6;
      });
    }
    case "boing": { // troca de expressão, pulo
      let fase = 0;
      return gerar(0.3, (t) => {
        const f = 260 + 90 * Math.sin(2 * Math.PI * 14 * t) * Math.exp(-t * 6);
        fase += (2 * Math.PI * f) / SR;
        return Math.sign(Math.sin(fase)) * 0.25 * Math.exp(-t * 9);
      });
    }
    case "impacto": { // carimbo e tremor
      let fase = 0, y = 0;
      return gerar(0.5, (t) => {
        fase += (2 * Math.PI * (110 * Math.exp(-t * 5) + 35)) / SR;
        y += 0.15 * (ruido() - y);
        return (Math.sin(fase) * 0.9 + y * 0.8 * Math.exp(-t * 25)) * Math.exp(-t * 6);
      });
    }
    case "splash": { // queda
      let y = 0;
      return gerar(0.6, (t) => {
        y += 0.3 * (ruido() - y);
        const bolhas = Math.sin(2 * Math.PI * (300 + 200 * Math.sin(t * 40)) * t) * 0.2;
        return (y * 1.2 + bolhas) * Math.exp(-t * 5);
      });
    }
    case "puf": { // transformação: nuvem de fumaça (ruído que escurece + estalo grave)
      let y = 0, fase = 0;
      const dur = 0.35;
      return gerar(dur, (t) => {
        y += (0.5 * Math.exp(-t * 8) + 0.03) * (ruido() - y);
        fase += (2 * Math.PI * (180 * Math.exp(-t * 10) + 60)) / SR;
        const ataque = Math.min(1, t / 0.005);
        return (y * 1.4 + Math.sin(fase) * 0.4) * ataque * Math.exp(-t * 9);
      });
    }
    case "passos": { // andar/entrar/sair: 3 passos curtos
      const batidas = [0, 0.22, 0.44];
      let y = 0;
      return gerar(0.6, (t) => {
        y += 0.2 * (ruido() - y);
        let v = 0;
        for (const b of batidas) {
          const d = t - b;
          if (d >= 0) v += (Math.sin(2 * Math.PI * 90 * d) * 0.7 + y * 0.6) * Math.exp(-d * 45);
        }
        return v * 0.8;
      });
    }
    case "giro": { // girar: varredura sobe e desce
      let fase = 0;
      const dur = 0.5;
      return gerar(dur, (t) => {
        const f = 400 + 900 * Math.sin((Math.PI * t) / dur);
        fase += (2 * Math.PI * f) / SR;
        const env = Math.sin((Math.PI * t) / dur);
        return (((fase / (2 * Math.PI)) % 1) < 0.5 ? 1 : -1) * 0.18 * env + Math.sin(fase) * 0.15 * env;
      });
    }
    case "sopro": { // transição: ar passando, filtrado (sem chiado agudo)
      let y = 0, z = 0;
      const dur = 0.24;
      return gerar(dur, (t) => {
        const env = Math.sin((Math.PI * t) / dur) ** 3;
        y += (0.02 + 0.06 * Math.sin((Math.PI * t) / dur)) * (ruido() - y);
        z += 0.3 * (y - z);
        return z * env * 2.2;
      });
    }
    case "toque": { // transição: batidinha de madeira (marimba)
      return gerar(0.16, (t) => {
        const ataque = Math.min(1, t / 0.003);
        return (Math.sin(2 * Math.PI * 784 * t) * 0.5 + Math.sin(2 * Math.PI * 1568 * t) * 0.12 * Math.exp(-t * 60)) * ataque * Math.exp(-t * 28);
      });
    }
    case "bolha": { // transição: bolhinha subindo
      let fase = 0;
      const dur = 0.13;
      return gerar(dur, (t) => {
        fase += (2 * Math.PI * (320 + 900 * (t / dur) ** 2)) / SR;
        return Math.sin(fase) * 0.5 * Math.sin((Math.PI * t) / dur);
      });
    }
    case "deslize": { // transição: glissando macio de baixo para cima
      let fase = 0;
      const dur = 0.22;
      return gerar(dur, (t) => {
        fase += (2 * Math.PI * (420 * 2 ** ((t / dur) * 1.2))) / SR;
        return (Math.sin(fase) * 0.4 + Math.sin(2 * fase) * 0.08) * Math.sin((Math.PI * t) / dur) ** 2;
      });
    }
    case "brilho": { // transição: duas notas de sininho
      const nota = (f: number, de: number, t: number) => (t < de ? 0 : Math.sin(2 * Math.PI * f * (t - de)) * Math.exp(-(t - de) * 14) * Math.min(1, (t - de) / 0.004));
      return gerar(0.32, (t) => (nota(1319, 0, t) + nota(1760, 0.07, t)) * 0.3);
    }
    case "musica": return trilha(ruido, rmsTrilhaDb);
  }
}

// Trilha 8-bit em loop: 120 BPM, Dó–Lá menor–Fá–Sol, onda quadrada + baixo triangular + chimbal + bumbo.
// "Cheia": ganho para o RMS pedido com limitador suave (tanh), para não haver buraco entre as falas.
function trilha(ruido: () => number, rmsDb: number): Float32Array {
  const batida = 60 / 120;
  const nota = (n: number) => 440 * 2 ** ((n - 69) / 12);
  const acordes = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
  const melodia = [0, 2, 1, 2, 0, 2, 1, 2, 2, 1, 0, 1, 2, 1, 0, 1];
  const bruta = gerar(DURACAO_TRILHA, (t) => {
    const b = t / batida;
    const ac = acordes[Math.floor(b / 4) % 4];
    const passo = Math.floor(b * 2) % 16; // colcheias
    const notaLead = ac[melodia[passo] % 3] + 12;
    const tPasso = (b * 2) % 1;
    const lead = ((t * nota(notaLead)) % 1 < 0.25 ? 1 : -1) * 0.12 * Math.exp(-tPasso * 3);
    const fb = nota(ac[0] - 24);
    const baixo = (2 * Math.abs(2 * ((t * fb) % 1) - 1) - 1) * 0.22;
    const chimbal = ruido() * 0.06 * Math.exp(-tPasso * 40);
    const bumbo = Math.floor(b) % 2 === 0 ? Math.sin(2 * Math.PI * 55 * (b % 1) * batida) * 0.3 * Math.exp(-(b % 1) * 12) : 0;
    return lead + baixo + chimbal + bumbo;
  });
  let soma = 0;
  for (const v of bruta) soma += v * v;
  const ganho = 10 ** (rmsDb / 20) / Math.sqrt(soma / bruta.length);
  return bruta.map((v) => Math.tanh(v * ganho) * 0.95);
}

// Selo da versão: hash deste arquivo (fim de linha normalizado). Mudou a síntese, muda o selo e os sons são refeitos.
const SELO = "versao.txt";
function versaoDosSons(): string {
  const fonte = readFileSync(fileURLToPath(import.meta.url), "utf8").replace(/\r\n/g, "\n");
  return createHash("sha1").update(fonte).digest("hex");
}

export function gerarSons(destino: string): void {
  for (const nome of SONS) escreverWav(join(destino, `${nome}.wav`), sintetizar(nome), SR_SONS);
  writeFileSync(join(destino, SELO), versaoDosSons());
}

// Falta algum wav ou eles foram gerados por outra versão de sons.ts?
export function sonsDesatualizados(destino: string): boolean {
  const selo = join(destino, SELO);
  if (SONS.some((s) => !existsSync(join(destino, `${s}.wav`))) || !existsSync(selo)) return true;
  return readFileSync(selo, "utf8").trim() !== versaoDosSons();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const destino = process.argv[2] ?? join(process.cwd(), "public", "sons");
  gerarSons(destino);
  console.log("Sons gerados em", destino);
}
