import { describe, expect, it } from "vitest";
import { carregarEpisodio } from "../ferramentas/carregar";
import { gerarBoletim, type Item } from "../src/verificacao/boletim";
import type { Episodio } from "../src/motor/tipos";

const ep0 = (): Episodio => structuredClone(carregarEpisodio("EP000"));
const item = (itens: Item[], nome: string) => {
  const i = itens.find((x) => x.criterio.startsWith(nome));
  if (!i) throw new Error(`critério ${nome} ausente`);
  return i;
};
const SOM_OK = { quedaDb: 2.5, lufs: -14.3, picoDbfs: -1.2 };

// Reescreve uma fala sem mexer nos tempos (as âncoras dos planos dependem deles).
// No EP000: n4 fala a ~37% do vídeo, f2 a ~77%, m4 a ~83%, f3 a ~88%.
function pedido(ep: Episodio, id: string, quem: "narrador" | "filho" | "pai", texto = "Se inscreve, por favor!") {
  const f = ep.linha.falas.find((x) => x.id === id)!;
  f.quem = quem;
  f.texto = texto;
}
// No EP000 o pedido de inscrição é a fala p2, do pai.
const limpaP2 = (ep: Episodio) => pedido(ep, "p2", "pai", "Aperto o botão com o dedão!");

describe("boletim", () => {
  it("EP000 válido: nenhum falhou sem som; som fica como não medido", () => {
    const itens = gerarBoletim(ep0());
    expect(itens.filter((i) => i.situacao === "falhou")).toEqual([]);
    expect(item(itens, "Queda").valor).toBe("não medido");
    expect(item(itens, "Queda").situacao).toBe("aviso");
    expect(itens.filter((i) => i.valor === "não medido")).toHaveLength(3);
  });

  it("remover metade dos planos derruba o Ritmo", () => {
    const ep = ep0();
    ep.planos.planos = ep.planos.planos.filter((_, i) => i % 2 === 0);
    ep.planos.planos.forEach((p) => delete p.acoes);
    ep.planos.objetos = [];
    ep.linha.falas = ep.linha.falas.filter((_, i) => i % 3 === 0);
    ep.planos.planos = ep.planos.planos.filter((p, i) => i === 0 || ep.linha.falas.some((f) => f.id === p.em.fala));
    const r = item(gerarBoletim(ep), "Ritmo");
    expect(r.situacao).toBe("falhou");
    expect(r.dica).toContain("planos ancorados em palavras");
  });

  it("premissa que não começa com 'Na minha cidade'/'Nessa cidade' falha", () => {
    const ep = ep0();
    ep.roteiro.premissa = ep.linha.falas[0].texto = "Na casa da vó tudo vira jogo.";
    expect(item(gerarBoletim(ep), "Premissa").situacao).toBe("falhou");
    ep.roteiro.premissa = ep.linha.falas[0].texto = "Nessa cidade tudo vira jogo.";
    expect(item(gerarBoletim(ep), "Premissa").situacao).toBe("ok");
  });

  it("Escalada: 4 carimbos ou fora de ordem falha", () => {
    const ep = ep0();
    const com = ep.planos.planos.filter((p) => p.carimbo);
    const guardado = com[com.length - 1].carimbo;
    const ultimos = com.filter((p) => p.carimbo === guardado); // o carimbo pode se repetir em planos seguidos
    for (const p of ultimos) delete p.carimbo;
    expect(item(gerarBoletim(ep), "Escalada").situacao).toBe("falhou");
    for (const p of ultimos) p.carimbo = guardado;
    expect(item(gerarBoletim(ep), "Escalada").situacao).toBe("ok");
    const primeiro = com[0].carimbo;
    for (const p of com) p.carimbo = p.carimbo === primeiro ? guardado : p.carimbo === guardado ? primeiro : p.carimbo;
    expect(item(gerarBoletim(ep), "Escalada").situacao).toBe("falhou");
  });

  it("Escalada: ordinais variados e sem número", () => {
    const com = (nomes: string[]) => {
      const ep = ep0();
      let g = -1, ant: string | undefined;
      for (const p of ep.planos.planos) {
        if (!p.carimbo) continue;
        if (p.carimbo !== ant) g++;
        ant = p.carimbo;
        p.carimbo = nomes[g];
      }
      return item(gerarBoletim(ep), "Escalada").situacao;
    };
    expect(com(["1ª VEZ", "2ª VEZ", "3ª VEZ", "4ª VEZ", "5ª VEZ"])).toBe("ok");
    expect(com(["MANHÃ", "TARDE", "NOITE", "MADRUGADA", "FIM"])).toBe("ok");
    expect(com(["DIA 1", "DIA 3", "DIA 2", "DIA 4", "DIA 5"])).toBe("falhou");
    expect(com(["DIA 1", "DIA 2", "DIA 3", "DIA 4", "3h DA MANHÃ · DIA 5"])).toBe("ok");
    expect(com(["DIA 1", "DIA 2", "DIA 3", "DIA 4", "DIA 4"])).toBe("falhou");
  });

  it("Inscrição: narrador falha; Caio a 41% falha; Caio a 80% ok; dois pedidos falha", () => {
    let ep = ep0();
    expect(item(gerarBoletim(ep), "Inscrição").situacao).toBe("ok");
    expect(item(gerarBoletim(ep), "Inscrição").valor).toContain("Seu Kubo");
    pedido(ep, "p2", "narrador");
    expect(item(gerarBoletim(ep), "Inscrição").situacao).toBe("falhou");
    ep = ep0();
    limpaP2(ep);
    pedido(ep, "n4", "filho");
    expect(item(gerarBoletim(ep), "Inscrição").situacao).toBe("falhou");
    ep = ep0();
    limpaP2(ep);
    pedido(ep, "m4", "filho"); // 80% do vídeo
    expect(item(gerarBoletim(ep), "Inscrição").situacao).toBe("ok");
    pedido(ep, "f3", "filho", "Mãe, você vai se inscrever também?");
    expect(item(gerarBoletim(ep), "Inscrição").situacao).toBe("falhou");
  });

  it("detector ignora acento e caixa", () => {
    const ep = ep0();
    pedido(ep, "p2", "pai", "INSCREVA-SE já");
    expect(item(gerarBoletim(ep), "Inscrição").valor).toContain("Seu Kubo");
    pedido(ep, "p2", "pai", "Já sou inscrito");
    expect(item(gerarBoletim(ep), "Inscrição").valor).toContain("Seu Kubo");
    pedido(ep, "p2", "pai", "Nada disso");
    expect(item(gerarBoletim(ep), "Inscrição").valor).toBe("nenhum pedido");
  });

  it("Duração fora de 45–55 s falha", () => {
    const ep = ep0();
    ep.linha.total = 30;
    expect(item(gerarBoletim(ep), "Duração").situacao).toBe("falhou");
  });

  it("última fala precisa ser 'Comenta PALAVRA'", () => {
    const ep = ep0();
    ep.linha.falas[ep.linha.falas.length - 1].texto = "Valeu, até mais!";
    expect(item(gerarBoletim(ep), "Final").situacao).toBe("falhou");
  });

  it("close e rosto no 1º quadro", () => {
    const ep = ep0();
    ep.planos.planos[0].cam = { alvo: "corpo:filho", z: 4 };
    expect(item(gerarBoletim(ep), "Rosto").situacao).toBe("falhou");
    const ep2 = ep0();
    ep2.planos.planos.forEach((p) => (p.cam.alvo = "grupo"));
    expect(item(gerarBoletim(ep2), "Close").situacao).toBe("falhou");
  });

  it("loop: último plano diferente do primeiro falha", () => {
    const ep = ep0();
    ep.planos.planos[ep.planos.planos.length - 1].cam.z += 1;
    expect(item(gerarBoletim(ep), "Loop").situacao).toBe("falhou");
  });

  it("som: três ok; lufs -16 falha; pico -0,5 falha", () => {
    const ep = ep0();
    const itens = gerarBoletim(ep, SOM_OK);
    expect(itens.filter((i) => i.situacao === "falhou")).toEqual([]);
    expect(itens.filter((i) => ["Queda", "Volume", "Pico"].some((n) => i.criterio.startsWith(n)) && i.situacao === "ok")).toHaveLength(3);
    expect(item(gerarBoletim(ep, { ...SOM_OK, lufs: -16 }), "Volume").situacao).toBe("falhou");
    expect(item(gerarBoletim(ep, { ...SOM_OK, picoDbfs: -0.5 }), "Pico").situacao).toBe("falhou");
    expect(item(gerarBoletim(ep, { ...SOM_OK, quedaDb: 3.5 }), "Queda").situacao).toBe("falhou");
  });
});
