import { AbsoluteFill } from "remotion";
import { FONTE, useFonte } from "./texto/fonte";
import { BIBLIOTECA } from "./biblioteca/registro";
import type { Personagem as IdPersonagem } from "./motor/tipos";
import type { EstadoPersonagem } from "./motor/elenco";
import { FICHAS, Personagem, medidas } from "./personagens/Personagem";
import { Cenario } from "./cenarios/Cenario";
import { ObjetoCena } from "./cenarios/Objeto";

// Folha de conferência da biblioteca (1080×1920, quadro 0): cenários, objetos, expressões, poses e variantes.
const QUEM = Object.keys(BIBLIOTECA.personagens) as IdPersonagem[];

const CORPO = "-200 -650 400 670"; // cabe o mais alto (pai, 610) com folga

const est = (e: Partial<EstadoPersonagem>): EstadoPersonagem => ({
  x: 0, y: 0, rotacao: 0, escala: 1, variante: "normal", visivel: true, expr: "feliz", pose: "solto", puf: 0, ...e,
});

const Celula: React.FC<{ x: number; y: number; w: number; h: number; vb: string; fundo?: string; children: React.ReactNode }> = (
  { x, y, w, h, vb, fundo = "#ffffff", children },
) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={fundo} stroke="#1d1d2b" strokeWidth={2} />
    <svg x={x} y={y} width={w} height={h} viewBox={vb}>{children}</svg>
  </g>
);

const Rotulo: React.FC<{ x: number; y: number; t: string; size?: number }> = ({ x, y, t, size = 18 }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fontFamily={FONTE} fontWeight={700} fill="#1d1d2b">{t}</text>
);

const cabeca = (quem: IdPersonagem) => {
  const m = medidas(FICHAS[quem]);
  const w = m.larguraCabeca + 90;
  return `${-w / 2} ${m.topoCabelo - 14} ${w} ${m.queixo - m.topoCabelo + 34}`;
};

export const Catalogo: React.FC = () => {
  useFonte();
  const exprs = BIBLIOTECA.personagens.mae.expressoes;
  const poses = BIBLIOTECA.personagens.mae.poses;
  return (
    <AbsoluteFill style={{ backgroundColor: "#f3efe6" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Rotulo x={540} y={46} t="OS KUBO · BAIRRO BLOCO — CATÁLOGO" size={38} />

        {/* cenários (dia) com miniatura da noite */}
        {BIBLIOTECA.cenarios.map((nome, i) => {
          const x = 15 + i * 355;
          return (
            <g key={nome}>
              <Celula x={x} y={66} w={340} h={250} vb="-100 700 1280 940">
                <Cenario nome={nome} quadro={0} />
              </Celula>
              <Celula x={x + 220} y={70} w={116} h={86} vb="-100 700 1280 940">
                <Cenario nome={nome} quadro={0} noite />
              </Celula>
              <Rotulo x={x + 170} y={338} t={nome} />
            </g>
          );
        })}

        {/* objetos */}
        {BIBLIOTECA.objetos.map((tipo, i) => {
          const x = 15 + i * 212;
          return (
            <g key={tipo}>
              <Celula x={x} y={352} w={200} h={140} vb="-170 -380 340 400">
                <ObjetoCena tipo={tipo} x={0} y={0} surgimento={1} />
              </Celula>
              <Rotulo x={x + 100} y={512} t={tipo} />
            </g>
          );
        })}

        {/* expressões: uma linha por personagem */}
        {exprs.map((e, j) => <Rotulo key={e} x={0 + j * 135 + 67} y={540} t={e} size={15} />)}
        {QUEM.map((quem, i) =>
          exprs.map((expr, j) => (
            <Celula key={`${quem}-${expr}`} x={j * 135} y={550 + i * 112} w={135} h={112} vb={cabeca(quem)} fundo="#dff1ff">
              <Personagem quem={quem} estado={est({ expr })} quadro={0} />
            </Celula>
          )),
        )}

        {/* poses: grupos de 5 (mãe, filho, pai, vó, leo) */}
        {poses.map((pose, p) => {
          const linha = Math.floor(p / 3);
          const gx = (p % 3) * 360;
          const y = 1128 + linha * 214;
          return (
            <g key={pose}>
              <Rotulo x={gx + 180} y={y} t={pose} size={16} />
              {QUEM.map((quem, k) => (
                <Celula key={quem} x={gx + k * 72} y={y + 8} w={72} h={186} vb={CORPO}>
                  <Personagem quem={quem} estado={est({ pose, expr: "determinada" })} quadro={0} />
                </Celula>
              ))}
            </g>
          );
        })}

        {/* variantes */}
        {(["congelado", "pintado"] as const).map((variante, v) =>
          QUEM.map((quem, k) => {
            const x = (v * 5 + k) * 86;
            return (
              <g key={`${variante}-${quem}`}>
                <Celula x={x} y={1570} w={86} h={250} vb={CORPO} fundo="#eaf6ea">
                  <Personagem quem={quem} estado={est({ variante, expr: variante === "congelado" ? "assustada" : "confusa" })} quadro={0} />
                </Celula>
                <Rotulo x={x + 43} y={1844} t={variante} size={13} />
              </g>
            );
          }),
        )}
        <Celula x={860} y={1570} w={110} h={250} vb="-220 -650 440 670" fundo="#eaf6ea">
          <Personagem quem="vo" estado={est({ x: -100 })} quadro={0} />
          <Personagem quem="vo" estado={est({ x: 110, variante: "miniatura", escala: 0.45, expr: "curiosa" })} quadro={0} />
        </Celula>
        <Rotulo x={915} y={1844} t="miniatura" size={13} />
        <Celula x={970} y={1570} w={110} h={250} vb="-320 -1130 640 1150" fundo="#eaf6ea">
          <Personagem quem="pai" estado={est({ x: -60, variante: "gigante", escala: 1.8, expr: "brava" })} quadro={0} />
          <Personagem quem="filho" estado={est({ x: 220, expr: "assustada" })} quadro={0} />
        </Celula>
        <Rotulo x={1025} y={1844} t="gigante" size={13} />
        <Rotulo x={540} y={1890} t="mãe · filho · pai · vó · leo (em cada grupo, nesta ordem)" size={18} />
      </svg>
    </AbsoluteFill>
  );
};
