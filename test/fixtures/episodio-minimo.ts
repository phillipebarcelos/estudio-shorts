import type { Episodio, FalaLinha } from "../../src/motor/tipos";

function fala(id: string, quem: FalaLinha["quem"], texto: string, inicio: number): FalaLinha {
  const palavras = texto.split(" ").map((t, i) => ({ texto: t, inicio: inicio + i * 0.4 }));
  return { id, quem, texto, arquivo: `${id}.wav`, inicio, duracao: palavras.length * 0.4, palavras };
}

export function episodioMinimo(): Episodio {
  return {
    meta: { numero: "001", regra: "Na minha cidade ninguém grita", status: "planos", voz: "rascunho" },
    roteiro: {
      premissa: "Na minha cidade ninguém grita",
      etapas: ["a", "b", "c", "d", "e"],
      virada: "v",
      final: "f",
      falas: [
        { id: "f1", quem: "narrador", texto: "Na minha cidade" },
        { id: "f2", quem: "mae", texto: "Filho vem cá" },
        { id: "f3", quem: "filho", texto: "Já vou mãe" },
      ],
    },
    linha: {
      falas: [
        fala("f1", "narrador", "Na minha cidade", 0),
        fala("f2", "mae", "Filho vem cá", 2),
        fala("f3", "filho", "Já vou mãe", 4),
      ],
      total: 6,
    },
    planos: {
      planos: [
        { em: { fala: "f1" }, cenario: "casa", cam: { alvo: "grupo", z: 1 }, elenco: { mae: { expr: "feliz", pose: "solto", posicao: 0 } } },
        { em: { fala: "f2" }, cenario: "casa", cam: { alvo: "rosto:mae", z: 2 }, elenco: { mae: { expr: "brava", pose: "cruzados", posicao: 0 } } },
        { em: { fala: "f3", palavra: 1 }, cenario: "rua", cam: { alvo: "rosto:filho", z: 2 }, elenco: { filho: { expr: "curiosa", pose: "solto", posicao: 100 } } },
      ],
      objetos: [{ id: "o1", tipo: "bolo", posicao: { x: 0, y: 0 }, aparece: { fala: "f2" } }],
    },
  };
}
