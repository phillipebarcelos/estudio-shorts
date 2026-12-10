import { Forma, ret } from "./Forma";
import { T, TRACO, sombra, useIdSvg } from "./estilo";
import type { Cores, FichaVisual } from "./ficha";

// Peças do corpo em unidades do desenho, pés em y=0. y0 = topo do tronco, y1 = base do tronco, w = largura do tronco.

// ---------- tronco ----------

const formaCamisa = (w: number, y0: number, y1: number, barriga = 0) => {
  const ym = (y0 + y1) / 2 + barriga;
  const lado = 14 + barriga * 0.8;
  return `M${-w / 2},${y0} Q0,${y0 - 24} ${w / 2},${y0} Q${w / 2 + lado},${ym} ${w / 2 + 10},${y1} L${-w / 2 - 10},${y1} Q${-w / 2 - lado},${ym} ${-w / 2},${y0} Z`;
};

const Moletom: React.FC<{ w: number; y0: number; y1: number; c: Cores }> = ({ w, y0, y1, c }) => (
  <g>
    <Forma d={formaCamisa(w, y0, y1)} cor={c.roupa} corte={w * 0.3} />
    <Forma d={ret(-w / 2 - 12, y1 - 14, w + 24, 34, 10)} cor={sombra(c.roupa)} corte={w * 0.4} />
    {[-0.4, -0.27, -0.13, 0, 0.13, 0.27, 0.4].map((k) => (
      <line key={k} x1={k * w} x2={k * w} y1={y1 - 8} y2={y1 + 14} stroke={TRACO} strokeWidth={3} opacity={0.35} />
    ))}
    <path d={`M${-0.3 * w},${y1 - 110} L${0.3 * w},${y1 - 110} L${0.37 * w},${y1 - 30} L${-0.37 * w},${y1 - 30} Z`}
      fill="none" stroke={TRACO} strokeWidth={6} strokeLinejoin="round" opacity={0.7} />
    <path d={`M${-0.4 * w},${y0 - 16} Q0,${y0 + 50} ${0.4 * w},${y0 - 16} Q${0.33 * w},${y0 + 22} 0,${y0 + 50} Q${-0.33 * w},${y0 + 22} ${-0.4 * w},${y0 - 16} Z`}
      fill={sombra(c.roupa)} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
    <path d={`M-46,${y0 + 4} L0,${y0 + 50} L46,${y0 + 4} Z`} fill={c.detalhe} stroke={TRACO} strokeWidth={T - 2} strokeLinejoin="round" />
    {[-34, 34].map((x) => {
      const xf = x + Math.sign(x) * 4;
      return (
        <g key={x}>
          <line x1={x} x2={xf} y1={y0 + 30} y2={y0 + 114} stroke={c.detalhe} strokeWidth={9} strokeLinecap="round" />
          <rect x={xf - 7} y={y0 + 110} width={14} height={18} rx={4} fill={c.detalhe} stroke={TRACO} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

const Vestido: React.FC<{ w: number; y0: number; y1: number; hem: number; c: Cores; avental: boolean }> = ({ w, y0, y1, hem, c, avental }) => {
  const id = useIdSvg("v");
  const d = `M${-w / 2},${y0} Q0,${y0 - 20} ${w / 2},${y0} L${w / 2 + 4},${y1 - 20} L${w / 2 + 60},${hem} L${-w / 2 - 60},${hem} L${-w / 2 - 4},${y1 - 20} Z`;
  const flores: [number, number][] = [];
  for (let y = y0 + 30, i = 0; y < hem; y += 62, i++) for (let x = -w / 2 - 50 + (i % 2) * 34; x < w / 2 + 60; x += 68) flores.push([x, y]);
  const n = 7;
  const seg = (0.8 * w) / n;
  const bainha = hem - 24;
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <Forma d={d} cor={c.roupa} corte={w * 0.3} />
      <g clipPath={`url(#${id})`}>
        {flores.map(([x, y]) => (
          <g key={`${x},${y}`} transform={`translate(${x},${y})`} opacity={0.85}>
            {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={0} cy={-8} r={6} fill="#F1E8FF" transform={`rotate(${a})`} />)}
            <circle r={4} fill={c.acessorio} />
          </g>
        ))}
      </g>
      <path d={d} fill="none" stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
      <path d={`M-40,${y0 + 2} L0,${y0 + 42} L40,${y0 + 2} Z`} fill={c.pele} stroke={TRACO} strokeWidth={T - 2} strokeLinejoin="round" />
      {avental && (
        <g>
          <path d={`M${-0.2 * w},${y0 + 60} L${-0.36 * w},${y0 + 6} M${0.2 * w},${y0 + 60} L${0.36 * w},${y0 + 6}`} stroke={TRACO} strokeWidth={18} strokeLinecap="round" />
          <path d={`M${-0.2 * w},${y0 + 60} L${-0.36 * w},${y0 + 6} M${0.2 * w},${y0 + 60} L${0.36 * w},${y0 + 6}`} stroke={c.detalhe} strokeWidth={8} strokeLinecap="round" />
          <Forma d={ret(-0.22 * w, y0 + 56, 0.44 * w, 110, 14)} cor={c.detalhe} corte={0.1 * w} />
          <Forma d={`M${-0.34 * w},${y1 - 14} L${0.34 * w},${y1 - 14} L${0.4 * w},${bainha} ${Array.from({ length: n }, () => `a${seg / 2},${seg / 2} 0 0 1 ${-seg},0`).join(" ")} Z`}
            cor={c.detalhe} corte={0.16 * w} />
          <Forma d={ret(-w / 2 - 6, y1 - 40, w + 12, 28, 10)} cor={sombra(c.detalhe, 0.12)} corte={w * 0.4} traco={T - 2} />
          <path d={ret(-0.14 * w, y1 + 20, 0.28 * w, 54, 10)} fill="none" stroke={TRACO} strokeWidth={5} opacity={0.6} />
        </g>
      )}
    </g>
  );
};

const Polo: React.FC<{ w: number; y0: number; y1: number; c: Cores }> = ({ w, y0, y1, c }) => (
  <g>
    <Forma d={formaCamisa(w, y0, y1, 36)} cor={c.roupa} corte={w * 0.28} />
    <rect x={-16} y={y0 + 30} width={32} height={84} rx={6} fill={sombra(c.roupa, 0.12)} stroke={TRACO} strokeWidth={5} />
    {[62, 94].map((dy) => <circle key={dy} cx={0} cy={y0 + dy} r={6} fill="#fff" stroke={TRACO} strokeWidth={3} />)}
    {[1, -1].map((l) => (
      <path key={l} d={`M${l * -76},${y0 - 10} L0,${y0 + 34} L${l * -8},${y0 + 62} L${l * -88},${y0 + 30} Z`}
        fill={c.detalhe} stroke={TRACO} strokeWidth={T - 1} strokeLinejoin="round" />
    ))}
    <path d={`M${-w / 2 - 6},${y1 - 22} L${w / 2 + 6},${y1 - 22}`} stroke={TRACO} strokeWidth={4} opacity={0.3} />
  </g>
);

const Cardiga: React.FC<{ w: number; y0: number; y1: number; c: Cores; colar: boolean }> = ({ w, y0, y1, c, colar }) => {
  const ym = (y0 + y1) / 2;
  const painel = (l: number) =>
    `M${(l * w) / 2},${y0} Q${l * 0.2 * w},${y0 - 12} ${l * 0.1 * w},${y0 + 8} L${l * 0.14 * w},${y1 + 10} L${l * (w / 2 + 12)},${y1 + 10} Q${l * (w / 2 + 18)},${ym} ${(l * w) / 2},${y0} Z`;
  return (
    <g>
      <Forma d={formaCamisa(w, y0, y1)} cor={c.detalhe} corte={w * 0.3} />
      <path d={`M-44,${y0 + 2} Q0,${y0 + 40} 44,${y0 + 2}`} fill={c.pele} stroke={TRACO} strokeWidth={T - 2} />
      {colar && (
        <g>
          {Array.from({ length: 9 }, (_, i) => {
            const t = i / 8;
            return <circle key={i} cx={-62 + t * 124} cy={y0 + 18 + 34 * Math.sin(Math.PI * t)} r={9} fill="#FFFDF5" stroke={TRACO} strokeWidth={3} />;
          })}
        </g>
      )}
      <Forma d={painel(-1)} cor={c.roupa} corte={w} />
      <Forma d={painel(1)} cor={c.roupa} corte={w * 0.3} />
      {[70, 130, 190].map((dy) => <circle key={dy} cx={-0.14 * w} cy={y0 + dy} r={8} fill={sombra(c.roupa, 0.35)} stroke={TRACO} strokeWidth={3} />)}
      <path d={`M${-w / 2 - 12},${y1 - 6} L${-0.14 * w},${y1 - 6} M${0.14 * w},${y1 - 6} L${w / 2 + 12},${y1 - 6}`} stroke={TRACO} strokeWidth={4} opacity={0.35} />
    </g>
  );
};

const Listrada: React.FC<{ w: number; y0: number; y1: number; c: Cores }> = ({ w, y0, y1, c }) => {
  const id = useIdSvg("l");
  const d = formaCamisa(w, y0, y1);
  const listras: number[] = [];
  for (let y = y0 + 36; y < y1; y += 44) listras.push(y);
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <Forma d={d} cor={c.roupa} corte={w * 0.3} />
      <g clipPath={`url(#${id})`}>
        {listras.map((y) => <rect key={y} x={-w} y={y} width={2 * w} height={16} fill={c.detalhe} />)}
      </g>
      <path d={d} fill="none" stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
      <path d={`M-48,${y0 - 6} Q0,${y0 + 34} 48,${y0 - 6}`} fill={c.pele} stroke={TRACO} strokeWidth={T - 2} />
    </g>
  );
};

export const Tronco: React.FC<{ f: FichaVisual; c: Cores; y0: number; y1: number; hem: number }> = ({ f, c, y0, y1, hem }) => {
  const w = f.corpo.tronco[0];
  switch (f.roupa) {
    case "moletom": return <Moletom w={w} y0={y0} y1={y1} c={c} />;
    case "vestido": return <Vestido w={w} y0={y0} y1={y1} hem={hem} c={c} avental={f.extras.includes("avental")} />;
    case "polo": return <Polo w={w} y0={y0} y1={y1} c={c} />;
    case "cardiga": return <Cardiga w={w} y0={y0} y1={y1} c={c} colar={f.extras.includes("colar")} />;
    case "listrada": return <Listrada w={w} y0={y0} y1={y1} c={c} />;
  }
};

// ---------- da cintura para baixo ----------

// y onde termina a peça de baixo (daí para baixo aparece a perna).
export function bainha(f: FichaVisual): number {
  const p = f.corpo.perna;
  switch (f.baixo) {
    case "bermuda": return -p * 0.52;
    case "bermuda-cinto": return -p * 0.44;
    case "short": return -p * 0.5;
    case "saia": return -p + 150;
    case "saia-longa": return -64;
  }
}

export const Baixo: React.FC<{ f: FichaVisual; c: Cores; y1: number }> = ({ f, c, y1 }) => {
  const w = f.corpo.tronco[0];
  const bot = bainha(f);
  const topo = y1 - 12;
  switch (f.baixo) {
    case "bermuda":
    case "short":
    case "bermuda-cinto": {
      const abre = f.baixo === "short" ? 0.04 : 0.03;
      const d = `M${-0.47 * w},${topo} L${0.47 * w},${topo} L${(0.5 + abre) * w},${bot - 8} L10,${bot} L0,${(topo + bot) / 2 + 30} L-10,${bot} L${-(0.5 + abre) * w},${bot - 8} Z`;
      return (
        <g>
          <Forma d={d} cor={c.baixo} corte={w * 0.2} />
          <path d={`M${-0.5 * w},${bot - 22} L-12,${bot - 14} M12,${bot - 14} L${0.5 * w},${bot - 22}`} stroke={TRACO} strokeWidth={5} opacity={0.4} />
          {f.baixo === "bermuda-cinto" && (
            <g>
              <Forma d={ret(-0.5 * w, topo - 10, w, 30, 8)} cor={c.acessorio} corte={w * 0.4} traco={T - 2} />
              <rect x={-22} y={topo - 12} width={44} height={34} rx={6} fill="#E6C25A" stroke={TRACO} strokeWidth={5} />
              <rect x={-10} y={topo - 2} width={20} height={14} rx={3} fill={c.acessorio} />
            </g>
          )}
        </g>
      );
    }
    case "saia":
      return null; // a saia faz parte do vestido
    case "saia-longa": {
      const d = `M${-0.47 * w},${topo} L${0.47 * w},${topo} L${0.6 * w},${bot} L${-0.6 * w},${bot} Z`;
      return (
        <g>
          <Forma d={d} cor={c.baixo} corte={w * 0.24} />
          <path d={`M${-0.18 * w},${topo + 40} L${-0.24 * w},${bot - 6} M${0.16 * w},${topo + 40} L${0.22 * w},${bot - 6}`} stroke={TRACO} strokeWidth={5} opacity={0.35} />
        </g>
      );
    }
  }
};

// Uma perna com o pé, centrada em x=0, chão em y=0; lw = largura da perna.
export const Perna: React.FC<{ f: FichaVisual; c: Cores; topo: number; lw: number }> = ({ f, c, topo, lw }) => {
  const k = lw / 60;
  const meia = c.meia ?? "#FFFFFF";
  const pele = <rect x={-lw / 2} y={topo} width={lw} height={-topo - 20} fill={c.pele} stroke={TRACO} strokeWidth={T} />;
  const pe = (() => {
    switch (f.pes) {
      case "tenis":
      case "sapatinho": {
        const solado = f.pes === "tenis" ? "#FFFFFF" : "#FFF4E0";
        return (
          <g>
            <rect x={-32} y={-112} width={64} height={52} rx={6} fill={meia} stroke={TRACO} strokeWidth={T} />
            <Forma d="M-46,-66 L34,-66 Q74,-62 78,-26 L78,-8 L-50,-8 Z" cor={c.sapato} corte={44} />
            <path d="M-52,-10 L80,-10 L80,0 Q80,6 74,6 L-46,6 Q-52,6 -52,0 Z" fill={solado} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
            {f.pes === "tenis" ? (
              <g>
                <path d="M36,-56 Q62,-50 70,-22" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" />
                <circle cx={-28} cy={-40} r={9} fill="#FFFFFF" />
              </g>
            ) : (
              <path d="M-20,-50 L30,-50" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
            )}
          </g>
        );
      }
      case "chinelo":
        return (
          <g>
            <path d="M-30,-52 L36,-52 Q72,-48 74,-18 L-34,-18 Z" fill={c.pele} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
            <Forma d={ret(-46, -20, 130, 22, 10)} cor={c.sapato} corte={50} />
            <path d="M-24,-24 L14,-48 L54,-22" fill="none" stroke={TRACO} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-24,-24 L14,-48 L54,-22" fill="none" stroke={c.sapato} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case "sandalia-meia":
        return (
          <g>
            <rect x={-33} y={-150} width={66} height={110} rx={6} fill={meia} stroke={TRACO} strokeWidth={T} />
            <path d="M-34,-150 L33,-150" stroke={TRACO} strokeWidth={4} opacity={0.3} />
            <path d="M-36,-62 L36,-62 Q74,-58 76,-18 L-38,-18 Z" fill={meia} stroke={TRACO} strokeWidth={T} strokeLinejoin="round" />
            <Forma d={ret(-48, -20, 134, 22, 10)} cor={c.sapato} corte={50} />
            <Forma d={ret(-8, -64, 20, 48, 6)} cor={c.sapato} corte={20} traco={T - 3} />
            <Forma d={ret(36, -56, 20, 40, 6)} cor={c.sapato} corte={60} traco={T - 3} />
          </g>
        );
      case "sapatilha":
        return (
          <g>
            <Forma d="M-36,-46 L36,-46 Q76,-42 78,-14 L78,0 L-40,0 Z" cor={c.sapato} corte={44} />
            <path d="M28,-46 L44,-58 L44,-34 Z M28,-46 L12,-58 L12,-34 Z" fill={sombra(c.sapato, 0.25)} stroke={TRACO} strokeWidth={4} strokeLinejoin="round" />
          </g>
        );
    }
  })();
  return (
    <g>
      {pele}
      <g transform={`scale(${k})`}>{pe}</g>
    </g>
  );
};

// ---------- braços ----------

const Mao: React.FC<{ y: number; lado: 1 | -1; pele: string }> = ({ y, lado, pele }) => (
  <g transform={`translate(0,${y}) scale(${lado},1)`}>
    <path d="M-26,-8 Q-32,34 0,40 Q30,38 28,2 Q26,-12 0,-12 Q-22,-12 -26,-8 Z" fill={pele} stroke={TRACO} strokeWidth={T - 1} strokeLinejoin="round" />
    <path d="M24,0 Q42,4 38,22 Q34,30 24,24" fill={pele} stroke={TRACO} strokeWidth={T - 2} strokeLinecap="round" />
  </g>
);

// Braço com ombro e cotovelo (graus; 0 = pendurado). lado: -1 esquerdo, 1 direito (de quem olha).
export const Braco: React.FC<{ f: FichaVisual; c: Cores; ombro: number; cotovelo: number; lado: 1 | -1; bw: number }> = (
  { f, c, ombro, cotovelo, lado, bw },
) => {
  const [a1, a2] = f.corpo.braco;
  const longa = f.manga === "longa";
  const relogio = f.extras.includes("relogio") && lado === -1;
  return (
    <g transform={`rotate(${ombro})`}>
      <Forma d={ret(-bw / 2, -bw / 2, bw, a1 + bw, bw / 2)} cor={longa ? c.manga : c.pele} corte={bw * 0.18} />
      {f.manga === "curta" && <Forma d={ret(-bw / 2 - 8, -bw / 2 - 6, bw + 16, a1 * 0.62 + bw / 2, 14)} cor={c.manga} corte={bw * 0.2} />}
      {f.manga === "bufante" && (
        <Forma d={`M${-bw * 0.78},${a1 * 0.1} A${bw * 0.78},${a1 * 0.42} 0 1 1 ${bw * 0.78},${a1 * 0.1} A${bw * 0.78},${a1 * 0.42} 0 1 1 ${-bw * 0.78},${a1 * 0.1} Z`}
          cor={c.manga} corte={bw * 0.25} />
      )}
      <g transform={`translate(0,${a1}) rotate(${cotovelo})`}>
        <Forma d={ret(-bw * 0.46, -bw * 0.4, bw * 0.92, a2 + bw * 0.4, bw * 0.46)} cor={longa ? c.manga : c.pele} corte={bw * 0.16} />
        {longa && <Forma d={ret(-bw * 0.56, a2 - 26, bw * 1.12, 28, 10)} cor={sombra(c.manga)} corte={bw * 0.3} traco={T - 2} />}
        {relogio && (
          <g>
            <rect x={-bw * 0.5} y={a2 - 34} width={bw} height={20} rx={6} fill={TRACO} />
            <rect x={-12} y={a2 - 38} width={24} height={28} rx={6} fill="#C9D1DC" stroke={TRACO} strokeWidth={4} />
          </g>
        )}
        <Mao y={a2 + 14} lado={(-lado) as 1 | -1} pele={c.pele} />
      </g>
    </g>
  );
};
