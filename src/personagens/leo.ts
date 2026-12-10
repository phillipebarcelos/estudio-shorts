import type { FichaVisual } from "./ficha";

// Leo, o irmãozinho: cabelo bagunçado, chupeta azul, camiseta listrada verde-água, shortinho e sapatinho.
export const LEO: FichaVisual = {
  nome: "Leo",
  cores: {
    pele: "#F7CFAE", cabelo: "#7A4A26", iris: "#7A4A26",
    roupa: "#14B8A6", detalhe: "#0D8F84", manga: "#14B8A6", baixo: "#DDEBFF", sapato: "#FF3B30", meia: "#FFFFFF",
    acessorio: "#1D63FF",
  },
  cabelo: "baguncado", roupa: "listrada", manga: "curta", baixo: "short", pes: "sapatinho",
  extras: [],
  rosto: { chupeta: true, olhos: 1.12 },
  corpo: { perna: 150, tronco: [250, 200], cabeca: 280, braco: [80, 74], escala: 0.45 },
  alturaCabeca: 155, // topo do cabelo/boné → queixo
  alturaCorpo: 316, // pés → topo do cabelo/boné
};
