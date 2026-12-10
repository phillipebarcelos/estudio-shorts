import type { FichaVisual } from "./ficha";

// Dona Kátia: coque com presilha roxa, brincos, vestido roxo florido com avental lilás e chinelo.
export const MAE: FichaVisual = {
  nome: "Dona Kátia",
  cores: {
    pele: "#F2C29B", cabelo: "#5A3420", iris: "#6B4226",
    roupa: "#8B5CF6", detalhe: "#DCCBFF", manga: "#8B5CF6", baixo: "#8B5CF6", sapato: "#7C4DEB",
    acessorio: "#6D3FD8", labios: "#C2366B",
  },
  cabelo: "coque", roupa: "vestido", manga: "bufante", baixo: "saia", pes: "chinelo",
  extras: ["brinco", "avental"],
  rosto: { cilios: true },
  corpo: { perna: 300, tronco: [300, 330], cabeca: 290, braco: [130, 122], escala: 0.575 },
  alturaCabeca: 239, // topo do cabelo/boné → queixo
  alturaCorpo: 606, // pés → topo do cabelo/boné
};
