import type { Personagem } from "../motor/tipos";

export type FichaPersonagem = { expressoes: string[]; poses: string[]; variantes: string[]; alturaCabeca: number; alturaCorpo: number };

const EXPRESSOES = ["feliz", "curiosa", "determinada", "assustada", "confusa", "brava", "vidrada", "cansada"];
const POSES = ["solto", "cima", "cruzados", "celular", "apontando", "maos-na-cintura"];
const VARIANTES = ["normal", "congelado", "gigante", "miniatura", "pintado"];

function ficha(alturaCabeca: number, alturaCorpo: number): FichaPersonagem {
  return { expressoes: [...EXPRESSOES], poses: [...POSES], variantes: [...VARIANTES], alturaCabeca, alturaCorpo };
}

export const BIBLIOTECA: {
  personagens: Record<Personagem, FichaPersonagem>;
  cenarios: string[];
  objetos: string[];
} = {
  personagens: {
    // medidas do desenho no mundo (src/personagens/<quem>.ts), pés em y=0; test/biblioteca.test.tsx confere
    mae: ficha(239, 606),
    filho: ficha(208, 480),
    pai: ficha(205, 610),
    vo: ficha(219, 543),
    leo: ficha(155, 316),
  },
  cenarios: ["casa", "rua", "praca"],
  objetos: ["celular", "controle", "bolo", "placa", "relogio"],
};
