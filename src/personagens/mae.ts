import type { FichaVisual } from "./Personagem";

// Dona Neide: a mãe do spike, mesmas cores e proporções (pés em y=0).
export const MAE: FichaVisual = {
  nome: "Mãe",
  cores: { pele: "#F2C29B", camisa: "#E84A5F", manga: "#E84A5F", calca: "#3B5BA9", cabelo: "#5A3825" },
  acessorios: ["coque"],
  corpo: { perna: 182, pernaLargura: 70, tronco: [170, 190], cabeca: [184, 172], braco: 1 },
  alturaCabeca: 240, // do topo do coque ao queixo
  alturaCorpo: 606, // dos pés ao topo do coque
};
