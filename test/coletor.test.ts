// coletor.js da skill pesquisar-formato, rodado fora do navegador (vm + fetch falso).
import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";

const CODIGO = readFileSync(join(process.cwd(), ".claude", "skills", "pesquisar-formato", "coletor.js"), "utf8");

type Coletor = {
  iniciar(op: object): string; parar(): string; resumo(): Record<string, unknown>; tabela(): Record<string, unknown>[]; markdown(): string;
  numero(t: unknown): number | null; extrairJson(html: string, nome: string): unknown;
  FILTRO_SHORTS: string; FILTRO_RESERVA: string;
  lerBusca(d: unknown): { id: string; titulo: string; viewsBusca: number | null }[]; lerShort(html: string): Record<string, unknown>; lerCanal(html: string): number | null;
};

type Resposta = { ok: boolean; status: number; redirected?: boolean; url?: string; type?: string; text: () => Promise<string> };
function carregar(paginas: Record<string, string | Resposta> = {}, logado?: boolean) {
  const pedidos: string[] = [];
  const opcoesFetch: { redirect?: string }[] = [];
  const ctx: Record<string, unknown> = {
    setTimeout, Promise, URL, Date, JSON, Math, Object, Array, String, Number, Set, RegExp, Error,
    fetch: async (url: string, op: { redirect?: string }) => {
      pedidos.push(url);
      opcoesFetch.push(op);
      const corpo = paginas[url];
      if (corpo !== undefined && typeof corpo !== "string") return corpo;
      return { ok: corpo !== undefined, status: corpo === undefined ? 404 : 200, url, text: async () => corpo ?? "" };
    },
  };
  if (logado !== undefined) ctx.ytcfg = { get: (k: string) => (k === "LOGGED_IN" ? logado : undefined) };
  ctx.window = ctx;
  createContext(ctx);
  runInContext(CODIGO, ctx);
  return { c: ctx.__coletor as Coletor, ctx, pedidos, opcoesFetch };
}

const pagina = (vars: Record<string, unknown>) =>
  `<html><script>${Object.entries(vars).map(([k, v]) => `var ${k} = ${JSON.stringify(v)};`).join("</script><script>")}</script></html>`;

const diasAtras = (d: number) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10);

const BUSCA = pagina({
  ytInitialData: {
    contents: { sectionListRenderer: { contents: [{ itemSectionRenderer: { contents: [
      { videoRenderer: { videoId: "aaa", title: { runs: [{ text: "Na minha cidade, quem {pisca} some" }] }, viewCountText: { simpleText: "922 mil visualizações" },
        navigationEndpoint: { commandMetadata: { webCommandMetadata: { url: "/shorts/aaa" } }, reelWatchEndpoint: { videoId: "aaa" } } } },
      { videoRenderer: { videoId: "lll", title: { runs: [{ text: "Vídeo longo" }] }, viewCountText: { simpleText: "5 milhões de visualizações" },
        navigationEndpoint: { commandMetadata: { webCommandMetadata: { url: "/watch?v=lll" } }, watchEndpoint: { videoId: "lll" } } } },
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
    expect(c.numero("5 milhões")).toBe(5000000);
    expect(c.numero("1 milhão de visualizações")).toBe(1000000);
    expect(c.numero("1,5 milhão de inscritos")).toBe(1500000);
    expect(c.numero("2 mil")).toBe(2000);
  });

  test("filtro de tipo Shorts (EgIQCQ==) com o de duração (EgIYAQ==) só como reserva", () => {
    expect(c.FILTRO_SHORTS).toBe("EgIQCQ%253D%253D");
    expect(c.FILTRO_RESERVA).toBe("EgIYAQ%253D%253D");
  });

  test("ytInitialData com chaves dentro de textos; videoRenderer de vídeo longo (/watch) é descartado", () => {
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
  const sp = "&sp=EgIQCQ%253D%253D";
  const paginas = {
    [`/results?search_query=na%20minha%20cidade${sp}`]: BUSCA,
    "/shorts/aaa": short("aaa", "Canal A", "http://www.youtube.com/@canala", "922000", diasAtras(4)),
    "/shorts/bbb": short("bbb", "Canal B", "https://www.youtube.com/@canalb", "154000", diasAtras(3)),
    "/shorts/ddd": short("ddd", "Canal D", "https://www.youtube.com/@canald", "2500000", diasAtras(60)),
    "/@canala": canal("7,6 mil inscritos", "antigo"),
    "/@canalb": canal("9,3 mil inscritos", "novo"),
  };

  test("busca com filtro de Shorts, /shorts e canal; múltiplo = views ÷ inscritos; nunca /watch", async () => {
    const { c, ctx, pedidos, opcoesFetch } = carregar(paginas, true);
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
    expect(pedidos).not.toContain("/shorts/lll"); // vídeo longo nem entra na lista
    expect(opcoesFetch.every((o) => o.redirect === "manual")).toBe(true);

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

  const esperarFim = async (c: Coletor) => { for (let i = 0; i < 200 && c.resumo().estado === "rodando"; i++) await new Promise((r) => setTimeout(r, 5)); };

  test("/shorts que redireciona para /watch é rejeitado como \"não é Short\"", async () => {
    const paraWatch = (id: string): Resposta => ({ ok: true, status: 200, redirected: true, url: `https://www.youtube.com/watch?v=${id}`, text: async () => "" });
    const opaco: Resposta = { ok: false, status: 0, type: "opaqueredirect", url: "", text: async () => "" };
    const { c, ctx } = carregar({ ...paginas, "/shorts/aaa": paraWatch("aaa"), "/shorts/bbb": opaco });
    c.iniciar({ buscas: ["na minha cidade"], pausaMs: 0 });
    await esperarFim(c);
    const videos = (ctx.__pesq as { videos: Record<string, { descartado?: string }> }).videos;
    expect(videos.aaa.descartado).toBe("não é Short");
    expect(videos.bbb.descartado).toBe("não é Short");
    expect(c.tabela()).toEqual([]);
  });

  test("para sozinha com HTTP 429", async () => {
    const r429: Resposta = { ok: false, status: 429, url: "", text: async () => "" };
    const { c, pedidos } = carregar({ ...paginas, "/shorts/aaa": r429 });
    c.iniciar({ buscas: ["na minha cidade"], pausaMs: 0 });
    await esperarFim(c);
    expect(c.resumo()).toMatchObject({ estado: "parado", motivoParada: "HTTP 429 (muitas requisições)" });
    expect(pedidos).not.toContain("/shorts/bbb");
  });

  test("para sozinha após 5 erros HTTP seguidos", async () => {
    const buscas = ["a", "b", "c", "d", "e", "f", "g"];
    const { c, pedidos } = carregar({}); // tudo 404
    c.iniciar({ buscas, pausaMs: 0 });
    await esperarFim(c);
    expect(c.resumo()).toMatchObject({ estado: "parado", motivoParada: "5 erros HTTP seguidos" });
    expect(pedidos).toHaveLength(5);
  });

  test("parar() interrompe a coleta", async () => {
    const { c } = carregar(paginas);
    c.iniciar({ buscas: ["na minha cidade"], pausaMs: 20 });
    expect(c.parar()).toMatch(/parando/);
    await esperarFim(c);
    expect(c.resumo()).toMatchObject({ estado: "parado", motivoParada: "parado pelo usuário" });
    expect(c.parar()).toBe("nada rodando");
  });
});
