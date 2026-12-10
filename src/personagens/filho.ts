import type { FichaVisual } from "./ficha";

// Caio, 10 anos (o avatar do canal): boné vermelho virado para trás, moletom amarelo, bermuda jeans e tênis azul.
export const FILHO: FichaVisual = {
  nome: "Caio",
  cores: {
    pele: "#F5C9A0", cabelo: "#6B3E1F", iris: "#7A4A26",
    roupa: "#FFD60A", detalhe: "#FFFFFF", manga: "#FFD60A", baixo: "#3B7DD8", sapato: "#1D63FF", meia: "#FFFFFF",
    acessorio: "#FF3B30",
  },
  cabelo: "bone", roupa: "moletom", manga: "longa", baixo: "bermuda", pes: "tenis",
  extras: [],
  rosto: {},
  corpo: { perna: 310, tronco: [300, 260], cabeca: 300, braco: [120, 112], escala: 0.47 },
  alturaCabeca: 208, // topo do cabelo/boné → queixo
  alturaCorpo: 480, // pés → topo do cabelo/boné
};
