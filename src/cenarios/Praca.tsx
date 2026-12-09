import { CHAO_Y } from "../motor/elenco";
import { Bloco } from "../personagens/Bloco";
import { Ceu, DIR, ESQ, FUNDO, Poste, TOPO } from "./Ceu";

const C = CHAO_Y;

const Arvore: React.FC<{ x: number; h: number }> = ({ x, h }) => (
  <g>
    <Bloco x={x - 30} y={C - h} w={60} h={h} cor="#8a5a33" r={4} />
    <Bloco x={x - 160} y={C - h - 200} w={320} h={220} cor="#3fa34d" r={12} />
    <Bloco x={x - 100} y={C - h - 320} w={200} h={140} cor="#4fbf5c" r={12} />
  </g>
);

const Flores: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={x + i * 40 + 8} y={C - 40} width={6} height={40} fill="#2e7d32" />
        <Bloco x={x + i * 40} y={C - 62} w={22} h={22} cor={["#ff5e7e", "#ffd23c", "#ff8a3d", "#c86bff"][i]} r={4} />
      </g>
    ))}
  </g>
);

// Gramado com uma faixa de grama e o piso de pedra da praça.
const Calcamento: React.FC = () => {
  const pedras = [];
  for (let l = 0; l < 4; l++) for (let x = ESQ - (l % 2) * 70; x < DIR; x += 140) {
    pedras.push(<Bloco key={`${l}:${x}`} x={x} y={C + 34 + l * 70} w={140} h={70} cor={l % 2 ? "#d6c08e" : "#e3d3a6"} r={4} />);
  }
  return (
    <g>
      <rect x={ESQ} y={C} width={DIR - ESQ} height={FUNDO - C} fill="#b9a271" />
      {pedras}
      <Bloco x={ESQ} y={C} w={DIR - ESQ} h={34} cor="#5cc45a" r={4} />
    </g>
  );
};

// Praça de Vila Quadrada: gramado, árvores, banco, chafariz e postes.
export const Praca: React.FC<{ quadro: number; noite?: boolean }> = ({ quadro, noite }) => {
  const gota = (((quadro % 30) + 30) % 30) / 30; // módulo sempre positivo
  return (
    <g>
      <Ceu quadro={quadro} noite={noite} id={`praca${noite ? "n" : "d"}`} />
      {/* morros ao fundo */}
      <Bloco x={ESQ} y={C - 260} w={1400} h={260} cor="#8fd18a" r={10} />
      <Bloco x={1100} y={C - 340} w={1600} h={340} cor="#7cc777" r={10} />
      <Arvore x={-420} h={260} />
      <Arvore x={980} h={300} />
      <Arvore x={2150} h={260} />
      {/* banco */}
      <Bloco x={80} y={C - 190} w={340} h={36} cor="#c98b54" r={6} />
      <Bloco x={80} y={C - 120} w={340} h={36} cor="#b97a45" r={6} />
      <Bloco x={100} y={C - 84} w={30} h={84} cor="#4a4f5c" r={3} />
      <Bloco x={370} y={C - 84} w={30} h={84} cor="#4a4f5c" r={3} />
      {/* chafariz */}
      <Bloco x={1380} y={C - 150} w={420} h={150} cor="#b9c3cf" r={8} />
      <rect x={1400} y={C - 140} width={380} height={34} fill="#7fd3ff" />
      <Bloco x={1560} y={C - 330} w={60} h={190} cor="#b9c3cf" r={6} />
      <Bloco x={1500} y={C - 370} w={180} h={44} cor="#b9c3cf" r={6} />
      <rect x={1580} y={C - 420 + gota * 30} width={20} height={20} fill="#7fd3ff" opacity={1 - gota} />
      <Flores x={600} />
      <Flores x={-900} />
      <Calcamento />
      {noite && <rect x={ESQ} y={C - 400} width={DIR - ESQ} height={FUNDO - C + 400} fill="#0a1238" opacity={0.4} />}
      {noite && <rect x={ESQ} y={TOPO} width={DIR - ESQ} height={C - 400 - TOPO} fill="#0a1238" opacity={0.2} />}
      <Poste x={-120} noite={noite} />
      <Poste x={1250} noite={noite} />
    </g>
  );
};
