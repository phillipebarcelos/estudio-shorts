// Premixagem do episódio numa faixa só (o Remotion atenua ao somar muitas faixas): voz + efeitos + música
// com ducking; depois normaliza para -14 LUFS e limita o pico em -1 dBFS.
// Uso: npm run mix -- EP000 [--raiz <pasta>]  → public/episodios/<n>/mix.wav
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { carregarEpisodio } from "../carregar";
import { derivarEfeitos } from "../../src/motor/efeitos";
import { FPS, duracaoEmQuadros, resolverAcoes, resolverPlanos } from "../../src/motor/linhaDoTempo";
import type { Episodio, FalaLinha } from "../../src/motor/tipos";
import type { MedicaoSom } from "../../src/verificacao/boletim";
import { lufsIntegrado, picoDbfs, quedaEntreFalasDb } from "./lufs";
import { gerarSons, sonsDesatualizados } from "./sons";
import { escreverWav, lerWav } from "./wav";

export const SR_MIX = 48000;
export const LUFS_ALVO = -14;
export const TETO_DBFS = -1;
// --- Ajuste do ducking e da trilha ------------------------------------------------------------------
// Afinado para a voz de RASCUNHO (SAPI); reafinar com a voz real (ElevenLabs/voz própria).
// EP000 com SAPI (50,1 s): queda 2,53 dB, -14,15 LUFS, pico -1,04 dBFS. A música foi baixada a pedido do dono
// (era -16 dB e 0,3 sob a fala): agora fica 6 dB mais baixa nos intervalos e 12 dB mais baixa sob a fala.
const NIVEL_TRILHA_DB = -22; // RMS da trilha (dBFS) antes da soma, ganho 1,0
const MUSICA_LIVRE = 1.0; // ganho da música sem voz (intervalos e pausas)
const MUSICA_SOB_FALA = 0.15; // ganho da música com voz ativa
// 14/12/2026: a queda entre falas oscilava perto de 3 dB porque as sílabas fracas e as micropausas da voz ficam
// sobre a música abaixada. Em vez de subir a música (o dono a quer baixa), a voz passa por um compressor leve
// (comprimirVoz, limiar -26 dB desde o EP002): EP000 2,7 dB, EP001 2,5 dB, EP002 2,8 dB. Reafinar com a voz real.
const RAMPA = 0.08; // s, rampas de descida e subida da música
const JANELA_ENV = 0.02; // s, RMS da envoltória da voz
const ATAQUE_ENV = 0.01; // s
const SOLTURA_ENV = 0.05; // s
const LIMIAR_VOZ_DB = -30; // dBFS na faixa de voz antes da normalização: acima disso a voz está ativa
// ------------------------------------------------------------------------------------------------------
const LOOKAHEAD = 0.005; // s
const SOLTURA = 0.05; // s, constante de tempo da volta do ganho do limitador
const TOLERANCIA_LU = 0.3;
const ITERACOES = 3;

// permitirSilencio: wav de voz ausente vira silêncio (só para testes); sem ela, voz ausente é erro.
export interface OpcoesMix { sr?: number; raiz?: string; sons?: string; abaixar?: number; nivelTrilhaDb?: number; permitirSilencio?: boolean }

// Onde está o wav da fala. A voz grava "voz/<id>.wav" (relativo a public/episodios/<n>/);
// linhas antigas trazem "episodios/<n>/voz/<id>.wav" (relativo a public/).
export function caminhoDaVoz(ep: Episodio, f: FalaLinha, raiz = process.cwd()): string {
  const a = f.arquivo.replace(/\\/g, "/");
  return a.startsWith("episodios/") ? join(raiz, "public", a) : join(raiz, "public", "episodios", ep.meta.numero, a);
}

/** Comprime o som para no máximo `max` amostras (reamostragem: o envelope inteiro cabe, sem corte seco). */
export function caberEm(x: Float32Array, max?: number): Float32Array {
  if (max === undefined || x.length <= max || max <= 0) return x;
  return reamostrar(x, x.length, max).subarray(0, max);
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

// Ducking pela voz (sidechain): envoltória da faixa de voz somada (RMS em JANELA_ENV = 20 ms, ataque
// ATAQUE_ENV = 10 ms, soltura SOLTURA_ENV = 50 ms); com voz ativa (envoltória > LIMIAR_VOZ_DB = -30 dBFS, antes
// da normalização) a música vai a MUSICA_SOB_FALA. Rampas de RAMPA = 80 ms: a descida termina quando a voz começa
// (olha adiante) e a subida começa quando a envoltória cai. Pausas dentro da fala devolvem a música a MUSICA_LIVRE.
export function ganhoDaMusicaPelaVoz(voz: Float32Array, sr: number, abaixar = MUSICA_SOB_FALA): Float32Array {
  const n = voz.length;
  const J = Math.max(1, Math.round(JANELA_ENV * sr));
  const aA = 1 - Math.exp(-1 / (ATAQUE_ENV * sr)), aR = 1 - Math.exp(-1 / (SOLTURA_ENV * sr));
  const limiar = 10 ** (LIMIAR_VOZ_DB / 20);
  const ativa = new Uint8Array(n);
  let soma = 0, env = 0;
  for (let i = 0; i < n; i++) {
    soma += voz[i] * voz[i] - (i >= J ? voz[i - J] * voz[i - J] : 0);
    const rms = Math.sqrt(Math.max(0, soma) / J);
    env += (rms - env) * (rms > env ? aA : aR);
    ativa[i] = env > limiar ? 1 : 0;
  }
  const R = Math.max(1, Math.round(RAMPA * sr));
  // alvo[i] = há voz ativa em [i, i+R+J]: a rampa de descida antecipa a fala, e J compensa o atraso da
  // detecção (janela RMS para trás + ataque), para a música já estar abaixada quando a voz começa
  const alvo = new Uint8Array(n);
  let proxima = Infinity;
  for (let i = n - 1; i >= 0; i--) {
    if (ativa[i]) proxima = i;
    alvo[i] = proxima - i <= R + J ? 1 : 0;
  }
  const g = new Float32Array(n);
  let d = 0; // 0 = livre, 1 = abaixada
  for (let i = 0; i < n; i++) {
    d = alvo[i] ? Math.min(1, d + 1 / R) : Math.max(0, d - 1 / R);
    g[i] = MUSICA_LIVRE + (abaixar - MUSICA_LIVRE) * d;
  }
  return g;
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

// Ajusta o RMS do sinal para o nível pedido (dBFS).
function noNivel(x: Float32Array, db: number): Float32Array {
  let soma = 0;
  for (const v of x) soma += v * v;
  const rms = Math.sqrt(soma / x.length);
  return rms > 0 ? x.map((v) => (v * ganhoDb(db)) / rms) : x;
}

// Normaliza para -14 LUFS e limita; se o limitador mexer mais de 0,3 LU na loudness, corrige o ganho e limita
// de novo (no máximo 3 vezes).
// Compressor leve na voz: sílabas fortes descem, as fracas ficam; depois o masterizar devolve o volume.
// Deixa a fala mais uniforme e diminui a queda entre falas sem subir a música sob a fala.
export const COMPRESSOR = { limiarDb: -26, razao: 3, ataque: 0.005, soltura: 0.08, janela: 0.01 };
export function comprimirVoz(x: Float32Array, sr: number, c = COMPRESSOR): Float32Array {
  const J = Math.max(1, Math.round(c.janela * sr));
  const aA = Math.exp(-1 / (c.ataque * sr)), aS = Math.exp(-1 / (c.soltura * sr));
  const out = new Float32Array(x.length);
  let soma = 0, env = 0;
  for (let i = 0; i < x.length; i++) {
    soma += x[i] * x[i];
    if (i >= J) soma -= x[i - J] * x[i - J];
    const rms = Math.sqrt(Math.max(0, soma) / Math.min(i + 1, J));
    env = rms > env ? aA * env + (1 - aA) * rms : aS * env + (1 - aS) * rms;
    const db = 20 * Math.log10(env + 1e-9);
    const reducao = db > c.limiarDb ? (db - c.limiarDb) * (1 - 1 / c.razao) : 0;
    out[i] = x[i] * 10 ** (-reducao / 20);
  }
  return out;
}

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

  // Falas (ganho 1,0). Wav ausente é erro (a voz não foi gerada); com permitirSilencio vira silêncio, com aviso.
  const voz = new Float32Array(n);
  const faltando: string[] = [];
  for (const f of ep.linha.falas) {
    const c = caminhoDaVoz(ep, f, raiz);
    if (!existsSync(c)) { faltando.push(c); continue; }
    const w = lerWav(c);
    somar(voz, reamostrar(w.amostras, w.sr, sr), Math.round(f.inicio * sr), 1);
  }
  if (faltando.length && !opcoes.permitirSilencio) {
    throw new Error(`${ep.meta.numero}: wav de voz não encontrado: ${faltando.join(", ")}: rode npm run episodio -- voz ${ep.meta.numero}`);
  }
  if (faltando.length) console.warn(`AVISO: ${ep.meta.numero}: sem wav de voz para ${faltando.join(", ")} (silêncio no lugar).`);

  mix.set(comprimirVoz(voz, sr));

  // Efeitos com o volume de derivarEfeitos; com duracao, o som é comprimido para caber nela.
  const planos = resolverPlanos(ep.planos, ep.linha);
  for (const e of derivarEfeitos(planos, resolverAcoes(planos, ep.linha), ep.linha, FPS, quadros)) {
    somar(mix, caberEm(som(e.som), e.duracao === undefined ? undefined : Math.round((e.duracao / FPS) * sr)), Math.round((e.de / FPS) * sr), e.volume);
  }

  // Música em loop pela duração inteira, com ducking pela voz.
  const musica = noNivel(som("musica"), opcoes.nivelTrilhaDb ?? NIVEL_TRILHA_DB);
  const ganho = ganhoDaMusicaPelaVoz(voz, sr, opcoes.abaixar ?? MUSICA_SOB_FALA);
  for (let i = 0; i < n; i++) mix[i] += musica[i % musica.length] * ganho[i];

  return masterizar(mix, sr);
}

export function medirSom(amostras: Float32Array, sr: number): MedicaoSom {
  return { quedaDb: quedaEntreFalasDb(amostras, sr), lufs: lufsIntegrado(amostras, sr), picoDbfs: picoDbfs(amostras) };
}

export function caminhoDoMix(numero: string, raiz = process.cwd()): string {
  return join(raiz, "public", "episodios", numero, "mix.wav");
}

// O mix.wav existe e é mais novo que tudo de que depende (linha.json, planos.json, voz/*.wav)?
// Devolve o problema (com o comando que resolve) ou undefined se está em dia.
export function problemaDoMix(numero: string, raiz = process.cwd()): string | undefined {
  const mix = caminhoDoMix(numero, raiz);
  const rodar = `rode npm run episodio -- mix ${numero}`;
  if (!existsSync(mix)) return `public/episodios/${numero}/mix.wav não encontrado: ${rodar}`;
  const pub = join(raiz, "public", "episodios", numero);
  const dirVoz = join(pub, "voz");
  const fontes = [join(pub, "linha.json"), join(raiz, "episodios", numero, "planos.json"),
    ...(existsSync(dirVoz) ? readdirSync(dirVoz).filter((f) => f.endsWith(".wav")).map((f) => join(dirVoz, f)) : [])];
  const tMix = statSync(mix).mtimeMs;
  const novos = fontes.filter((c) => existsSync(c) && statSync(c).mtimeMs > tMix)
    .map((c) => relative(raiz, c).replace(/\\/g, "/"));
  if (!novos.length) return undefined;
  const lista = novos.length > 3 ? `${novos.slice(0, 3).join(", ")} e mais ${novos.length - 3}` : novos.join(", ");
  return `public/episodios/${numero}/mix.wav desatualizado (mais antigo que ${lista}): ${rodar}`;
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
  if (sonsDesatualizados(sons)) { gerarSons(sons); console.log(`Sons gerados em ${sons}`); }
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
