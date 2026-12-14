import type { Acao, Ancora, FalaLinha, Linha, Plano, PlanosArquivo, TipoAcao } from "./tipos";

export const FPS = 60;

const DURACAO_PADRAO: Record<TipoAcao, number> = {
  entrar: 0.5, sair: 0.5, andar: 0.8, pular: 0.67, cair: 0.15, tremer: 0.4, girar: 0.5, transformar: 0.25,
};

export interface PlanoResolvido extends Plano { indice: number; de: number; fim: number }
export interface AcaoResolvida extends Acao { de: number; quadros: number }

function achaFala(linha: Linha, id: string): FalaLinha {
  const f = linha.falas.find((x) => x.id === id);
  if (!f) throw new Error(`Fala não encontrada: ${id}`);
  return f;
}

export function quadroDaAncora(a: Ancora, linha: Linha, fps = FPS): number {
  const f = achaFala(linha, a.fala);
  let desloc = 0;
  if (a.palavra !== undefined) {
    const p = f.palavras[a.palavra];
    if (!p) throw new Error(`Palavra ${a.palavra} não existe na fala ${a.fala}`);
    desloc = p.inicio;
  }
  desloc += a.depois ?? 0;
  return Math.round((f.inicio + desloc) * fps);
}

export function duracaoEmQuadros(linha: Linha, fps = FPS): number {
  return Math.ceil(linha.total * fps);
}

export function resolverPlanos(p: PlanosArquivo, linha: Linha, fps = FPS): PlanoResolvido[] {
  const fimTotal = duracaoEmQuadros(linha, fps);
  const resolvidos: PlanoResolvido[] = [];
  let brutoAnt = 0;
  p.planos.forEach((plano, i) => {
    let de = 0;
    if (i > 0) {
      const bruto = quadroDaAncora(plano.em, linha, fps);
      if (bruto < brutoAnt) {
        throw new Error(`Plano ${i} começa antes do plano ${i - 1}: âncoras fora de ordem (quadro ${bruto} < ${brutoAnt})`);
      }
      brutoAnt = bruto;
      de = Math.max(bruto, resolvidos[i - 1].de + 1);
    }
    resolvidos.push({ ...plano, indice: i, de, fim: fimTotal });
  });
  for (let i = 0; i + 1 < resolvidos.length; i++) resolvidos[i].fim = resolvidos[i + 1].de;
  return resolvidos;
}

export function resolverAcoes(planos: PlanoResolvido[], linha: Linha, fps = FPS): AcaoResolvida[] {
  return planos.flatMap((pl) =>
    (pl.acoes ?? []).map((a) => ({
      ...a,
      de: a.em ? quadroDaAncora(a.em, linha, fps) : pl.de,
      quadros: Math.round((a.duracao ?? DURACAO_PADRAO[a.tipo]) * fps),
    })),
  );
}

export function planoNo(planos: PlanoResolvido[], quadro: number): PlanoResolvido {
  let escolhido = planos[0];
  for (const p of planos) if (p.de <= quadro) escolhido = p;
  return escolhido;
}

export function falaNo(linha: Linha, quadro: number, fps = FPS): FalaLinha | undefined {
  const t = quadro / fps;
  return linha.falas.find((f) => t >= f.inicio && t < f.inicio + f.duracao + 0.1);
}
