import type { FichaVisual } from "./Personagem";

// Caio, 10 anos: boné vermelho, camiseta azul, bermuda e tênis.
export const FILHO: FichaVisual = {
  nome: "Filho",
  cores: {
    pele: "#E8B48A", camisa: "#3FA7F5", manga: "#3FA7F5", calca: "#2F3E6B", canela: "#E8B48A", sapato: "#F4F4F4",
    cabelo: "#3A2418", acessorio: "#E23B3B",
  },
  acessorios: ["bone"],
  corpo: { perna: 130, pernaLargura: 56, tronco: [140, 150], cabeca: [170, 158], braco: 0.8 },
  alturaCabeca: 202, // do topo do boné ao queixo
  alturaCorpo: 476,
};
