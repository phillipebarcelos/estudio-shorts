import { existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { arquivosDoEpisodio } from "./carregar";

// Episódios prontos para o Remotion: os que têm os três JSON e já têm linha.json (voz gerada).
function prontos(raiz: string): string[] {
  const dir = join(raiz, "episodios");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => !n.startsWith("_") && statSync(join(dir, n)).isDirectory())
    .filter((n) => Object.values(arquivosDoEpisodio(n, raiz)).every((c) => existsSync(c)))
    .sort();
}

// Gera o conteúdo de src/episodios.gerado.ts: imports estáticos dos JSON (o bundle do Remotion não lê disco).
export function indexarEpisodios(raiz = process.cwd()): string {
  const eps = prontos(raiz);
  const id = (n: string) => n.replace(/[^A-Za-z0-9]/g, "_");
  const imports = eps.flatMap((n) => [
    `import ${id(n)}_meta from "../episodios/${n}/episodio.json";`,
    `import ${id(n)}_roteiro from "../episodios/${n}/roteiro.json";`,
    `import ${id(n)}_planos from "../episodios/${n}/planos.json";`,
    `import ${id(n)}_linha from "../public/episodios/${n}/linha.json";`,
  ]);
  const itens = eps.map(
    (n) => `  { meta: ${id(n)}_meta, roteiro: ${id(n)}_roteiro, planos: ${id(n)}_planos, linha: ${id(n)}_linha } as unknown as Episodio,`,
  );
  return [
    "// Gerado por ferramentas/indexar.ts (npm run indexar). Não editar à mão.",
    'import type { Episodio } from "./motor/tipos";',
    ...imports,
    "",
    `export const EPISODIOS: Episodio[] = [${itens.length ? `\n${itens.join("\n")}\n` : ""}];`,
    "",
  ].join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const raiz = process.cwd();
  const destino = join(raiz, "src", "episodios.gerado.ts");
  writeFileSync(destino, indexarEpisodios(raiz));
  console.log(`${destino} atualizado`);
}
