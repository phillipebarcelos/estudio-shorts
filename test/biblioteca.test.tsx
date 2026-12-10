import { describe, expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BIBLIOTECA } from "../src/biblioteca/registro";
import type { Personagem as IdPersonagem } from "../src/motor/tipos";
import { CHAO_Y, type EstadoPersonagem } from "../src/motor/elenco";
import { FICHAS, Personagem, medidas } from "../src/personagens/Personagem";
import { MAE } from "../src/personagens/mae";
import { FILHO } from "../src/personagens/filho";
import { PAI } from "../src/personagens/pai";
import { VO } from "../src/personagens/vo";
import { LEO } from "../src/personagens/leo";
import { Cenario } from "../src/cenarios/Cenario";
import { ObjetoCena } from "../src/cenarios/Objeto";
import { Catalogo } from "../src/Catalogo";

const QUEM = Object.keys(BIBLIOTECA.personagens) as IdPersonagem[];

const estado = (e: Partial<EstadoPersonagem>): EstadoPersonagem => ({
  x: 540, y: CHAO_Y, rotacao: 0, escala: 1, variante: "normal", visivel: true, expr: "feliz", pose: "solto", puf: 0, ...e,
});

const svg = (filho: React.ReactNode) => renderToStaticMarkup(<svg>{filho}</svg>);

describe("personagens", () => {
  test("as fichas exportadas são as dos arquivos de cada personagem", () => {
    expect(FICHAS).toEqual({ mae: MAE, filho: FILHO, pai: PAI, vo: VO, leo: LEO });
    expect(Object.keys(FICHAS).sort()).toEqual([...QUEM].sort());
  });

  test("traços de cada um (identidade Os Kubo)", () => {
    expect(MAE.cabelo).toBe("coque");
    expect(MAE.extras).toEqual(expect.arrayContaining(["avental", "brinco"]));
    expect(FILHO.cabelo).toBe("bone");
    expect(FILHO.roupa).toBe("moletom");
    expect(PAI.rosto).toMatchObject({ oculos: "retangular", bigode: true });
    expect(PAI.pes).toBe("sandalia-meia");
    expect(VO.cabelo).toBe("branco");
    expect(VO.rosto.oculos).toBe("redondo");
    expect(LEO.rosto.chupeta).toBe(true);
  });

  for (const quem of QUEM) {
    const reg = BIBLIOTECA.personagens[quem];

    test(`${quem}: alturaCabeca/alturaCorpo medidas no desenho = constantes da ficha = registro`, () => {
      const f = FICHAS[quem];
      const m = medidas(f);
      // topo do cabelo até o queixo; pés em y=0 local
      expect(m.queixo - m.topoCabelo).toBe(f.alturaCabeca);
      expect(0 - m.topoCabelo).toBe(f.alturaCorpo);
      expect(reg.alturaCabeca).toBe(f.alturaCabeca);
      expect(reg.alturaCorpo).toBe(f.alturaCorpo);
    });

    test(`${quem}: toda expressão × pose × variante renderiza um <g`, () => {
      for (const expr of reg.expressoes)
        for (const pose of reg.poses)
          for (const variante of reg.variantes) {
            const html = svg(<Personagem quem={quem} estado={estado({ expr, pose, variante })} quadro={0} />);
            expect(html, `${quem}/${expr}/${pose}/${variante}`).toContain("<g");
          }
    });
  }

  test("aplica posição, escala e rotação do estado no referencial do mundo", () => {
    const html = svg(<Personagem quem="mae" estado={estado({ x: 300, y: 1400, escala: 1.8, rotacao: 90 })} quadro={0} />);
    expect(html).toContain("translate(300,1400)");
    expect(html).toContain("scale(1.8)");
    expect(html).toContain("rotate(90");
  });

  test("invisível não desenha nada", () => {
    expect(svg(<Personagem quem="pai" estado={estado({ visivel: false })} quadro={0} />)).toBe("<svg></svg>");
  });

  test("variantes de cor mudam o desenho; gigante/miniatura só mudam a escala", () => {
    const base = svg(<Personagem quem="filho" estado={estado({})} quadro={0} />);
    expect(svg(<Personagem quem="filho" estado={estado({ variante: "congelado" })} quadro={0} />)).not.toBe(base);
    expect(svg(<Personagem quem="filho" estado={estado({ variante: "pintado" })} quadro={0} />)).not.toBe(base);
    const gig = svg(<Personagem quem="filho" estado={estado({ variante: "gigante", escala: 1 })} quadro={0} />);
    expect(gig).toBe(base);
  });

  test("puf desenha a nuvem da transformação", () => {
    const sem = svg(<Personagem quem="vo" estado={estado({ puf: 0 })} quadro={0} />);
    const com = svg(<Personagem quem="vo" estado={estado({ puf: 0.8 })} quadro={0} />);
    expect(com.length).toBeGreaterThan(sem.length);
  });

  test("expressão, pose ou variante desconhecida falha com mensagem clara", () => {
    expect(() => svg(<Personagem quem="mae" estado={estado({ expr: "xyz" })} quadro={0} />)).toThrow(/xyz/);
    expect(() => svg(<Personagem quem="mae" estado={estado({ pose: "xyz" })} quadro={0} />)).toThrow(/xyz/);
    expect(() => svg(<Personagem quem="mae" estado={estado({ variante: "xyz" })} quadro={0} />)).toThrow(/xyz/);
  });
});

describe("cenários e objetos", () => {
  for (const nome of BIBLIOTECA.cenarios) {
    test(`cenário ${nome} renderiza de dia e de noite`, () => {
      expect(svg(<Cenario nome={nome} quadro={0} />)).toContain("<g");
      expect(svg(<Cenario nome={nome} quadro={30} noite />)).toContain("<g");
    });
  }

  for (const tipo of BIBLIOTECA.objetos) {
    test(`objeto ${tipo} renderiza surgindo e pronto`, () => {
      expect(svg(<ObjetoCena tipo={tipo} x={500} y={1450} surgimento={0.3} />)).toContain("<g");
      expect(svg(<ObjetoCena tipo={tipo} x={500} y={1450} surgimento={1} />)).toContain("<g");
    });
  }

  test("cenário ou objeto desconhecido falha com mensagem clara", () => {
    expect(() => svg(<Cenario nome="lua" quadro={0} />)).toThrow(/lua/);
    expect(() => svg(<ObjetoCena tipo="foguete" x={0} y={0} surgimento={1} />)).toThrow(/foguete/);
  });
});

test("catálogo renderiza", () => {
  expect(renderToStaticMarkup(<Catalogo />)).toContain("<svg");
});
