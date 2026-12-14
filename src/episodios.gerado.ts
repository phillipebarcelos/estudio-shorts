// Gerado por ferramentas/indexar.ts (npm run indexar). Não editar à mão.
import type { Episodio } from "./motor/tipos";
import EP000_meta from "../episodios/EP000/episodio.json";
import EP000_roteiro from "../episodios/EP000/roteiro.json";
import EP000_planos from "../episodios/EP000/planos.json";
import EP000_linha from "../public/episodios/EP000/linha.json";
import EP001_meta from "../episodios/EP001/episodio.json";
import EP001_roteiro from "../episodios/EP001/roteiro.json";
import EP001_planos from "../episodios/EP001/planos.json";
import EP001_linha from "../public/episodios/EP001/linha.json";
import EP002_meta from "../episodios/EP002/episodio.json";
import EP002_roteiro from "../episodios/EP002/roteiro.json";
import EP002_planos from "../episodios/EP002/planos.json";
import EP002_linha from "../public/episodios/EP002/linha.json";

export const EPISODIOS: Episodio[] = [
  { meta: EP000_meta, roteiro: EP000_roteiro, planos: EP000_planos, linha: EP000_linha } as unknown as Episodio,
  { meta: EP001_meta, roteiro: EP001_roteiro, planos: EP001_planos, linha: EP001_linha } as unknown as Episodio,
  { meta: EP002_meta, roteiro: EP002_roteiro, planos: EP002_planos, linha: EP002_linha } as unknown as Episodio,
];
