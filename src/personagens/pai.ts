import type { FichaVisual } from "./Personagem";

// Seu Zé: bigode, regata branca, bermuda e chinelo.
export const PAI: FichaVisual = {
  nome: "Pai",
  cores: {
    pele: "#D9A27A", camisa: "#F4F4F4", manga: "#D9A27A", calca: "#5C7A3A", canela: "#D9A27A", sapato: "#2BB24C",
    cabelo: "#2B1D14",
  },
  acessorios: ["bigode", "regata", "chinelo"],
  corpo: { perna: 200, pernaLargura: 78, tronco: [200, 210], cabeca: [190, 176], braco: 1.08 },
  alturaCabeca: 206, // do topo do cabelo ao queixo
  alturaCorpo: 610,
};
