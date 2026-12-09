import type { FichaVisual } from "./Personagem";

// Vó Dita: cabelo branco, óculos, casaquinho lilás e saia.
export const VO: FichaVisual = {
  nome: "Vó",
  cores: {
    pele: "#EFC6A6", camisa: "#9B6BC4", manga: "#9B6BC4", calca: "#5E4A8A", sapato: "#6B3E26",
    cabelo: "#EDEDED", sobrancelha: "#BDBDBD",
  },
  acessorios: ["oculos", "cabelo-branco"],
  corpo: { perna: 160, pernaLargura: 70, tronco: [168, 180], cabeca: [180, 168], braco: 0.95 },
  alturaCabeca: 208, // do topo do cabelo ao queixo
  alturaCorpo: 542,
};
