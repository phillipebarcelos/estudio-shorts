import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { carregarEpisodio } from "./carregar";
import { gerarBoletim, type Item, type MedicaoSom } from "../src/verificacao/boletim";
import { caminhoDoMix, medirSomDoEpisodio } from "./audio/mixar";

const ICONE = { ok: "OK", falhou: "FALHOU", aviso: "AVISO" } as const;

export function boletimEmMarkdown(numero: string, itens: Item[]): string {
  const linhas = itens.map((i) =>
    `| ${i.criterio} | ${i.valor} | ${i.alvo} | ${ICONE[i.situacao]} | ${i.situacao === "ok" ? "" : (i.dica ?? "")} |`);
  const falhas = itens.filter((i) => i.situacao === "falhou").length;
  return [
    `# Boletim ${numero}`, "",
    falhas ? `**${falhas} critério(s) obrigatório(s) falharam.**` : "**Todos os critérios medidos passaram.**", "",
    "| Critério | Valor | Alvo | Situação | Dica |", "|---|---|---|---|---|", ...linhas, "",
  ].join("\n");
}

function principal(): number {
  const numero = process.argv.slice(2).find((a) => !a.startsWith("--"));
  if (!numero) { console.error("uso: npm run verificar -- EP001"); return 2; }
  let som: MedicaoSom | undefined;
  if (process.argv.includes("--video")) {
    som = medirSomDoEpisodio(numero);
    if (!som) { console.error(`${caminhoDoMix(numero)} não encontrado: rode npm run mix -- ${numero}`); return 2; }
  }
  const itens = gerarBoletim(carregarEpisodio(numero), som);
  const md = boletimEmMarkdown(numero, itens);
  writeFileSync(join(process.cwd(), "episodios", numero, "boletim.md"), md);
  for (const i of itens) console.log(`[${ICONE[i.situacao].padEnd(6)}] ${i.criterio}: ${i.valor} (alvo ${i.alvo})${i.situacao === "ok" ? "" : ` - ${i.dica ?? ""}`}`);
  const falhas = itens.filter((i) => i.situacao === "falhou").length;
  console.log(falhas ? `\n${falhas} critério(s) falharam.` : som ? "\nTudo certo." : "\nTudo certo (som não medido: use --video).");
  return falhas ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(principal());
