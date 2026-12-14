import type { Linha, Objeto } from "./tipos";
import { FPS, duracaoEmQuadros, quadroDaAncora, type AcaoResolvida, type PlanoResolvido } from "./linhaDoTempo";

export type Som = "pop" | "whoosh" | "boing" | "impacto" | "splash" | "puf" | "passos" | "giro" | "sopro" | "toque" | "bolha" | "deslize" | "brilho";
/** duracao (quadros), quando presente, é o tempo máximo do som: a mixagem o comprime para caber. */
export interface Efeito { de: number; som: Som; volume: number; duracao?: number }

// Som de transição (troca de câmera ou de expressão no início do plano): bem baixo, um só por plano, em
// rodízio entre sons suaves para não cansar o ouvido. A regra está no spec (5.4, "Som das transições").
export const TRANSICAO = {
  volume: 0.035, // quase um sussurro (era 0,5; depois 0,2; depois 0,06)
  fracaoDaCena: 0.25, // o som dura no máximo 25% da cena que começa
  minimoSeg: 0.06, // abaixo disso vira clique
  maximoSeg: 0.28, // duração natural dos sons de transição
};
/** Sons do rodízio de transição; o cenário novo sempre usa "sopro" (acompanha o deslize da imagem). */
export const RODIZIO_TRANSICAO: Som[] = ["toque", "bolha", "sopro", "deslize", "brilho"];

/** Até quantos quadros depois do fim de uma ação a seguinte (mesma pessoa e tipo) conta como continuação. */
export const EMENDA = 6;

/** Volume de cada efeito derivado (0–1, antes da normalização do mix). */
export const VOLUME = {
  fala: 0.22, // pop quando um personagem começa a falar
  carimbo: 0.45, // impacto do "DIA X"
  tremor: 0.35,
  loop: 0.2, // pop no fim, quando a premissa volta
};

/** Duração (quadros) do som de transição para uma cena de `quadrosDaCena` quadros. */
export function duracaoDaTransicao(quadrosDaCena: number, fps = FPS): number {
  const seg = Math.min(TRANSICAO.maximoSeg, Math.max(TRANSICAO.minimoSeg, (quadrosDaCena / fps) * TRANSICAO.fracaoDaCena));
  return Math.round(seg * fps);
}

const SOM_DA_ACAO: Partial<Record<AcaoResolvida["tipo"], [Som, number]>> = {
  pular: ["boing", 0.25], cair: ["splash", 0.4], transformar: ["puf", 0.45],
  andar: ["passos", 0.25], entrar: ["passos", 0.25], sair: ["passos", 0.25], girar: ["giro", 0.22],
};

export function derivarEfeitos(
  planos: PlanoResolvido[], acoes: AcaoResolvida[], linha: Linha, fps = FPS, fim = duracaoEmQuadros(linha, fps),
): Efeito[] {
  const out: Efeito[] = [];
  let rodizio = 0;
  planos.forEach((p, i) => {
    const ant = planos[i - 1];
    if (ant) {
      const mudouCam = p.cam.alvo !== ant.cam.alvo || Math.abs(p.cam.z - ant.cam.z) > 0.5;
      const mudouExpr = Object.keys(p.elenco).some((q) => {
        const a = ant.elenco[q as keyof typeof ant.elenco];
        return a && a.expr !== p.elenco[q as keyof typeof p.elenco]!.expr;
      });
      const mudouCenario = p.cenario !== ant.cenario;
      if (mudouCam || mudouExpr || mudouCenario) {
        const som = mudouCenario ? "sopro" : RODIZIO_TRANSICAO[rodizio++ % RODIZIO_TRANSICAO.length];
        out.push({ de: p.de, som, volume: TRANSICAO.volume, duracao: duracaoDaTransicao(p.fim - p.de, fps) });
      }
    }
    if (p.carimbo && p.carimbo !== ant?.carimbo) out.push({ de: p.de + 2, som: "impacto", volume: VOLUME.carimbo });
    if (p.tremor) out.push({ de: p.de, som: "impacto", volume: VOLUME.tremor });
    if (p.efeitoExtra) out.push({ de: p.de, som: p.efeitoExtra.som as Som, volume: p.efeitoExtra.volume ?? 0.5 });
  });
  for (const f of linha.falas) {
    if (f.quem !== "narrador") out.push({ de: Math.round(f.inicio * fps), som: "pop", volume: VOLUME.fala });
  }
  out.push({ de: fim - 30, som: "pop", volume: VOLUME.loop });
  // Ação que só continua a anterior (mesma pessoa, mesmo tipo, começando até EMENDA quadros depois do fim dela)
  // não repete o som: um giro contínuo feito de várias ações soa uma vez só.
  const fimDe = new Map<string, number>();
  for (const a of [...acoes].sort((x, y) => x.de - y.de)) {
    const chave = `${a.quem}:${a.tipo}`;
    const fimAnterior = fimDe.get(chave);
    fimDe.set(chave, Math.max(fimAnterior ?? -Infinity, a.de + a.quadros));
    if (fimAnterior !== undefined && a.de <= fimAnterior + EMENDA) continue;
    const s = SOM_DA_ACAO[a.tipo];
    if (s) out.push({ de: a.de, som: s[0], volume: s[1] });
  }
  return out.sort((a, b) => a.de - b.de);
}

export function mudancasNaTela(
  planos: PlanoResolvido[], acoes: AcaoResolvida[], objetos: Objeto[], linha: Linha, fim: number, fps = FPS,
): number[] {
  const c: number[] = [];
  planos.slice(1).forEach((p) => c.push(p.de));
  acoes.forEach((a) => c.push(a.de));
  for (const o of objetos) {
    c.push(quadroDaAncora(o.aparece, linha, fps));
    if (o.some) c.push(quadroDaAncora(o.some, linha, fps));
  }
  linha.falas.forEach((f) => c.push(Math.round(f.inicio * fps)));
  c.push(fim - 30);
  c.sort((a, b) => a - b);
  const out: number[] = [];
  for (const q of c) if (out.length === 0 || q - out[out.length - 1] > 3) out.push(q);
  return out;
}
