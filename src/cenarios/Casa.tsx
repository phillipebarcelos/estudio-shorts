import { CHAO_Y } from "../motor/elenco";
import { Bloco } from "../personagens/Bloco";
import { DIR, ESQ, FUNDO, TOPO } from "./Ceu";

const C = CHAO_Y;

// Casa da família: sala (janela, sofá, TV) e, à direita, a cozinha (azulejo, geladeira, pia).
export const Casa: React.FC<{ quadro: number; noite?: boolean }> = ({ noite }) => {
  const tabuas = [];
  for (let x = ESQ; x < DIR; x += 160) {
    for (let l = 0; l < 3; l++) {
      const dx = l % 2 ? 80 : 0;
      tabuas.push(<Bloco key={`${x}-${l}`} x={x - dx} y={C + l * 60} w={160} h={60} cor={l % 2 ? "#a86a3a" : "#b97a45"} r={3} />);
    }
  }
  const azulejos = [];
  for (let x = 1120; x < DIR; x += 70) for (let y = C - 700; y < C - 380; y += 70) {
    azulejos.push(<rect key={`${x},${y}`} x={x} y={y} width={70} height={70} fill="none" stroke="#b8d8de" strokeWidth={3} />);
  }
  return (
    <g>
      {/* paredes */}
      <rect x={ESQ} y={TOPO} width={1100 - ESQ} height={C - TOPO} fill="#f7e1ae" />
      <rect x={1100} y={TOPO} width={DIR - 1100} height={C - TOPO} fill="#dff0f2" />
      {azulejos}
      <Bloco x={1080} y={TOPO} w={40} h={C - TOPO} cor="#e6c68a" r={2} />
      {/* janela da sala */}
      <Bloco x={290} y={C - 920} w={500} h={360} cor="#e9e2d0" r={8} />
      <rect x={316} y={C - 894} width={448} height={308} fill={noite ? "#14204f" : "#8fd6ff"} stroke="#1d1d2b" strokeWidth={5} />
      {noite ? <Bloco x={640} y={C - 860} w={60} h={60} cor="#fff6c8" r={8} /> : <Bloco x={360} y={C - 830} w={150} h={46} cor="#ffffff" r={10} />}
      <rect x={536} y={C - 894} width={8} height={308} fill="#e9e2d0" />
      {/* quadro na parede */}
      <Bloco x={-460} y={C - 840} w={200} h={150} cor="#c98b54" r={6} />
      <rect x={-440} y={C - 820} width={160} height={110} fill="#7fc97a" stroke="#1d1d2b" strokeWidth={4} />
      <Bloco x={-400} y={C - 790} w={60} h={60} cor="#ffd23c" r={6} />
      {/* TV no rack */}
      <Bloco x={-90} y={C - 170} w={290} h={170} cor="#8a5a33" r={6} />
      <Bloco x={-80} y={C - 400} w={270} h={220} cor="#22232b" r={10} />
      <rect x={-64} y={C - 384} width={238} height={156} rx={4} fill={noite ? "#5ec8ff" : "#2f3a4f"} opacity={noite ? 0.8 : 1} />
      <Bloco x={35} y={C - 210} w={40} h={44} cor="#22232b" r={4} />
      {/* sofá */}
      <Bloco x={260} y={C - 300} w={560} h={150} cor="#5f86c9" r={14} />
      <Bloco x={260} y={C - 170} w={560} h={130} cor="#6c96d8" r={12} />
      <Bloco x={220} y={C - 240} w={80} h={200} cor="#4e74b5" r={12} />
      <Bloco x={780} y={C - 240} w={80} h={200} cor="#4e74b5" r={12} />
      <Bloco x={250} y={C - 44} w={40} h={44} cor="#3b2a1d" r={4} />
      <Bloco x={790} y={C - 44} w={40} h={44} cor="#3b2a1d" r={4} />
      {/* luminária */}
      <Bloco x={930} y={C - 520} w={16} h={520} cor="#3b3b45" r={3} />
      <Bloco x={880} y={C - 600} w={116} h={96} cor="#ffe9a8" r={10} />
      {noite && <circle cx={938} cy={C - 540} r={200} fill="#ffe27a" opacity={0.25} />}
      {/* cozinha */}
      <Bloco x={1180} y={C - 640} w={220} h={640} cor="#f4f6f8" r={12} />
      <rect x={1370} y={C - 560} width={12} height={120} rx={6} fill="#9aa3ad" />
      <rect x={1180} y={C - 400} width={220} height={6} fill="#c7cdd4" />
      <Bloco x={1440} y={C - 340} w={700} h={340} cor="#e38b4f" r={6} />
      <Bloco x={1420} y={C - 380} w={740} h={50} cor="#e9edf0" r={6} />
      <Bloco x={1720} y={C - 430} w={120} h={60} cor="#c0c7cf" r={6} />
      <Bloco x={1500} y={C - 820} w={560} h={200} cor="#e38b4f" r={6} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={1470 + i * 170} y={C - 300} width={150} height={260} fill="none" stroke="#1d1d2b" strokeWidth={4} rx={6} />
      ))}
      {/* rodapé e piso */}
      <Bloco x={ESQ} y={C - 30} w={DIR - ESQ} h={30} cor="#c98b54" r={2} />
      <rect x={ESQ} y={C} width={DIR - ESQ} height={FUNDO - C} fill="#7d5330" />
      {tabuas}
      {noite && <rect x={ESQ} y={TOPO} width={DIR - ESQ} height={FUNDO - TOPO} fill="#0a1238" opacity={0.35} />}
    </g>
  );
};
