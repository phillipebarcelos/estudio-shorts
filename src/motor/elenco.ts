import type { Objeto, Personagem, PlanosArquivo, Linha } from "./tipos";
import { quadroDaAncora, type AcaoResolvida, type PlanoResolvido } from "./linhaDoTempo";

export const CHAO_Y = 1450; // y dos pés no mundo (mesmo referencial do spike)
const FORA = 900;
const PICO_PULO = 320;
const QUEDA = 150;
const AMPLITUDE_TREMOR = 12;
const CICLOS_TREMOR = 4;
const QUADROS_SURGIMENTO = 12;
const ESCALA: Record<string, number> = { gigante: 1.8, miniatura: 0.45 };

export interface EstadoPersonagem {
  x: number; y: number; rotacao: number; escala: number; variante: string; visivel: boolean;
  expr: string; pose: string; puf: number;
}

const suave = (t: number) => t * t * (3 - 2 * t);
const escalaDe = (v: string) => ESCALA[v] ?? 1;

interface Pos { x: number; y: number; visivel: boolean }

// Posição após aplicar as ações [0..n) no quadro f; a que começou por último vence.
function posicao(lista: AcaoResolvida[], n: number, f: number, x0: number): Pos {
  if (n === 0) return { x: x0, y: CHAO_Y, visivel: true };
  const a = lista[n - 1];
  const antes = posicao(lista, n - 1, f, x0);
  if (f < a.de) return antes;
  const o = posicao(lista, n - 1, a.de, x0); // origem: estado no início da ação
  const q = Math.max(1, a.quadros);
  const fim = f >= a.de + q;
  const t = fim ? 1 : (f - a.de) / q;
  switch (a.tipo) {
    case "entrar": {
      const lado = a.lado ?? "esquerda";
      const fora = o.x + (lado === "esquerda" ? -FORA : FORA);
      return { x: fora + (o.x - fora) * suave(t), y: o.y, visivel: true };
    }
    case "sair": {
      const lado = a.lado ?? "direita";
      const fora = o.x + (lado === "esquerda" ? -FORA : FORA);
      return { x: o.x + (fora - o.x) * suave(t), y: o.y, visivel: !fim };
    }
    case "andar":
      return { x: o.x + ((a.ate ?? o.x) - o.x) * suave(t), y: o.y, visivel: o.visivel };
    case "pular":
      return { x: o.x + ((a.ate ?? o.x) - o.x) * t, y: o.y - (fim ? 0 : Math.sin(Math.PI * t) * PICO_PULO), visivel: o.visivel };
    case "cair":
      return { x: o.x, y: o.y + QUEDA * t * t, visivel: o.visivel };
    case "tremer": {
      const dx = fim ? 0 : AMPLITUDE_TREMOR * Math.sin(2 * Math.PI * CICLOS_TREMOR * t);
      return { x: antes.x + dx, y: antes.y, visivel: antes.visivel };
    }
    default:
      return antes;
  }
}

export function estadoDoElenco(
  plano: PlanoResolvido, acoes: AcaoResolvida[], quadro: number,
): Partial<Record<Personagem, EstadoPersonagem>> {
  const out: Partial<Record<Personagem, EstadoPersonagem>> = {};
  for (const quem of Object.keys(plano.elenco) as Personagem[]) {
    const atu = plano.elenco[quem]!;
    const minhas = acoes
      .filter((a) => a.quem === quem && a.de >= plano.de && a.de < plano.fim)
      .map((a, i) => ({ a, i }))
      .sort((p, q) => p.a.de - q.a.de || p.i - q.i)
      .map((p) => p.a);
    const pos = posicao(minhas, minhas.length, quadro, atu.posicao);
    let visivel = pos.visivel;
    const primeiraEntrada = minhas.find((a) => a.tipo === "entrar");
    if (primeiraEntrada && quadro < primeiraEntrada.de) visivel = false;

    let rotacao = 0;
    let variante = atu.variante ?? "normal";
    let puf = 0;
    for (const a of minhas) {
      if (quadro < a.de) continue;
      const q = Math.max(1, a.quadros);
      const ativa = quadro < a.de + q;
      const t = (quadro - a.de) / q;
      if (a.tipo === "girar" && ativa) rotacao = 360 * suave(t);
      if (a.tipo === "transformar") {
        variante = a.variante ?? "normal";
        puf = ativa ? Math.sin(Math.PI * t) : 0;
      }
    }
    out[quem] = { x: pos.x, y: pos.y, rotacao, escala: escalaDe(variante), variante, visivel, expr: atu.expr, pose: atu.pose, puf };
  }
  return out;
}

export function objetosVisiveis(p: PlanosArquivo, linha: Linha, quadro: number): (Objeto & { surgimento: number })[] {
  const res: (Objeto & { surgimento: number })[] = [];
  for (const o of p.objetos ?? []) {
    const ini = quadroDaAncora(o.aparece, linha);
    const fim = o.some ? quadroDaAncora(o.some, linha) : Infinity;
    if (quadro < ini || quadro >= fim) continue;
    res.push({ ...o, surgimento: Math.min(1, (quadro - ini) / QUADROS_SURGIMENTO) });
  }
  return res;
}
