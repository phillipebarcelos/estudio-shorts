import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Episodio, EpisodioMeta, Linha, PlanosArquivo, Roteiro } from "../src/motor/tipos";

// Onde ficam os arquivos de um episódio: os escritos pelas skills em episodios/<n>/ e a linha do tempo
// gerada pela voz em public/episodios/<n>/ (junto dos wav, para o Remotion servir).
export function arquivosDoEpisodio(numero: string, raiz = process.cwd()) {
  const dir = join(raiz, "episodios", numero);
  return {
    meta: join(dir, "episodio.json"),
    roteiro: join(dir, "roteiro.json"),
    planos: join(dir, "planos.json"),
    linha: join(raiz, "public", "episodios", numero, "linha.json"),
  };
}

function lerJson<T>(caminho: string, falta: string): T {
  if (!existsSync(caminho)) throw new Error(`${caminho} não encontrado: ${falta}`);
  return JSON.parse(readFileSync(caminho, "utf8")) as T;
}

export function carregarEpisodio(numero: string, raiz = process.cwd()): Episodio {
  const a = arquivosDoEpisodio(numero, raiz);
  return {
    meta: lerJson<EpisodioMeta>(a.meta, `o episódio ${numero} não existe`),
    roteiro: lerJson<Roteiro>(a.roteiro, `falta escrever o roteiro do ${numero}`),
    planos: lerJson<PlanosArquivo>(a.planos, `falta decupar os planos do ${numero}`),
    linha: lerJson<Linha>(a.linha, `falta gerar a voz do ${numero} (linha.json)`),
  };
}
