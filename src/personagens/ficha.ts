import type { Penteado } from "./Cabelo";

// Ficha visual de um personagem no estilo "Os Kubo". O desenho é feito em "unidades do desenho"
// (cabeça de ~300 de largura, pés em y=0) e reduzido por corpo.escala para o mundo.
export type Roupa = "moletom" | "vestido" | "polo" | "cardiga" | "listrada";
export type Manga = "longa" | "curta" | "bufante";
export type Baixo = "bermuda" | "bermuda-cinto" | "saia" | "saia-longa" | "short";
export type Pes = "tenis" | "chinelo" | "sandalia-meia" | "sapatilha" | "sapatinho";
export type Extra = "brinco" | "avental" | "relogio" | "colar";

export interface Cores {
  pele: string;
  cabelo: string;
  sobrancelha?: string; // padrão: cor do cabelo
  iris: string;
  roupa: string; // peça de cima
  detalhe: string; // gola, avental, blusa por baixo, listras
  manga: string;
  baixo: string; // bermuda, saia
  sapato: string;
  meia?: string;
  acessorio: string; // boné, presilha e brinco, chupeta, cinto
  grisalho?: string; // têmporas
  labios?: string;
}

export interface RostoFicha {
  cilios?: boolean;
  oculos?: "retangular" | "redondo";
  corOculos?: string;
  bigode?: boolean; // na cor do cabelo
  rugas?: boolean;
  chupeta?: boolean; // na cor do acessório
  olhos?: number;
  palpebraBase?: number;
}

export interface FichaVisual {
  nome: string; // nome na tela
  cores: Cores;
  cabelo: Penteado;
  roupa: Roupa;
  manga: Manga;
  baixo: Baixo;
  pes: Pes;
  extras: Extra[];
  rosto: RostoFicha;
  // perna: quadril → chão; tronco: [largura, altura]; cabeca: largura (altura = 0,96 × largura);
  // braco: [braço, antebraço]; escala: unidades do desenho → mundo
  corpo: { perna: number; tronco: [number, number]; cabeca: number; braco: [number, number]; escala: number };
  alturaCabeca: number; // topo do cabelo/boné → queixo, no mundo
  alturaCorpo: number; // pés → topo do cabelo/boné, no mundo
}
