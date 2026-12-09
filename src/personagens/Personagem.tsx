import type { Personagem as IdPersonagem } from "../motor/tipos";
import type { EstadoPersonagem } from "../motor/elenco";
import { Bloco } from "./Bloco";
import { Rosto } from "./Rosto";
import { MAE } from "./mae";
import { FILHO } from "./filho";
import { PAI } from "./pai";
import { VO } from "./vo";

export type Acessorio = "coque" | "bone" | "bigode" | "regata" | "chinelo" | "oculos" | "cabelo-branco";

export interface Cores {
  pele: string; camisa: string; manga: string; calca: string; cabelo: string;
  canela?: string; // metade de baixo da perna (bermuda/saia curta); sem ela a calça vai até o pé
  sapato?: string;
  sobrancelha?: string; // padrão: cor do cabelo
  acessorio?: string; // boné
}

// Ficha visual: o que muda de um personagem para outro. Pés em y=0 local, medidas em unidades do mundo (escala 1).
export interface FichaVisual {
  nome: string;
  cores: Cores;
  acessorios: Acessorio[];
  corpo: { perna: number; pernaLargura: number; tronco: [number, number]; cabeca: [number, number]; braco: number };
  alturaCabeca: number; // topo do cabelo → queixo
  alturaCorpo: number; // pés → topo do cabelo
}

export const FICHAS: Record<IdPersonagem, FichaVisual> = { mae: MAE, filho: FILHO, pai: PAI, vo: VO };

type Penteado = "coque" | "bone" | "cabelo-branco" | "topete";
const ACIMA_DA_CABECA: Record<Penteado, number> = { coque: 68, bone: 44, "cabelo-branco": 40, topete: 30 };
const penteado = (f: FichaVisual): Penteado =>
  f.acessorios.includes("coque") ? "coque" : f.acessorios.includes("bone") ? "bone"
    : f.acessorios.includes("cabelo-branco") ? "cabelo-branco" : "topete";

// Geometria vertical do desenho (y local, pés em 0). É a mesma usada para desenhar, então é a medida real.
export function medidas(f: FichaVisual) {
  const pernaTopo = -f.corpo.perna;
  const troncoBase = pernaTopo + 7; // o tronco cobre o topo das pernas
  const troncoTopo = troncoBase - f.corpo.tronco[1];
  const queixo = troncoTopo - 1;
  const cabecaTopo = queixo - f.corpo.cabeca[1];
  const topoCabelo = cabecaTopo - ACIMA_DA_CABECA[penteado(f)];
  return { pernaTopo, troncoBase, troncoTopo, queixo, cabecaTopo, topoCabelo };
}

// Braços: [ombro, cotovelo] do braço esquerdo e do direito, em graus (0 = pendurado).
const POSES: Record<string, [[number, number], [number, number]]> = {
  solto: [[8, 0], [-8, 0]],
  cima: [[160, 0], [-160, 0]],
  cruzados: [[-82, 0], [82, 0]],
  celular: [[-45, 0], [45, 0]],
  apontando: [[8, 0], [-95, 0]],
  "maos-na-cintura": [[50, -100], [-50, 100]],
};

const GELO = "#BFE9FF";
const TINTA_PINTADO: Cores = {
  pele: "#7ED957", camisa: "#FF5EC4", manga: "#FF5EC4", calca: "#FFD23C", cabelo: "#8A5CF6",
  canela: "#7ED957", sapato: "#FF8A3D", sobrancelha: "#8A5CF6", acessorio: "#FF8A3D",
};

function misturar(a: string, b: string, t: number): string {
  const c = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  const v = [0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * t).toString(16).padStart(2, "0"));
  return `#${v.join("")}`;
}

function paleta(f: FichaVisual, variante: string): Cores {
  switch (variante) {
    case "normal":
    case "gigante":
    case "miniatura":
      return f.cores;
    case "congelado": {
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(f.cores)) if (v) out[k] = misturar(v, GELO, 0.6);
      return out as unknown as Cores;
    }
    case "pintado":
      return { ...TINTA_PINTADO, manga: f.cores.manga === f.cores.pele ? TINTA_PINTADO.pele : TINTA_PINTADO.manga };
    default:
      throw new Error(`variante desconhecida: "${variante}"`);
  }
}

const Braco: React.FC<{ x: number; y: number; ombro: number; cotovelo: number; s: number; manga: string; pele: string }> = (
  { x, y, ombro, cotovelo, s, manga, pele },
) => (
  <g transform={`translate(${x},${y}) rotate(${ombro})`}>
    <Bloco x={-25 * s} y={-10} w={50 * s} h={80 * s} cor={manga} r={8} />
    <g transform={`translate(0,${66 * s}) rotate(${cotovelo})`}>
      <Bloco x={-22 * s} y={0} w={44 * s} h={95 * s} cor={pele} r={8} />
    </g>
  </g>
);

const Perna: React.FC<{ x: number; topo: number; w: number; c: Cores; chinelo: boolean }> = ({ x, topo, w, c, chinelo }) => {
  const h = -topo;
  const sapato = c.sapato ? (chinelo ? 14 : 26) : 0;
  return (
    <g>
      {c.canela && <Bloco x={x + 4} y={topo + h * 0.5} w={w - 8} h={h * 0.5} cor={c.canela} />}
      <Bloco x={x} y={topo} w={w} h={c.canela ? h * 0.55 : h} cor={c.calca} />
      {c.sapato && chinelo && (
        <g>
          <Bloco x={x - 6} y={-sapato} w={w + 12} h={sapato} cor={c.sapato} r={4} />
          <rect x={x + w / 2 - 5} y={-sapato - 16} width={10} height={18} fill={c.sapato} stroke="#1d1d2b" strokeWidth={3} />
        </g>
      )}
      {c.sapato && !chinelo && <Bloco x={x - 6} y={-sapato} w={w + 12} h={sapato} cor={c.sapato} r={6} />}
    </g>
  );
};

const Cabelo: React.FC<{ tipo: Penteado; t: number; w: number; c: Cores }> = ({ tipo, t, w, c }) => {
  const x0 = -w / 2;
  switch (tipo) {
    case "coque": {
      const k = w / 184;
      return (
        <g>
          <Bloco x={-36 * k} y={t - 68} w={72 * k} h={56} cor={c.cabelo} r={10} />
          <Bloco x={x0 - 10} y={t - 18} w={w + 20} h={52} cor={c.cabelo} r={10} />
          <Bloco x={x0 - 10} y={t - 18} w={28} h={128} cor={c.cabelo} r={8} />
          <Bloco x={-x0 - 18} y={t - 18} w={28} h={128} cor={c.cabelo} r={8} />
        </g>
      );
    }
    case "bone":
      return (
        <g>
          <Bloco x={x0 - 6} y={t + 10} w={22} h={64} cor={c.cabelo} r={6} />
          <Bloco x={-x0 - 16} y={t + 10} w={22} h={64} cor={c.cabelo} r={6} />
          <Bloco x={x0 - 8} y={t - 44} w={w + 16} h={60} cor={c.acessorio ?? c.cabelo} r={18} />
          <Bloco x={x0 - 18} y={t + 8} w={w + 36} h={22} cor={c.acessorio ?? c.cabelo} r={8} />
        </g>
      );
    case "cabelo-branco":
      return (
        <g>
          <Bloco x={x0 + 14} y={t - 40} w={w - 28} h={34} cor={c.cabelo} r={12} />
          <Bloco x={x0 - 12} y={t - 24} w={w + 24} h={56} cor={c.cabelo} r={14} />
          <Bloco x={x0 - 12} y={t - 24} w={30} h={112} cor={c.cabelo} r={10} />
          <Bloco x={-x0 - 18} y={t - 24} w={30} h={112} cor={c.cabelo} r={10} />
        </g>
      );
    case "topete":
      return (
        <g>
          <Bloco x={x0 - 6} y={t - 30} w={w + 12} h={58} cor={c.cabelo} r={10} />
          <Bloco x={x0 - 6} y={t - 30} w={24} h={96} cor={c.cabelo} r={8} />
          <Bloco x={-x0 - 18} y={t - 30} w={24} h={96} cor={c.cabelo} r={8} />
        </g>
      );
  }
};

const Cristais: React.FC<{ pontos: [number, number][] }> = ({ pontos }) => (
  <g>
    {pontos.map(([x, y], i) => (
      <rect key={i} x={-11} y={-11} width={22} height={22} fill="#ffffff" stroke="#7cc8f0" strokeWidth={4}
        transform={`translate(${x},${y}) rotate(45)`} />
    ))}
  </g>
);

const Puf: React.FC<{ puf: number; cy: number; r: number }> = ({ puf, cy, r }) => (
  <g opacity={Math.min(1, puf * 1.5)}>
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const lado = 60 + 90 * puf;
      return (
        <Bloco key={i} x={Math.cos(a) * r * puf - lado / 2} y={cy + Math.sin(a) * r * puf - lado / 2} w={lado} h={lado} cor="#ffffff" r={14} />
      );
    })}
  </g>
);

export const Personagem: React.FC<{ quem: IdPersonagem; estado: EstadoPersonagem; quadro: number }> = ({ quem, estado, quadro }) => {
  if (!estado.visivel) return null;
  const f = FICHAS[quem];
  const pose = POSES[estado.pose];
  if (!pose) throw new Error(`pose desconhecida: "${estado.pose}"`);
  const c = paleta(f, estado.variante);
  const congelado = estado.variante === "congelado";
  const m = medidas(f);
  const [tw, th] = f.corpo.tronco;
  const [cw, ch] = f.corpo.cabeca;
  const pl = f.corpo.pernaLargura;
  const s = cw / 184; // o rosto do spike foi desenhado para uma cabeça de 184 de largura
  const mov = congelado ? 0 : 1; // congelado não respira nem balança
  const balanco = Math.sin(quadro / 9) * 6 * mov;
  const respira = Math.sin(quadro / 14) * 3 * mov;
  const piscando = !congelado && quadro % 150 > 143;
  const [[oL, cL], [oR, cR]] = pose;
  const solto = estado.pose === "solto";
  const ombroX = tw / 2 - 5;
  const ombroY = m.troncoTopo + 20;

  return (
    <g transform={`translate(${estado.x},${estado.y}) scale(${estado.escala}) rotate(${estado.rotacao},0,${-f.alturaCorpo / 2})`}>
      <Perna x={-(pl + 5)} topo={m.pernaTopo} w={pl} c={c} chinelo={f.acessorios.includes("chinelo")} />
      <Perna x={5} topo={m.pernaTopo} w={pl} c={c} chinelo={f.acessorios.includes("chinelo")} />
      <g transform={`translate(0,${respira})`}>
        <Bloco x={-tw / 2} y={m.troncoTopo} w={tw} h={th} cor={c.camisa} />
        {f.acessorios.includes("regata") && (
          <rect x={-30} y={m.troncoTopo + 2} width={60} height={22} rx={10} fill={c.pele} stroke="#1d1d2b" strokeWidth={4} />
        )}
        <Braco x={-ombroX} y={ombroY} ombro={oL + (solto ? balanco : 0)} cotovelo={cL} s={f.corpo.braco} manga={c.manga} pele={c.pele} />
        <Braco x={ombroX} y={ombroY} ombro={oR - (solto ? balanco : 0)} cotovelo={cR} s={f.corpo.braco} manga={c.manga} pele={c.pele} />
        {estado.pose === "celular" && (
          <g>
            <circle cx={0} cy={m.troncoTopo + 105} r={150} fill="#9fe8ff" opacity={0.25} />
            <Bloco x={-36} y={m.troncoTopo + 55} w={72} h={110} cor="#222" r={10} />
            <rect x={-28} y={m.troncoTopo + 63} width={56} height={90} rx={4} fill="#9fe8ff" />
          </g>
        )}
        <g transform={`translate(0,${respira * 0.5})`}>
          <Bloco x={-cw / 2} y={m.cabecaTopo} w={cw} h={ch} cor={c.pele} r={14} />
          <Cabelo tipo={penteado(f)} t={m.cabecaTopo} w={cw} c={c} />
          <g transform={`translate(0,${m.cabecaTopo + 83 * s}) scale(${s})`}>
            <Rosto
              expr={estado.expr}
              pele={c.pele}
              sobrancelha={c.sobrancelha ?? c.cabelo}
              piscando={piscando}
              oculos={f.acessorios.includes("oculos")}
              bigode={f.acessorios.includes("bigode") ? c.cabelo : undefined}
            />
          </g>
        </g>
      </g>
      {congelado && (
        <g>
          <rect x={-(tw / 2 + 70)} y={m.topoCabelo - 16} width={tw + 140} height={-m.topoCabelo + 24} rx={24}
            fill="#dff6ff" opacity={0.25} stroke="#9fdcff" strokeWidth={6} />
          <Cristais pontos={[
            [-tw / 2 + 14, m.troncoTopo + 40], [tw / 2 - 22, m.troncoTopo + 130], [-cw / 2 + 4, m.cabecaTopo + 18],
            [cw / 2 - 10, m.cabecaTopo + 120], [-pl, -50], [pl - 4, -110],
          ]} />
        </g>
      )}
      {estado.variante === "pintado" && (
        <g>
          {[[-tw / 2 + 20, "#8A5CF6"], [-10, "#FFD23C"], [tw / 2 - 40, "#7ED957"]].map(([x, cor], i) => (
            <rect key={i} x={x as number} y={m.troncoBase - 6} width={18} height={34 + 14 * i} rx={9} fill={cor as string}
              stroke="#1d1d2b" strokeWidth={3} />
          ))}
        </g>
      )}
      {estado.puf > 0 && <Puf puf={estado.puf} cy={-f.alturaCorpo / 2} r={f.alturaCorpo * 0.45} />}
    </g>
  );
};
