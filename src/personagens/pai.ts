import type { FichaVisual } from "./ficha";

// Seu Kubo: têmporas grisalhas, óculos, bigodão, olhar de sono, polo verde, bermuda cáqui com cinto,
// relógio e meia com sandália.
export const PAI: FichaVisual = {
  nome: "Seu Kubo",
  cores: {
    pele: "#E8B48A", cabelo: "#2B2B33", grisalho: "#B9BEC7", iris: "#4A3020",
    roupa: "#10B981", detalhe: "#34D399", manga: "#10B981", baixo: "#CDB88C", sapato: "#7A4E2A", meia: "#FFFFFF",
    acessorio: "#5B3A1E",
  },
  cabelo: "social", roupa: "polo", manga: "curta", baixo: "bermuda-cinto", pes: "sandalia-meia",
  extras: ["relogio"],
  rosto: { oculos: "retangular", bigode: true, palpebraBase: 0.3 },
  corpo: { perna: 300, tronco: [340, 330], cabeca: 300, braco: [140, 128], escala: 0.635 },
  alturaCabeca: 205, // topo do cabelo/boné → queixo
  alturaCorpo: 610, // pés → topo do cabelo/boné
};
