import { BIBLIOTECA, type FichaPersonagem } from "../biblioteca/registro";
import { quadroDaAncora, resolverPlanos, type PlanoResolvido } from "./linhaDoTempo";
import type { Ancora, Episodio } from "./tipos";

const temProprio = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

// Só nomes do próprio registro (nada herdado de Object, como "constructor" ou "toString").
function fichaDe(nome: string): FichaPersonagem | undefined {
  return temProprio(BIBLIOTECA.personagens, nome) ? BIBLIOTECA.personagens[nome as keyof typeof BIBLIOTECA.personagens] : undefined;
}

const ALVO = /^(?:(rosto|corpo):(.+)|grupo|fixo)$/;

export function validarEpisodio(ep: Episodio): string[] {
  const erros: string[] = [];
  const falas = new Map(ep.linha.falas.map((f) => [f.id, f]));
  if (!ep.planos.planos.length) erros.push("planos.json sem planos");

  // true se a âncora aponta para uma fala e palavra que existem
  const checaAncora = (a: Ancora | undefined, onde: string): boolean => {
    if (!a) return true;
    const f = falas.get(a.fala);
    if (!f) {
      erros.push(`${onde}: fala "${a.fala}" não existe na linha`);
      return false;
    }
    if (a.depois !== undefined) {
      const base = a.palavra !== undefined ? f.palavras[a.palavra]?.inicio ?? 0 : 0;
      if (!(a.depois > 0) || base + a.depois >= f.duracao) erros.push(`${onde}: depois ${a.depois} s precisa ser > 0 e cair dentro da fala "${a.fala}" (${f.duracao} s)`);
    }
    if (a.palavra !== undefined && (a.palavra < 0 || a.palavra >= f.palavras.length)) {
      erros.push(`${onde}: palavra ${a.palavra} fora do intervalo (a fala "${a.fala}" tem ${f.palavras.length} palavras)`);
      return false;
    }
    return true;
  };

  let ancorasDosPlanosOk = true;
  const acoesParaConferir: { plano: number; em: Ancora; onde: string }[] = [];

  ep.planos.planos.forEach((p, i) => {
    const onde = `plano ${i}`;
    if (!checaAncora(p.em, `${onde} (em)`)) ancorasDosPlanosOk = false;
    if (!BIBLIOTECA.cenarios.includes(p.cenario)) erros.push(`${onde}: cenário "${p.cenario}" não existe na biblioteca`);

    for (const [nome, at] of Object.entries(p.elenco)) {
      const ficha = fichaDe(nome);
      if (!ficha) {
        erros.push(`${onde}: personagem "${nome}" desconhecido`);
        continue;
      }
      if (!at) continue;
      if (!ficha.expressoes.includes(at.expr)) erros.push(`${onde}: expressão "${at.expr}" não existe para ${nome}`);
      if (!ficha.poses.includes(at.pose)) erros.push(`${onde}: pose "${at.pose}" não existe para ${nome}`);
      if (at.variante !== undefined && !ficha.variantes.includes(at.variante)) erros.push(`${onde}: variante "${at.variante}" não existe para ${nome}`);
    }

    const m = ALVO.exec(p.cam.alvo);
    if (!m) erros.push(`${onde}: câmera "${p.cam.alvo}" desconhecida (use rosto:<personagem>, corpo:<personagem>, grupo ou fixo)`);
    else if (m[2] && !temProprio(p.elenco, m[2])) erros.push(`${onde}: câmera ${p.cam.alvo} mas ${m[2]} não está no elenco do plano`);

    (p.acoes ?? []).forEach((a, j) => {
      const ondeA = `${onde}, ação ${j} (${a.tipo})`;
      const ficha = fichaDe(a.quem);
      if (!ficha) erros.push(`${ondeA}: personagem "${a.quem}" desconhecido`);
      else if (!temProprio(p.elenco, a.quem)) erros.push(`${ondeA}: ${a.quem} não está no elenco do plano`);
      if (checaAncora(a.em, ondeA) && a.em) acoesParaConferir.push({ plano: i, em: a.em, onde: ondeA });
      if (a.tipo === "transformar" && !a.variante) erros.push(`${ondeA}: transformar exige variante`);
      if (a.variante !== undefined && ficha && !ficha.variantes.includes(a.variante)) erros.push(`${ondeA}: variante "${a.variante}" não existe para ${a.quem}`);
    });
  });

  // Com as âncoras dos planos válidas: planos em ordem e cada ação dentro do próprio plano [de, fim).
  if (ancorasDosPlanosOk && ep.planos.planos.length) {
    let resolvidos: PlanoResolvido[] | undefined;
    try {
      resolvidos = resolverPlanos(ep.planos, ep.linha);
    } catch (e) {
      erros.push((e as Error).message);
    }
    if (resolvidos) {
      for (const { plano, em, onde } of acoesParaConferir) {
        const { de, fim } = resolvidos[plano];
        const q = quadroDaAncora(em, ep.linha);
        if (q < de || q >= fim) erros.push(`${onde}: âncora ${em.fala}${em.palavra !== undefined ? `/${em.palavra}` : ""} cai no quadro ${q}, fora do plano (quadros ${de}–${fim - 1})`);
      }
    }
  }

  (ep.planos.objetos ?? []).forEach((o) => {
    const onde = `objeto "${o.id}"`;
    if (!BIBLIOTECA.objetos.includes(o.tipo)) erros.push(`${onde}: tipo "${o.tipo}" desconhecido`);
    checaAncora(o.aparece, `${onde} (aparece)`);
    checaAncora(o.some, `${onde} (some)`);
  });

  return erros;
}
