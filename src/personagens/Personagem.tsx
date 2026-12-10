import type { Personagem as IdPersonagem } from "../motor/tipos";
import type { EstadoPersonagem } from "../motor/elenco";
import { Bloco } from "./Bloco";
import { ACIMA_DA_CABECA, CabeloFrente, CabeloTras } from "./Cabelo";
import { Baixo, Braco, Perna, Tronco, bainha } from "./Corpo";
import { Forma } from "./Forma";
import { Rosto } from "./Rosto";
import { T, TRACO, misturar, sombra } from "./estilo";
import type { Cores, FichaVisual } from "./ficha";
import { MAE } from "./mae";
import { FILHO } from "./filho";
import { PAI } from "./pai";
import { VO } from "./vo";
import { LEO } from "./leo";

export type { FichaVisual } from "./ficha";

export const FICHAS: Record<IdPersonagem, FichaVisual> = { mae: MAE, filho: FILHO, pai: PAI, vo: VO, leo: LEO };

const ALTURA_DA_CABECA = 0.96; // altura/largura da cabeça
const MEDIDA_ROSTO = 300; // o rosto e os cabelos são desenhados para uma cabeça de 300 de largura

// Geometria vertical em unidades do desenho (pés em 0).
function medidasDesenho(f: FichaVisual) {
  const troncoBase = -f.corpo.perna;
  const troncoTopo = troncoBase - f.corpo.tronco[1];
  const queixo = troncoTopo - 8;
  const cabecaTopo = queixo - f.corpo.cabeca * ALTURA_DA_CABECA;
  const topoCabelo = cabecaTopo - ACIMA_DA_CABECA[f.cabelo] * (f.corpo.cabeca / MEDIDA_ROSTO);
  return { troncoBase, troncoTopo, queixo, cabecaTopo, topoCabelo };
}

// A mesma geometria no mundo (escala aplicada). É a usada pela câmera e pelo registro.
export function medidas(f: FichaVisual) {
  const d = medidasDesenho(f);
  const k = f.corpo.escala;
  const r = (v: number) => Math.round(v * k);
  return {
    troncoBase: r(d.troncoBase), troncoTopo: r(d.troncoTopo), queixo: r(d.queixo), cabecaTopo: r(d.cabecaTopo), topoCabelo: r(d.topoCabelo),
    larguraCabeca: r(f.corpo.cabeca),
  };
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
  pele: "#7ED957", cabelo: "#8A5CF6", iris: "#FF5EC4", roupa: "#FF5EC4", detalhe: "#FFD23C", manga: "#FF5EC4",
  baixo: "#FFD23C", sapato: "#FF8A3D", meia: "#7ED957", acessorio: "#FF8A3D", sobrancelha: "#8A5CF6", grisalho: "#8A5CF6", labios: "#8A5CF6",
};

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
      return TINTA_PINTADO;
    default:
      throw new Error(`variante desconhecida: "${variante}"`);
  }
}

const Cristais: React.FC<{ pontos: [number, number][] }> = ({ pontos }) => (
  <g>
    {pontos.map(([x, y], i) => (
      <rect key={i} x={-20} y={-20} width={40} height={40} fill="#ffffff" stroke="#7cc8f0" strokeWidth={7}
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

const Cabeca: React.FC<{ f: FichaVisual; c: Cores; expr: string; piscando: boolean }> = ({ f, c, expr, piscando }) => {
  const brinco = f.extras.includes("brinco");
  return (
    <g>
      <CabeloTras tipo={f.cabelo} c={c} />
      {[-1, 1].map((l) => (
        <g key={l}>
          <path d={`M${l * 150},96 Q${l * 196},94 ${l * 194},142 Q${l * 190},186 ${l * 150},182 Z`} fill={c.pele} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
          <path d={`M${l * 160},116 Q${l * 178},130 ${l * 164},158`} fill="none" stroke={sombra(c.pele)} strokeWidth={6} strokeLinecap="round" />
          {brinco && <circle cx={l * 176} cy={198} r={13} fill={c.acessorio} stroke={TRACO} strokeWidth={5} />}
        </g>
      ))}
      <Forma d="M-150,16 Q-150,0 -134,0 L134,0 Q150,0 150,16 L150,270 Q150,288 132,288 L-132,288 Q-150,288 -150,270 Z" cor={c.pele} corte={118} />
      <CabeloFrente tipo={f.cabelo} c={c} />
      <Rosto
        expr={expr}
        piscando={piscando}
        pele={c.pele}
        sobrancelha={c.sobrancelha ?? c.cabelo}
        iris={c.iris}
        tracos={{ ...f.rosto, bigode: f.rosto.bigode ? c.cabelo : undefined, chupeta: f.rosto.chupeta ? c.acessorio : undefined, labios: c.labios }}
      />
    </g>
  );
};

export const Personagem: React.FC<{ quem: IdPersonagem; estado: EstadoPersonagem; quadro: number }> = ({ quem, estado, quadro }) => {
  if (!estado.visivel) return null;
  const f = FICHAS[quem];
  const pose = POSES[estado.pose];
  if (!pose) throw new Error(`pose desconhecida: "${estado.pose}"`);
  const c = paleta(f, estado.variante);
  const congelado = estado.variante === "congelado";
  const d = medidasDesenho(f);
  const [tw] = f.corpo.tronco;
  const cw = f.corpo.cabeca;
  const lw = tw * 0.2; // largura da perna
  const bw = tw * 0.2; // largura do braço
  const mov = congelado ? 0 : 1; // congelado não respira nem balança
  const balanco = Math.sin(quadro / 9) * 6 * mov;
  const respira = Math.sin(quadro / 14) * 6 * mov;
  const piscando = !congelado && quadro % 150 > 143;
  const [[oL, cL], [oR, cR]] = pose;
  const solto = estado.pose === "solto";
  const ombroX = tw / 2 - 22;
  const ombroY = d.troncoTopo + 44;
  const [a1, a2] = f.corpo.braco;
  const hem = bainha(f);
  const k = f.corpo.escala;
  const bracosAtras = estado.pose === "cima"; // braços erguidos passam atrás da cabeça
  const bracos = (
    <g>
      <g transform={`translate(${-ombroX},${ombroY})`}>
        <Braco f={f} c={c} ombro={oL + (solto ? balanco : 0)} cotovelo={cL} lado={-1} bw={bw} />
      </g>
      <g transform={`translate(${ombroX},${ombroY})`}>
        <Braco f={f} c={c} ombro={oR - (solto ? balanco : 0)} cotovelo={cR} lado={1} bw={bw} />
      </g>
    </g>
  );

  return (
    <g transform={`translate(${estado.x},${estado.y}) scale(${estado.escala}) rotate(${estado.rotacao},0,${-f.alturaCorpo / 2})`}>
      <g transform={`scale(${k})`}>
        {[-1, 1].map((l) => (
          <g key={l} transform={`translate(${l * tw * 0.2},0)`}>
            <Perna f={f} c={c} topo={hem - 20} lw={lw} />
          </g>
        ))}
        <Baixo f={f} c={c} y1={d.troncoBase} />
        <g transform={`translate(0,${respira})`}>
          <Tronco f={f} c={c} y0={d.troncoTopo} y1={d.troncoBase} hem={hem} />
          {bracosAtras && bracos}
          <g transform={`translate(0,${respira * 0.5})`}>
            <g transform={`translate(0,${d.cabecaTopo}) scale(${cw / MEDIDA_ROSTO})`}>
              <Cabeca f={f} c={c} expr={estado.expr} piscando={piscando} />
            </g>
          </g>
          {!bracosAtras && bracos}
          {estado.pose === "celular" && (
            <g transform={`translate(0,${ombroY + (a1 + a2) * 0.68})`}>
              <circle r={200} fill="#9fe8ff" opacity={0.25} />
              <Forma d="M-46,-80 L46,-80 Q58,-80 58,-68 L58,68 Q58,80 46,80 L-46,80 Q-58,80 -58,68 L-58,-68 Q-58,-80 -46,-80 Z" cor="#2A2F3A" corte={30} />
              <rect x={-44} y={-66} width={88} height={128} rx={8} fill="#9fe8ff" />
              <path d="M-30,-50 L10,-50 M-30,-30 L24,-30" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
            </g>
          )}
        </g>
        {congelado && (
          <g>
            <rect x={-(tw / 2 + 90)} y={d.topoCabelo - 30} width={tw + 180} height={-d.topoCabelo + 44} rx={40}
              fill="#dff6ff" opacity={0.25} stroke="#9fdcff" strokeWidth={10} />
            <Cristais pontos={[
              [-tw / 2 + 24, d.troncoTopo + 70], [tw / 2 - 30, d.troncoTopo + 200], [-cw / 2 + 10, d.cabecaTopo + 30],
              [cw / 2 - 16, d.cabecaTopo + 190], [-tw * 0.2, -90], [tw * 0.2, -190],
            ]} />
          </g>
        )}
        {estado.variante === "pintado" && (
          <g>
            {[[-tw / 2 + 30, "#8A5CF6"], [-16, "#FFD23C"], [tw / 2 - 60, "#7ED957"]].map(([x, cor], i) => (
              <rect key={i} x={x as number} y={d.troncoBase - 10} width={30} height={60 + 24 * i} rx={15} fill={cor as string}
                stroke={TRACO} strokeWidth={T - 3} />
            ))}
          </g>
        )}
      </g>
      {estado.puf > 0 && <Puf puf={estado.puf} cy={-f.alturaCorpo / 2} r={f.alturaCorpo * 0.45} />}
    </g>
  );
};
