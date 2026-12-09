// CLI do episódio: npm run episodio -- <novo|voz|validar|mix|render|produzir|status> [EPxxx]
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { arquivosDoEpisodio, carregarEpisodio } from "./carregar";
import { indexarEpisodios } from "./indexar";
import { boletimEmMarkdown } from "./verificar";
import { gerarBoletim } from "../src/verificacao/boletim";
import { validarEpisodio } from "../src/motor/validar";
import type { EpisodioMeta } from "../src/motor/tipos";

export const COMANDOS = ["novo", "voz", "validar", "mix", "render", "produzir", "status"] as const;
export type Comando = (typeof COMANDOS)[number];

const USO = `uso: npm run episodio -- <${COMANDOS.join("|")}> [EPxxx]   (novo sem número usa o próximo livre)`;

// Próximo número livre: maior EPnnn existente + 1; pastas com "_" (modelo) são ignoradas.
export function proximoNumero(raiz = process.cwd()): string {
  const dir = join(raiz, "episodios");
  let maior = -1;
  if (existsSync(dir)) {
    for (const n of readdirSync(dir)) {
      const m = /^EP(\d+)$/.exec(n);
      if (m && statSync(join(dir, n)).isDirectory()) maior = Math.max(maior, Number(m[1]));
    }
  }
  return `EP${String(maior + 1).padStart(3, "0")}`;
}

export interface Argumentos { comando: Comando; numero?: string }

export function lerArgumentos(argv: string[]): Argumentos | string {
  const [comando, numero, ...resto] = argv;
  if (!comando || !(COMANDOS as readonly string[]).includes(comando)) return USO;
  if (resto.length) return USO;
  if (numero !== undefined && !/^EP\d{3,}$/.test(numero)) return `número inválido "${numero}" (esperado EP001)`;
  if (comando !== "novo" && !numero) return `o comando ${comando} precisa do número do episódio\n${USO}`;
  return { comando: comando as Comando, numero };
}

// Um passo é um processo filho ou uma ação interna (ver executarPasso).
export type Passo =
  | { nome: string; cmd: string; args: string[] }
  | { nome: string; interno: "validar" | "indexar" | "checarMix" | "marcarProduzido" };
export type Runner = (passo: Passo, numero: string) => number;

const tsx = (arquivo: string, ...args: string[]) => ({ cmd: "npx", args: ["tsx", arquivo, ...args] });

export function passosDe(comando: "voz" | "validar" | "mix" | "render" | "produzir", numero: string, voz: EpisodioMeta["voz"] = "rascunho"): Passo[] {
  const vozPasso = (): Passo[] => voz === "elevenlabs" ? [] : [
    { nome: "voz", cmd: "powershell", args: ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "ferramentas/voz/rascunho.ps1", "-Episodio", numero] },
    { nome: "indexar", interno: "indexar" },
  ];
  const passos: Record<string, Passo[]> = {
    voz: vozPasso(),
    validar: [{ nome: "validar", interno: "validar" }],
    mix: [{ nome: "mix", ...tsx("ferramentas/audio/mixar.ts", numero) }],
    render: [
      { nome: "checar mix", interno: "checarMix" },
      { nome: "indexar", interno: "indexar" },
      { nome: "render", cmd: "npx", args: ["remotion", "render", "src/index.ts", numero, `saida/${numero}.mp4`] },
    ],
  };
  if (comando !== "produzir") return passos[comando];
  // validar precisa do linha.json, que só a voz gera: por isso a voz vem antes.
  return [...passos.voz, ...passos.validar, ...passos.mix,
    { nome: "verificar --video", ...tsx("ferramentas/verificar.ts", numero, "--video") },
    ...passos.render, { nome: "marcar produzido", interno: "marcarProduzido" }];
}

export interface Resultado { codigo: number; tempos: { nome: string; segundos: number }[] }

// Roda os passos em ordem, para no primeiro que falhar e mede o tempo de cada um.
export function executarPassos(passos: Passo[], numero: string, runner: Runner, relogio: () => number = Date.now, log: (s: string) => void = console.log): Resultado {
  const tempos: Resultado["tempos"] = [];
  const t0 = relogio();
  let codigo = 0;
  for (const p of passos) {
    log(`\n=== ${p.nome} (${numero}) ===`);
    const ini = relogio();
    codigo = runner(p, numero);
    const segundos = (relogio() - ini) / 1000;
    tempos.push({ nome: p.nome, segundos });
    log(`--- ${p.nome}: ${codigo === 0 ? "ok" : `falhou (código ${codigo})`} em ${segundos.toFixed(1)} s`);
    if (codigo !== 0) break;
  }
  log(`\nTempo total: ${((relogio() - t0) / 1000).toFixed(1)} s` + (tempos.length > 1 ? ` | ${tempos.map((t) => `${t.nome} ${t.segundos.toFixed(1)} s`).join(" | ")}` : ""));
  return { codigo, tempos };
}

function lerMeta(numero: string, raiz: string): EpisodioMeta {
  return JSON.parse(readFileSync(arquivosDoEpisodio(numero, raiz).meta, "utf8")) as EpisodioMeta;
}

// Cria episodios/<numero> a partir de episodios/_modelo.
export function criarEpisodio(raiz: string, numero = proximoNumero(raiz)): string {
  const destino = join(raiz, "episodios", numero);
  if (existsSync(destino)) throw new Error(`${destino} já existe`);
  const modelo = join(raiz, "episodios", "_modelo");
  if (!existsSync(modelo)) throw new Error(`${modelo} não encontrado`);
  mkdirSync(destino, { recursive: true });
  for (const f of ["roteiro.json", "planos.json"]) cpSync(join(modelo, f), join(destino, f));
  const meta = JSON.parse(readFileSync(join(modelo, "episodio.json"), "utf8")) as EpisodioMeta;
  writeFileSync(join(destino, "episodio.json"), JSON.stringify({ ...meta, numero, status: "regra" }, null, 2) + "\n");
  return numero;
}

// Primeira linha de resultado do boletim.md ("**Todos...**" ou "**N critério(s)...**").
export function resumoDoBoletim(raiz: string, numero: string): string | undefined {
  const c = join(raiz, "episodios", numero, "boletim.md");
  if (!existsSync(c)) return undefined;
  const linha = readFileSync(c, "utf8").split(/\r?\n/).find((l) => l.startsWith("**"));
  return linha?.replace(/\*\*/g, "");
}

export function statusDoEpisodio(raiz: string, numero: string): string[] {
  const a = arquivosDoEpisodio(numero, raiz);
  const meta = existsSync(a.meta) ? lerMeta(numero, raiz) : undefined;
  const tem = (c: string) => (existsSync(c) ? "sim" : "não");
  const pub = join(raiz, "public", "episodios", numero);
  const linhas = [
    `${numero}: status ${meta?.status ?? "(episodio.json ausente)"}${meta ? `, voz ${meta.voz}` : ""}`,
    `  roteiro.json ${tem(a.roteiro)} | planos.json ${tem(a.planos)} | linha.json ${tem(a.linha)}`,
    `  voz/ ${tem(join(pub, "voz"))} | mix.wav ${tem(join(pub, "mix.wav"))} | saida/${numero}.mp4 ${tem(join(raiz, "saida", `${numero}.mp4`))}`,
  ];
  const b = resumoDoBoletim(raiz, numero);
  linhas.push(`  boletim: ${b ?? "ainda não gerado (npm run verificar)"}`);
  return linhas;
}

function spawnar(cmd: string, args: string[], raiz: string): number {
  const r = spawnSync(cmd, args, { cwd: raiz, stdio: "inherit", shell: process.platform === "win32" });
  if (r.error) { console.error(r.error.message); return 1; }
  return r.status ?? 1;
}

export function criarRunner(raiz: string): Runner {
  return (passo, numero) => {
    if ("cmd" in passo) return spawnar(passo.cmd, passo.args, raiz);
    switch (passo.interno) {
      case "indexar":
        writeFileSync(join(raiz, "src", "episodios.gerado.ts"), indexarEpisodios(raiz));
        return 0;
      case "checarMix":
        if (existsSync(join(raiz, "public", "episodios", numero, "mix.wav"))) return 0;
        console.error(`public/episodios/${numero}/mix.wav não encontrado: rode antes npm run episodio -- mix ${numero}`);
        return 1;
      case "marcarProduzido": {
        const caminho = arquivosDoEpisodio(numero, raiz).meta;
        writeFileSync(caminho, JSON.stringify({ ...lerMeta(numero, raiz), status: "produzido" }, null, 2) + "\n");
        return 0;
      }
      case "validar": {
        const ep = carregarEpisodio(numero, raiz);
        const erros = validarEpisodio(ep);
        if (erros.length) { for (const e of erros) console.error(`  - ${e}`); return 1; }
        console.log("estrutura válida");
        const itens = gerarBoletim(ep);
        writeFileSync(join(raiz, "episodios", numero, "boletim.md"), boletimEmMarkdown(numero, itens));
        for (const i of itens) console.log(`[${i.situacao.padEnd(6)}] ${i.criterio}: ${i.valor} (alvo ${i.alvo})${i.situacao === "ok" ? "" : ` - ${i.dica ?? ""}`}`);
        const falhas = itens.filter((i) => i.situacao === "falhou").length;
        if (falhas) console.error(`${falhas} critério(s) obrigatório(s) falharam.`);
        return falhas ? 1 : 0;
      }
    }
  };
}

export function principal(argv: string[], raiz = process.cwd(), runner: Runner = criarRunner(raiz)): number {
  const args = lerArgumentos(argv);
  if (typeof args === "string") { console.error(args); return 2; }
  const { comando, numero } = args;
  try {
    if (comando === "novo") {
      const n = criarEpisodio(raiz, numero);
      console.log(`${n} criado em episodios/${n} (status regra). Preencha episodio.json (regra) e siga com as skills de roteiro.`);
      return 0;
    }
    if (comando === "status") { console.log(statusDoEpisodio(raiz, numero!).join("\n")); return 0; }
    const voz = lerMeta(numero!, raiz).voz;
    if ((comando === "voz" || comando === "produzir") && voz === "elevenlabs") {
      console.error("adaptador elevenlabs ainda não implementado (ver ferramentas/voz/elevenlabs/README.md)");
      return 1;
    }
    return executarPassos(passosDe(comando, numero!, voz), numero!, runner).codigo;
  } catch (e) {
    console.error((e as Error).message);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(principal(process.argv.slice(2)));
