import type { Linha, Objeto } from "./tipos";
import { FPS, duracaoEmQuadros, quadroDaAncora, type AcaoResolvida, type PlanoResolvido } from "./linhaDoTempo";

export type Som = "pop" | "whoosh" | "boing" | "impacto" | "splash" | "puf" | "passos" | "giro";
/** duracao (quadros), quando presente, é o tempo máximo do som: a mixagem o comprime para caber. */
export interface Efeito { de: number; som: Som; volume: number; duracao?: number }

// Som de transição (corte/zoom de câmera): discreto e proporcional à duração da cena que entra.
export const TRANSICAO = {
  volume: 0.06, // sussurro (era 0,5; depois 0,2)
  fracaoDaCena: 0.25, // o som dura no máximo 25% da cena que começa
  minimoSeg: 0.06, // abaixo disso vira clique
  maximoSeg: 0.28, // duração natural do whoosh
};

/** Duração (quadros) do som de transição para uma cena de `quadrosDaCena` quadros. */
export function duracaoDaTransicao(quadrosDaCena: number, fps = FPS): number {
  const seg = Math.min(TRANSICAO.maximoSeg, Math.max(TRANSICAO.minimoSeg, (quadrosDaCena / fps) * TRANSICAO.fracaoDaCena));
  return Math.round(seg * fps);
}

const SOM_DA_ACAO: Partial<Record<AcaoResolvida["tipo"], [Som, number]>> = {
  pular: ["boing", 0.35], cair: ["splash", 0.6], transformar: ["puf", 0.6],
  andar: ["passos", 0.4], entrar: ["passos", 0.4], sair: ["passos", 0.4], girar: ["giro", 0.4],
};

export function derivarEfeitos(
  planos: PlanoResolvido[], acoes: AcaoResolvida[], linha: Linha, fps = FPS, fim = duracaoEmQuadros(linha, fps),
): Efeito[] {
  const out: Efeito[] = [];
  planos.forEach((p, i) => {
    const ant = planos[i - 1];
    if (ant) {
      if (p.cam.alvo !== ant.cam.alvo || Math.abs(p.cam.z - ant.cam.z) > 0.5) out.push({ de: p.de, som: "whoosh", volume: TRANSICAO.volume, duracao: duracaoDaTransicao(p.fim - p.de, fps) });
      const mudouExpr = Object.keys(p.elenco).some((q) => {
        const a = ant.elenco[q as keyof typeof ant.elenco];
        return a && a.expr !== p.elenco[q as keyof typeof p.elenco]!.expr;
      });
      if (mudouExpr) out.push({ de: p.de, som: "boing", volume: 0.35 });
    }
    if (p.carimbo && p.carimbo !== ant?.carimbo) out.push({ de: p.de + 2, som: "impacto", volume: 0.7 });
    if (p.tremor) out.push({ de: p.de, som: "impacto", volume: 0.55 });
    if (p.efeitoExtra) out.push({ de: p.de, som: p.efeitoExtra.som as Som, volume: p.efeitoExtra.volume ?? 0.5 });
  });
  for (const f of linha.falas) {
    if (f.quem !== "narrador") out.push({ de: Math.round(f.inicio * fps), som: "pop", volume: 0.45 });
  }
  out.push({ de: fim - 30, som: "pop", volume: 0.45 });
  for (const a of acoes) {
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
