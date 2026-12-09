// Gerado por ferramentas/indexar.ts (npm run indexar). Não editar à mão.
import type { Episodio } from "./motor/tipos";
import EP000_meta from "../episodios/EP000/episodio.json";
import EP000_roteiro from "../episodios/EP000/roteiro.json";
import EP000_planos from "../episodios/EP000/planos.json";
import EP000_linha from "../public/episodios/EP000/linha.json";

export const EPISODIOS: Episodio[] = [
  { meta: EP000_meta, roteiro: EP000_roteiro, planos: EP000_planos, linha: EP000_linha } as unknown as Episodio,
];
