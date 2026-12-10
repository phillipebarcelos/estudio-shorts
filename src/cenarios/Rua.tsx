import { FONTE } from "../texto/fonte";
import { CHAO_Y } from "../motor/elenco";
import { Bloco } from "../personagens/Bloco";
import { Ceu, DIR, ESQ, FUNDO, Poste, TOPO } from "./Ceu";

const C = CHAO_Y;
const CORES = ["#f6b04b", "#7fc4a8", "#e98a8a", "#9ab6ea", "#f3e07a"];

const CasaDaRua: React.FC<{ x: number; cor: string; alta: boolean; noite?: boolean }> = ({ x, cor, alta, noite }) => {
  const h = alta ? 520 : 400;
  const janela = noite ? "#ffe27a" : "#bfe7ff";
  return (
    <g>
      <Bloco x={x} y={C - h} w={360} h={h} cor={cor} />
      {/* telhado em degraus */}
      <Bloco x={x - 20} y={C - h - 50} w={400} h={60} cor="#b5543c" r={4} />
      <Bloco x={x + 40} y={C - h - 100} w={280} h={56} cor="#b5543c" r={4} />
      <Bloco x={x + 110} y={C - h - 146} w={140} h={50} cor="#b5543c" r={4} />
      <Bloco x={x + 140} y={C - 200} w={90} h={200} cor="#7a4a2a" r={6} />
      <Bloco x={x + 30} y={C - 300} w={90} h={90} cor={janela} r={6} />
      <Bloco x={x + 250} y={C - 300} w={90} h={90} cor={janela} r={6} />
      {alta && <Bloco x={x + 140} y={C - 450} w={90} h={90} cor={janela} r={6} />}
    </g>
  );
};

// Rua do Bairro Bloco: fileira de casas, calçada, asfalto, poste e a placa da cidade.
export const Rua: React.FC<{ quadro: number; noite?: boolean }> = ({ quadro, noite }) => {
  const casas = [];
  for (let i = 0, x = ESQ + 40; x < DIR; i++, x += 440) {
    casas.push(<CasaDaRua key={i} x={x} cor={CORES[i % CORES.length]} alta={i % 3 === 1} noite={noite} />);
  }
  const calcada = [];
  for (let x = ESQ; x < DIR; x += 100) {
    calcada.push(<Bloco key={x} x={x} y={C} w={100} h={70} cor="#c9c9c9" r={3} />);
  }
  const faixas = [];
  for (let x = ESQ; x < DIR; x += 260) faixas.push(<rect key={x} x={x} y={C + 250} width={150} height={20} fill="#f4f1dc" />);
  return (
    <g>
      <Ceu quadro={quadro} noite={noite} id={`rua${noite ? "n" : "d"}`} />
      {casas}
      <rect x={ESQ} y={C} width={DIR - ESQ} height={FUNDO - C} fill="#3d4048" />
      {calcada}
      <Bloco x={ESQ} y={C + 70} w={DIR - ESQ} h={26} cor="#9a9a9a" r={2} />
      {faixas}
      <rect x={ESQ} y={C + 480} width={DIR - ESQ} height={FUNDO} fill="#c9c9c9" />
      {/* placa da cidade */}
      <Bloco x={-162} y={C - 420} w={20} h={420} cor="#6b7280" r={3} />
      <Bloco x={-300} y={C - 520} w={300} h={110} cor="#2f8f4e" r={10} />
      <text x={-150} y={C - 476} textAnchor="middle" fontSize={34} fontFamily={FONTE} fontWeight={700} fill="#fff">BAIRRO</text>
      <text x={-150} y={C - 436} textAnchor="middle" fontSize={34} fontFamily={FONTE} fontWeight={700} fill="#fff">BLOCO</text>
      {noite && <rect x={ESQ} y={C} width={DIR - ESQ} height={FUNDO - C} fill="#0a1238" opacity={0.4} />}
      {noite && <rect x={ESQ} y={TOPO} width={DIR - ESQ} height={C - TOPO} fill="#0a1238" opacity={0.25} />}
      <Poste x={1000} noite={noite} />
      <Poste x={2050} noite={noite} />
    </g>
  );
};
