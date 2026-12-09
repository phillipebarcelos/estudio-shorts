import { BIBLIOTECA } from "../biblioteca/registro";
import type { Ancora, Episodio, Personagem } from "./tipos";

export function validarEpisodio(ep: Episodio): string[] {
  const erros: string[] = [];
  const falas = new Map(ep.linha.falas.map((f) => [f.id, f]));
  const personagens = BIBLIOTECA.personagens;
  if (!ep.planos.planos.length) erros.push("planos.json sem planos");

  const checaAncora = (a: Ancora | undefined, onde: string) => {
    if (!a) return;
    const f = falas.get(a.fala);
    if (!f) {
      erros.push(`${onde}: fala "${a.fala}" não existe na linha`);
      return;
    }
    if (a.palavra !== undefined && (a.palavra < 0 || a.palavra >= f.palavras.length)) {
      erros.push(`${onde}: palavra ${a.palavra} fora do intervalo (a fala "${a.fala}" tem ${f.palavras.length} palavras)`);
    }
  };

  ep.planos.planos.forEach((p, i) => {
    const onde = `plano ${i}`;
    checaAncora(p.em, `${onde} (em)`);
    if (!BIBLIOTECA.cenarios.includes(p.cenario)) erros.push(`${onde}: cenário "${p.cenario}" não existe na biblioteca`);

    for (const [nome, at] of Object.entries(p.elenco)) {
      const ficha = personagens[nome as Personagem];
      if (!ficha) {
        erros.push(`${onde}: personagem "${nome}" desconhecido`);
        continue;
      }
      if (!at) continue;
      if (!ficha.expressoes.includes(at.expr)) erros.push(`${onde}: expressão "${at.expr}" não existe para ${nome}`);
      if (!ficha.poses.includes(at.pose)) erros.push(`${onde}: pose "${at.pose}" não existe para ${nome}`);
      if (at.variante !== undefined && !ficha.variantes.includes(at.variante)) erros.push(`${onde}: variante "${at.variante}" não existe para ${nome}`);
    }

    const m = /^(rosto|corpo):(.+)$/.exec(p.cam.alvo);
    if (m && !(m[2] in p.elenco)) erros.push(`${onde}: câmera ${p.cam.alvo} mas ${m[2]} não está no elenco do plano`);

    (p.acoes ?? []).forEach((a, j) => {
      const ondeA = `${onde}, ação ${j} (${a.tipo})`;
      const ficha = personagens[a.quem];
      if (!ficha) erros.push(`${ondeA}: personagem "${a.quem}" desconhecido`);
      checaAncora(a.em, ondeA);
      if (a.tipo === "transformar" && !a.variante) erros.push(`${ondeA}: transformar exige variante`);
      if (a.variante !== undefined && ficha && !ficha.variantes.includes(a.variante)) erros.push(`${ondeA}: variante "${a.variante}" não existe para ${a.quem}`);
    });
  });

  (ep.planos.objetos ?? []).forEach((o) => {
    const onde = `objeto "${o.id}"`;
    if (!BIBLIOTECA.objetos.includes(o.tipo)) erros.push(`${onde}: tipo "${o.tipo}" desconhecido`);
    checaAncora(o.aparece, `${onde} (aparece)`);
    checaAncora(o.some, `${onde} (some)`);
  });

  return erros;
}
