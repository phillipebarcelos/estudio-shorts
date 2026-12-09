// coletor.js da skill pesquisar-formato, rodado fora do navegador (vm + fetch falso).
import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";

const CODIGO = readFileSync(join(process.cwd(), ".claude", "skills", "pesquisar-formato", "coletor.js"), "utf8");

type Coletor = {
  iniciar(op: object): string; resumo(): Record<string, unknown>; tabela(): Record<string, unknown>[]; markdown(): string;
  numero(t: unknown): number | null; extrairJson(html: string, nome: string): unknown;
  lerBusca(d: unknown): { id: string; titulo: string; viewsBusca: number | null }[]; lerShort(html: string): Record<string, unknown>; lerCanal(html: string): number | null;
};

function carregar(paginas: Record<string, string> = {}, logado?: boolean) {
  const pedidos: string[] = [];
  const ctx: Record<string, unknown> = {
    setTimeout, Promise, URL, Date, JSON, Math, Object, Array, String, Number, Set, RegExp, Error,
    fetch: async (url: string) => {
      pedidos.push(url);
      const corpo = paginas[url];
      return { ok: corpo !== undefined, status: corpo === undefined ? 404 : 200, text: async () => corpo ?? "" };
    },
  };
  if (logado !== undefined) ctx.ytcfg = { get: (k: string) => (k === "LOGGED_IN" ? logado : undefined) };
  ctx.window = ctx;
  createContext(ctx);
  runInContext(CODIGO, ctx);
  return { c: ctx.__coletor as Coletor, ctx, pedidos };
}

const pagina = (vars: Record<string, unknown>) =>
  `<html><script>${Object.entries(vars).map(([k, v]) => `var ${k} = ${JSON.stringify(v)};`).join("</script><script>")}</script></html>`;

const diasAtras = (d: number) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10);

const BUSCA = pagina({
  ytInitialData: {
    contents: { sectionListRenderer: { contents: [{ itemSectionRenderer: { contents: [
      { videoRenderer: { videoId: "aaa", title: { runs: [{ text: "Na minha cidade, quem {pisca} some" }] }, viewCountText: { simpleText: "922 mil visualizações" } } },
      { reelItemRenderer: { videoId: "bbb", headline: { simpleText: "Nessa cidade o chão vira lava" }, viewCountText: { simpleText: "154 mil visualizações" } } },
      { shortsLockupViewModel: { onTap: { innertubeCommand: { reelWatchEndpoint: { videoId: "ccc" } } },
        overlayMetadata: { primaryText: { content: "Vídeo pequeno" }, secondaryText: { content: "1,2 mil visualizações" } } } },
      { reelItemRenderer: { videoId: "ddd", headline: { simpleText: "Antigo" }, viewCountText: { simpleText: "2,5 mi de visualizações" } } },
    ] } }] } },
  },
});

const short = (id: string, canal: string, url: string, views: string, data: string) => pagina({
  ytInitialPlayerResponse: {
    videoDetails: { videoId: id, title: `título ${id}`, author: canal, viewCount: views },
    microformat: { playerMicroformatRenderer: { ownerChannelName: canal, ownerProfileUrl: url, publishDate: data } },
  },
});

const canal = (texto: string, formato: "antigo" | "novo") => pagina({
  ytInitialData: formato === "antigo"
    ? { header: { c4TabbedHeaderRenderer: { subscriberCountText: { simpleText: texto } } } }
    : { header: { pageHeaderRenderer: { content: { pageHeaderViewModel: { metadata: { contentMetadataViewModel: { metadataRows: [
      { metadataParts: [{ text: { content: "@canal" } }] }, { metadataParts: [{ text: { content: texto } }, { text: { content: "120 vídeos" } }] },
    ] } } } } } } },
});

describe("leitura", () => {
  const { c } = carregar();

  test("números em pt-BR e en", () => {
    expect(c.numero("922 mil visualizações")).toBe(922000);
    expect(c.numero("7,6 mil inscritos")).toBe(7600);
    expect(c.numero("1,2 mi de inscritos")).toBe(1200000);
    expect(c.numero("3.6M views")).toBe(3600000);
    expect(c.numero("125 inscritos")).toBe(125);
    expect(c.numero("1.234 visualizações")).toBe(1234);
    expect(c.numero("Sem visualizações")).toBeNull();
  });

  test("ytInitialData com chaves dentro de textos", () => {
    const d = c.extrairJson(BUSCA, "ytInitialData") as object;
    expect(d).toBeTruthy();
    expect(c.lerBusca(d).map((v) => v.id)).toEqual(["aaa", "bbb", "ccc", "ddd"]);
    expect(c.lerBusca(d)[0]).toMatchObject({ titulo: "Na minha cidade, quem {pisca} some", viewsBusca: 922000 });
  });

  test("short: canal, url do canal, views exatas e data", () => {
    expect(c.lerShort(short("aaa", "Canal A", "http://www.youtube.com/@canala", "922345", "2026-12-05"))).toMatchObject(
      { canal: "Canal A", urlCanal: "http://www.youtube.com/@canala", views: 922345, publicado: "2026-12-05" });
  });

  test("inscritos no cabeçalho antigo e no novo", () => {
    expect(c.lerCanal(canal("7,6 mil inscritos", "antigo"))).toBe(7600);
    expect(c.lerCanal(canal("125 inscritos", "novo"))).toBe(125);
  });
});

describe("coleta em segundo plano", () => {
  const sp = "&sp=EgIYAQ%253D%253D";
  const paginas = {
    [`/results?search_query=na%20minha%20cidade${sp}`]: BUSCA,
    "/shorts/aaa": short("aaa", "Canal A", "http://www.youtube.com/@canala", "922000", diasAtras(4)),
    "/shorts/bbb": short("bbb", "Canal B", "https://www.youtube.com/@canalb", "154000", diasAtras(3)),
    "/shorts/ddd": short("ddd", "Canal D", "https://www.youtube.com/@canald", "2500000", diasAtras(60)),
    "/@canala": canal("7,6 mil inscritos", "antigo"),
    "/@canalb": canal("9,3 mil inscritos", "novo"),
  };

  test("busca com filtro de Shorts, /shorts e canal; múltiplo = views ÷ inscritos; nunca /watch", async () => {
    const { c, ctx, pedidos } = carregar(paginas, true);
    expect(c.iniciar({ buscas: ["na minha cidade"], pausaMs: 0 })).toMatch(/iniciada/);
    expect((ctx.__pesq as { estado: string }).estado).toBe("rodando");
    for (let i = 0; i < 100 && c.resumo().estado === "rodando"; i++) await new Promise((r) => setTimeout(r, 5));
    expect(c.resumo()).toMatchObject({ estado: "pronto", logado: true, buscas: "1/1", videos: 4, descartados: 2, comMultiplo: 2 });

    const t = c.tabela();
    expect(t.map((l) => l.canal)).toEqual(["Canal A", "Canal B"]);
    expect(t[0]).toMatchObject({ views: 922000, inscritos: 7600, multiplo: 121.3, dias: 4, url: "https://www.youtube.com/shorts/aaa" });
    expect(t[1]).toMatchObject({ inscritos: 9300, multiplo: 16.6 });

    // ccc tem poucas views (nem abre o /shorts); ddd tem mais de 21 dias (não abre o canal)
    expect(pedidos).not.toContain("/shorts/ccc");
    expect(pedidos).not.toContain("/@canald");
    expect(pedidos.some((p) => p.includes("/watch"))).toBe(false);
    expect(pedidos[0]).toContain(sp);

    const md = c.markdown();
    expect(md).toContain("| Views | Idade | Canal (inscritos) | Múltiplo |");
    expect(md).toContain("| 922 mil | 4 d | Canal A (7,6 mil) | ~121× |");
  });

  test("sem buscas não inicia; logado vem do HTML quando a página não diz", async () => {
    const { c } = carregar(paginas);
    expect(c.iniciar({ buscas: [] })).toMatch(/ao menos uma busca/);
    const html = { ...paginas, [`/results?search_query=x${sp}`]: BUSCA.replace("<html>", '<html>"LOGGED_IN":false') };
    const r = carregar(html);
    r.c.iniciar({ buscas: ["x"], pausaMs: 0 });
    for (let i = 0; i < 100 && r.c.resumo().estado === "rodando"; i++) await new Promise((res) => setTimeout(res, 5));
    expect(r.c.resumo().logado).toBe(false);
  });
});
