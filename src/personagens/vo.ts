import type { FichaVisual } from "./ficha";

// Vó Dita: cabelo branco fofo, óculos redondos, colar de pérolas, casaquinho rosa, saia longa e sapatilha.
export const VO: FichaVisual = {
  nome: "Vó Dita",
  cores: {
    pele: "#F0C8A8", cabelo: "#F2F2F5", sobrancelha: "#C9CDD4", iris: "#5C7A99",
    roupa: "#F472B6", detalhe: "#FFFFFF", manga: "#F472B6", baixo: "#1F3A8A", sapato: "#7A1F3D",
    acessorio: "#F472B6",
  },
  cabelo: "branco", roupa: "cardiga", manga: "longa", baixo: "saia-longa", pes: "sapatilha",
  extras: ["colar"],
  rosto: { oculos: "redondo", rugas: true },
  corpo: { perna: 260, tronco: [300, 300], cabeca: 290, braco: [125, 115], escala: 0.57 },
  alturaCabeca: 219, // topo do cabelo/boné → queixo
  alturaCorpo: 543, // pés → topo do cabelo/boné
};
