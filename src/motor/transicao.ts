import type { PlanoResolvido } from "./linhaDoTempo";

// Transição visual entre planos (no lugar do corte seco). O plano anterior continua por cima e some:
// - dissolver: mesmo cenário; o anterior esmaece em QUADROS.dissolver;
// - deslizar: cenário novo; o anterior sai para a esquerda esmaecendo e o novo entra da direita.
// Nunca passa de metade do plano que entra (plano curto, transição curta).
export const QUADROS_TRANSICAO = { dissolver: 10, deslizar: 16 } as const;
export const DESLOCAMENTO_DESLIZE = 260; // px na tela

export type TipoTransicao = keyof typeof QUADROS_TRANSICAO;
export interface Transicao { anterior: PlanoResolvido; tipo: TipoTransicao; p: number }

const suave = (t: number) => 1 - (1 - t) ** 3; // começa rápido, assenta devagar

/** Transição em curso no `quadro`, com `p` de 0 (só o anterior) a 1 (só o novo); undefined fora dela. */
export function transicaoNo(planos: PlanoResolvido[], plano: PlanoResolvido, quadro: number): Transicao | undefined {
  if (plano.indice === 0) return undefined;
  const anterior = planos[plano.indice - 1];
  const tipo: TipoTransicao = anterior.cenario === plano.cenario ? "dissolver" : "deslizar";
  const n = Math.min(QUADROS_TRANSICAO[tipo], Math.floor((plano.fim - plano.de) / 2));
  const t = quadro - plano.de;
  if (n < 2 || t < 0 || t >= n) return undefined;
  return { anterior, tipo, p: suave(t / n) };
}
