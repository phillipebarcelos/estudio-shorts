import { Casa } from "./Casa";
import { Praca } from "./Praca";
import { Rua } from "./Rua";

const CENARIOS: Record<string, React.FC<{ quadro: number; noite?: boolean }>> = { casa: Casa, rua: Rua, praca: Praca };

// Desenha o cenário pelo nome do registro, no referencial do mundo (chão em CHAO_Y).
export const Cenario: React.FC<{ nome: string; quadro: number; noite?: boolean }> = ({ nome, quadro, noite }) => {
  const Desenho = CENARIOS[nome];
  if (!Desenho) throw new Error(`cenário desconhecido: "${nome}"`);
  return (
    <g>
      <Desenho quadro={quadro} noite={noite} />
    </g>
  );
};
