// Premixagem do episódio numa faixa só (o Remotion atenua ao somar muitas faixas): voz + efeitos + música
// com ducking; depois normaliza para -14 LUFS e limita o pico em -1 dBFS.
// Uso: npm run mix -- EP000 [--raiz <pasta>]  → public/episodios/<n>/mix.wav
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { carregarEpisodio } from "../carregar";
import { derivarEfeitos } from "../../src/motor/efeitos";
import { FPS, duracaoEmQuadros, resolverAcoes, resolverPlanos } from "../../src/motor/linhaDoTempo";
import type { Episodio, FalaLinha } from "../../src/motor/tipos";
import type { MedicaoSom } from "../../src/verificacao/boletim";
import { lufsIntegrado, picoDbfs, quedaEntreFalasDb } from "./lufs";
import { SONS, gerarSons } from "./sons";
import { escreverWav, lerWav } from "./wav";

export const SR_MIX = 48000;
export const LUFS_ALVO = -14;
export const TETO_DBFS = -1;
const MUSICA_LIVRE = 1.0; // ganho da música nos intervalos
const MUSICA_SOB_FALA = 0.35; // ganho da música sob as falas
const RAMPA = 0.08; // s
const LOOKAHEAD = 0.005; // s
const SOLTURA = 0.05; // s, constante de tempo da volta do ganho do limitador
const TOLERANCIA_LU = 0.3;
const ITERACOES = 3;

export interface OpcoesMix { sr?: number; raiz?: string; sons?: string }

// Onde está o wav da fala. A voz grava "voz/<id>.wav" (relativo a public/episodios/<n>/);
// linhas antigas trazem "episodios/<n>/voz/<id>.wav" (relativo a public/).
export function caminhoDaVoz(ep: Episodio, f: FalaLinha, raiz = process.cwd()): string {
  const a = f.arquivo.replace(/\\/g, "/");
  return a.startsWith("episodios/") ? join(raiz, "public", a) : join(raiz, "public", "episodios", ep.meta.numero, a);
}

// Reamostragem por interpolação linear (voz de rascunho 22.050 Hz → taxa do mix).
export function reamostrar(x: Float32Array, de: number, para: number): Float32Array {
  if (de === para) return x;
  const n = Math.floor((x.length * para) / de);
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = (i * de) / para;
    const k = Math.floor(p);
    const f = p - k;
    y[i] = x[k] * (1 - f) + (k + 1 < x.length ? x[k + 1] : 0) * f;
  }
  return y;
}

function somar(destino: Float32Array, fonte: Float32Array, inicio: number, ganho: number) {
  for (let i = Math.max(0, -inicio); i < fonte.length && inicio + i < destino.length; i++) destino[inicio + i] += fonte[i] * ganho;
}

// Ganho da música no tempo: 1,0 nos intervalos, 0,35 sob as falas; rampa de 80 ms que termina quando a fala
// começa e começa quando ela termina.
export function ganhoDaMusica(ep: Episodio, n: number, sr: number): Float32Array {
  const abaixa = new Float32Array(n); // 0 = livre, 1 = sob fala
  const r = RAMPA * sr;
  for (const f of ep.linha.falas) {
    const ini = f.inicio * sr, fim = (f.inicio + f.duracao) * sr;
    for (let i = Math.max(0, Math.floor(ini - r)); i < Math.min(n, Math.ceil(fim + r)); i++) {
      const d = i < ini ? 1 - (ini - i) / r : i > fim ? 1 - (i - fim) / r : 1;
      if (d > abaixa[i]) abaixa[i] = d;
    }
  }
  return abaixa.map((d) => MUSICA_LIVRE + (MUSICA_SOB_FALA - MUSICA_LIVRE) * d);
}

// Limitador com look-ahead: o ganho de cada amostra é o mínimo exigido nos próximos 5 ms, suavizado por
// média móvel do mesmo comprimento (a média de valores ≤ ao exigido no pico nunca o ultrapassa), com soltura
// exponencial. Offline: o look-ahead não atrasa o sinal.
export function limitar(x: Float32Array, sr: number, tetoDbfs = TETO_DBFS): Float32Array {
  const teto = 10 ** (tetoDbfs / 20) * 0.9999; // margem para o arredondamento do Float32
  const n = x.length, L = Math.max(1, Math.round(LOOKAHEAD * sr));
  const exigido = new Float32Array(n);
  for (let i = 0; i < n; i++) exigido[i] = Math.abs(x[i]) > teto ? teto / Math.abs(x[i]) : 1;
  // mínimo em [i, i+L] (fila monotônica)
  const minimo = new Float32Array(n);
  const fila: number[] = [];
  let cabeca = 0;
  for (let j = 0; j < n + L; j++) {
    if (j < n) {
      while (fila.length > cabeca && exigido[fila[fila.length - 1]] >= exigido[j]) fila.pop();
      fila.push(j);
    }
    const i = j - L;
    if (i >= 0) {
      while (fila[cabeca] < i) cabeca++;
      minimo[i] = exigido[fila[cabeca]];
    }
  }
  // média de minimo[i-L .. i] (antes do começo vale 1)
  const y = new Float32Array(n);
  const a = 1 - Math.exp(-1 / (SOLTURA * sr));
  let soma = L, env = 1; // L valores "1" antes do começo
  for (let i = 0; i < n; i++) {
    soma += minimo[i] - (i - L - 1 >= 0 ? minimo[i - L - 1] : 1);
    const g = soma / (L + 1);
    env = Math.min(g, env + (1 - env) * a);
    const v = x[i] * env;
    y[i] = Math.max(-teto, Math.min(teto, v)); // segurança; o envelope já garante
  }
  return y;
}

const ganhoDb = (db: number) => 10 ** (db / 20);

// Normaliza para -14 LUFS e limita; se o limitador mexer mais de 0,3 LU na loudness, corrige o ganho e limita
// de novo (no máximo 3 vezes).
export function masterizar(x: Float32Array, sr: number): Float32Array {
  const l0 = lufsIntegrado(x, sr);
  if (!Number.isFinite(l0)) return limitar(x, sr);
  let g = ganhoDb(LUFS_ALVO - l0);
  let y = x;
  for (let k = 0; k < ITERACOES; k++) {
    y = limitar(x.map((v) => v * g), sr);
    const l = lufsIntegrado(y, sr);
    if (Math.abs(l - LUFS_ALVO) <= TOLERANCIA_LU) break;
    g *= ganhoDb(LUFS_ALVO - l);
  }
  return y;
}

export function mixar(ep: Episodio, opcoes: OpcoesMix = {}): Float32Array {
  const sr = opcoes.sr ?? SR_MIX;
  const raiz = opcoes.raiz ?? process.cwd();
  const dirSons = opcoes.sons ?? join(raiz, "public", "sons");
  const quadros = duracaoEmQuadros(ep.linha);
  const n = Math.round((quadros / FPS) * sr);
  const mix = new Float32Array(n);

  const cache = new Map<string, Float32Array>();
  const som = (nome: string) => {
    if (!cache.has(nome)) {
      const c = join(dirSons, `${nome}.wav`);
      if (!existsSync(c)) throw new Error(`${c} não encontrado: rode npm run sons`);
      const w = lerWav(c);
      cache.set(nome, reamostrar(w.amostras, w.sr, sr));
    }
    return cache.get(nome)!;
  };

  // Falas (ganho 1,0). Wav ausente vira silêncio, com aviso.
  const faltando: string[] = [];
  for (const f of ep.linha.falas) {
    const c = caminhoDaVoz(ep, f, raiz);
    if (!existsSync(c)) { faltando.push(f.id); continue; }
    const w = lerWav(c);
    somar(mix, reamostrar(w.amostras, w.sr, sr), Math.round(f.inicio * sr), 1);
  }
  if (faltando.length) console.warn(`AVISO: ${ep.meta.numero}: sem wav de voz para ${faltando.join(", ")} (silêncio no lugar).`);

  // Efeitos com o volume de derivarEfeitos.
  const planos = resolverPlanos(ep.planos, ep.linha);
  for (const e of derivarEfeitos(planos, resolverAcoes(planos, ep.linha), ep.linha, FPS, quadros)) {
    somar(mix, som(e.som), Math.round((e.de / FPS) * sr), e.volume);
  }

  // Música em loop pela duração inteira, com ducking.
  const musica = som("musica");
  const ganho = ganhoDaMusica(ep, n, sr);
  for (let i = 0; i < n; i++) mix[i] += musica[i % musica.length] * ganho[i];

  return masterizar(mix, sr);
}

export function medirSom(amostras: Float32Array, sr: number): MedicaoSom {
  return { quedaDb: quedaEntreFalasDb(amostras, sr), lufs: lufsIntegrado(amostras, sr), picoDbfs: picoDbfs(amostras) };
}

export function caminhoDoMix(numero: string, raiz = process.cwd()): string {
  return join(raiz, "public", "episodios", numero, "mix.wav");
}

// Mede o mix.wav do episódio (o render não altera o áudio: medir o mix equivale a medir o vídeo).
// Sem mix.wav: undefined.
export function medirSomDoEpisodio(numero: string, raiz = process.cwd()): MedicaoSom | undefined {
  const c = caminhoDoMix(numero, raiz);
  if (!existsSync(c)) return undefined;
  const w = lerWav(c);
  return medirSom(w.amostras, w.sr);
}

function principal(): number {
  const args = process.argv.slice(2);
  const iRaiz = args.indexOf("--raiz");
  const raiz = iRaiz >= 0 ? args[iRaiz + 1] : process.cwd();
  const numero = args.find((a, i) => !a.startsWith("--") && (iRaiz < 0 || i !== iRaiz + 1));
  if (!numero || (iRaiz >= 0 && !raiz)) { console.error("uso: npm run mix -- EP001 [--raiz <pasta>]"); return 2; }
  const sons = join(raiz, "public", "sons");
  if (SONS.some((s) => !existsSync(join(sons, `${s}.wav`)))) { gerarSons(sons); console.log(`Sons gerados em ${sons}`); }
  const inicio = Date.now();
  const mix = mixar(carregarEpisodio(numero, raiz), { raiz, sons });
  const destino = caminhoDoMix(numero, raiz);
  escreverWav(destino, mix, SR_MIX);
  const m = medirSom(lerWav(destino).amostras, SR_MIX);
  console.log(`${destino} (${(mix.length / SR_MIX).toFixed(2)} s, ${((Date.now() - inicio) / 1000).toFixed(1)} s para mixar)`);
  console.log(`LUFS ${m.lufs.toFixed(2)} | pico ${m.picoDbfs.toFixed(2)} dBFS | queda ${m.quedaDb.toFixed(2)} dB`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(principal());
