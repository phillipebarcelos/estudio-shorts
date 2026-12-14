import { afterEach, describe, expect, test } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { indexarEpisodios } from "../ferramentas/indexar";
import { carregarEpisodio } from "../ferramentas/carregar";
import { episodioMinimo } from "./fixtures/episodio-minimo";
import { validarEpisodio } from "../src/motor/validar";
import { duracaoEmQuadros } from "../src/motor/linhaDoTempo";

const pastas: string[] = [];
afterEach(() => {
  while (pastas.length) rmSync(pastas.pop()!, { recursive: true, force: true });
});

// Cria uma raiz de projeto temporária com os episódios pedidos; os de `comLinha` ganham public/episodios/<n>/linha.json.
function raizCom(episodios: string[], comLinha: string[]): string {
  const raiz = mkdtempSync(join(tmpdir(), "estudio-"));
  pastas.push(raiz);
  const ep = episodioMinimo();
  for (const n of episodios) {
    const dir = join(raiz, "episodios", n);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "episodio.json"), JSON.stringify({ ...ep.meta, numero: n }));
    writeFileSync(join(dir, "roteiro.json"), JSON.stringify(ep.roteiro));
    writeFileSync(join(dir, "planos.json"), JSON.stringify(ep.planos));
  }
  for (const n of comLinha) {
    const dir = join(raiz, "public", "episodios", n);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "linha.json"), JSON.stringify(ep.linha));
  }
  return raiz;
}

describe("indexarEpisodios", () => {
  test("importa só os episódios que já têm linha.json", () => {
    const codigo = indexarEpisodios(raizCom(["EP000", "EP001"], ["EP000"]));
    expect(codigo).toContain('"../episodios/EP000/roteiro.json"');
    expect(codigo).toContain('"../episodios/EP000/planos.json"');
    expect(codigo).toContain('"../episodios/EP000/episodio.json"');
    expect(codigo).toContain('"../public/episodios/EP000/linha.json"');
    expect(codigo).not.toContain("EP001");
    expect(codigo).toContain("export const EPISODIOS");
  });

  test("sem nenhum episódio com linha.json, a lista sai vazia", () => {
    const codigo = indexarEpisodios(raizCom(["EP001"], []));
    expect(codigo).not.toContain(".json");
    expect(codigo).not.toContain("EP001");
    expect(codigo).toMatch(/EPISODIOS: Episodio\[\] = \[\s*\]/);
  });

  test("ordena os episódios pelo número", () => {
    const codigo = indexarEpisodios(raizCom(["EP002", "EP000"], ["EP002", "EP000"]));
    expect(codigo.indexOf("EP000/roteiro")).toBeLessThan(codigo.indexOf("EP002/roteiro"));
  });
});

describe("carregarEpisodio", () => {
  test("junta episodio.json, roteiro.json, planos.json e a linha.json de public/", () => {
    const raiz = raizCom(["EP000"], ["EP000"]);
    const ep = carregarEpisodio("EP000", raiz);
    const min = episodioMinimo();
    expect(ep.meta.numero).toBe("EP000");
    expect(ep.roteiro).toEqual(min.roteiro);
    expect(ep.planos).toEqual(min.planos);
    expect(ep.linha).toEqual(min.linha);
  });

  test("sem linha.json, falha dizendo que falta gerar a voz", () => {
    const raiz = raizCom(["EP001"], []);
    expect(() => carregarEpisodio("EP001", raiz)).toThrow(/linha\.json/);
  });
});

describe("EP000 (episódio-exemplo)", () => {
  const raiz = join(__dirname, "..");
  const ep = carregarEpisodio("EP000", raiz);

  test("passa na validação e dura 45–55 s", () => {
    expect(validarEpisodio(ep)).toEqual([]);
    const s = duracaoEmQuadros(ep.linha) / 60;
    expect(s).toBeGreaterThanOrEqual(45);
    expect(s).toBeLessThanOrEqual(55);
  });

  test("a linha.json de public/ é a da voz de rascunho: mesmas falas do roteiro, wav em voz/, tempos crescentes", () => {
    expect(ep.linha.falas.map((f) => [f.id, f.quem, f.texto])).toEqual(ep.roteiro.falas.map((f) => [f.id, f.quem, f.texto]));
    for (const f of ep.linha.falas) {
      expect(f.arquivo).toBe(`voz/${f.id}.wav`);
      expect(f.palavras.length).toBe(f.texto.trim().split(/\s+/).length);
    }
    ep.linha.falas.forEach((f, i) => i > 0 && expect(f.inicio).toBeGreaterThan(ep.linha.falas[i - 1].inicio + ep.linha.falas[i - 1].duracao));
  });

  test("usa pelo menos 4 tipos de ação; os episódios juntos usam todos; volta ao plano de abertura", () => {
    const tiposDe = (e: typeof ep) => new Set(e.planos.planos.flatMap((p) => (p.acoes ?? []).map((a) => a.tipo)));
    expect(tiposDe(ep).size).toBeGreaterThanOrEqual(4);
    const todos = new Set(["EP000", "EP001"].flatMap((n) => [...tiposDe(carregarEpisodio(n, raiz))]));
    expect([...todos].sort()).toEqual(["andar", "cair", "entrar", "girar", "pular", "sair", "transformar", "tremer"]);
    const { em: _a, ...primeiro } = ep.planos.planos[0];
    const { em: _b, ...ultimo } = ep.planos.planos[ep.planos.planos.length - 1];
    expect(ultimo).toEqual(primeiro);
  });

  test("o src/episodios.gerado.ts commitado está em dia", () => {
    expect(readFileSync(join(raiz, "src", "episodios.gerado.ts"), "utf8").replace(/\r\n/g, "\n")).toBe(indexarEpisodios(raiz));
  });
});
