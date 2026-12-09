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
    mae: ficha(240, 535),
    // provisório — Task 6 mede
    filho: ficha(192, 428), // ~0.8x
    pai: ficha(252, 562), // ~1.05x
    vo: ficha(228, 508), // ~0.95x
  },
  cenarios: ["casa", "rua", "praca"],
  objetos: ["celular", "controle", "bolo", "placa", "relogio"],
};
