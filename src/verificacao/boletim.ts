// Boletim do episódio: mede roteiro + planos + linha do tempo contra os alvos do canal.
// Tudo é calculado dos DADOS (sem renderizar); o som vem de fora (MedicaoSom, Task 10).
import { isDeepStrictEqual } from "node:util";
import { BIBLIOTECA } from "../biblioteca/registro";
import { camera } from "../motor/camera";
import { mudancasNaTela } from "../motor/efeitos";
import { estadoDoElenco, objetosVisiveis } from "../motor/elenco";
import { FPS, duracaoEmQuadros, resolverAcoes, resolverPlanos } from "../motor/linhaDoTempo";
import type { Episodio, Personagem } from "../motor/tipos";

export interface MedicaoSom { quedaDb: number; lufs: number; picoDbfs: number }
export interface Item { criterio: string; valor: string; alvo: string; situacao: "ok" | "falhou" | "aviso"; dica?: string }

export const ALVOS = {
  ritmoMin: 13, // mudanças na tela a cada 10 s
  maiorParadoMax: 1.2, // s
  closeMin: 35, // % da duração
  closeMax: 60,
  rostoMin: 40, // % da altura da tela
  duracaoMin: 45, // s
  duracaoMax: 55,
  carimbos: 5,
  quedaMax: 3, // dB
  lufsAlvo: -14,
  lufsTolerancia: 1,
  picoMax: -1, // dBFS
};

const ALTURA_TELA = 1920;
const NOME: Record<string, string> = { mae: "Dona Kátia", filho: "Caio", pai: "Seu Kubo", vo: "Vó Dita", leo: "Leo", narrador: "narrador" };

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const PEDE_INSCRICAO = /se inscreve|se inscrev|inscreva|inscrever|inscrito/;
const ULTIMA_FALA = /^Comenta\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}(?![a-zà-ú])/;
const PREMISSA = /^(Na minha cidade|Nessa cidade)/;

function item(criterio: string, valor: string, alvo: string, ok: boolean, dica?: string): Item {
  return { criterio, valor, alvo, situacao: ok ? "ok" : "falhou", dica };
}

export function gerarBoletim(ep: Episodio, som?: MedicaoSom): Item[] {
  const itens: Item[] = [];
  const { linha, roteiro } = ep;
  const planos = resolverPlanos(ep.planos, linha);
  const acoes = resolverAcoes(planos, linha);
  const fim = duracaoEmQuadros(linha);
  const duracao = fim / FPS;

  // 1. Ritmo
  const mudancas = mudancasNaTela(planos, acoes, ep.planos.objetos ?? [], linha, fim);
  const ritmo = (mudancas.length / duracao) * 10;
  itens.push(item("Ritmo (mudanças a cada 10 s)", ritmo.toFixed(1), `≥ ${ALVOS.ritmoMin}`, ritmo >= ALVOS.ritmoMin,
    "Adicionar planos ancorados em palavras: zoom repentino, troca de expressão, reação."));

  // 2. Maior trecho parado
  const pontos = [0, ...mudancas, fim];
  let maior = 0, maiorEm = 0;
  for (let i = 1; i < pontos.length; i++) {
    const d = (pontos[i] - pontos[i - 1]) / FPS;
    if (d > maior) { maior = d; maiorEm = pontos[i - 1] / FPS; }
  }
  itens.push(item("Maior trecho sem mudança", `${maior.toFixed(2)} s (a partir de ${maiorEm.toFixed(2)} s)`, `≤ ${ALVOS.maiorParadoMax} s`,
    maior <= ALVOS.maiorParadoMax, "Quebrar esse trecho com um plano novo numa palavra do meio."));

  // 3. Close
  const quadrosClose = planos.filter((p) => p.cam.alvo.startsWith("rosto:")).reduce((s, p) => s + (p.fim - p.de), 0);
  const close = (quadrosClose / fim) * 100;
  itens.push(item("Close no rosto (% do tempo)", `${close.toFixed(0)}%`, `${ALVOS.closeMin}–${ALVOS.closeMax}%`,
    close >= ALVOS.closeMin && close <= ALVOS.closeMax,
    close < ALVOS.closeMin ? "Trocar planos abertos por close nas falas dos personagens." : "Abrir alguns planos para mostrar a ação."));

  // 4. Rosto no 1º quadro
  const p0 = planos[0] as (typeof planos)[number] | undefined;
  let rosto0 = 0;
  if (p0?.cam.alvo.startsWith("rosto:")) {
    const quem = p0.cam.alvo.split(":")[1] as Personagem;
    const el = estadoDoElenco(p0, acoes, 0)[quem];
    if (el) rosto0 = ((BIBLIOTECA.personagens[quem].alturaCabeca * el.escala * camera(p0, estadoDoElenco(p0, acoes, 0), 0).z) / ALTURA_TELA) * 100;
  }
  itens.push(item("Rosto no primeiro quadro (altura da tela)", `${rosto0.toFixed(0)}%`, `≥ ${ALVOS.rostoMin}%`, rosto0 >= ALVOS.rostoMin,
    "Abrir o primeiro plano em close no rosto, com zoom maior."));

  // 5. Loop: o último plano repete o primeiro (tudo menos a âncora), sem ações, e os objetos na tela no
  // último quadro são os mesmos do primeiro.
  const pu = planos[planos.length - 1];
  const CAMPOS_LOOP = ["cenario", "cam", "elenco", "semEmpurrao", "tremor", "carimbo"] as const;
  const ids = (q: number) => objetosVisiveis(ep.planos, linha, q).map((o) => o.id).sort();
  const loop = !!p0 && !!pu && CAMPOS_LOOP.every((c) => isDeepStrictEqual(pu[c], p0[c])) &&
    !(pu.acoes ?? []).length && isDeepStrictEqual(ids(Math.max(0, fim - 1)), ids(0));
  itens.push(item("Loop (último plano = primeiro)", loop ? "sim" : "não", "sim", loop,
    "Último plano igual ao primeiro (cenário, câmera, elenco, empurrão, tremor, carimbo), sem ações, e os mesmos objetos na tela do primeiro quadro."));

  // 6. Premissa: é a 1ª fala, dita pelo narrador
  const premissa = roteiro.premissa;
  const f0 = linha.falas[0];
  const premOk = PREMISSA.test(premissa) && !!f0 && f0.quem === "narrador" && PREMISSA.test(f0.texto) && f0.texto.startsWith(premissa);
  itens.push(item("Premissa", `"${premissa}"`, '1ª fala, do narrador, = premissa, começando com "Na minha cidade" ou "Nessa cidade"', premOk,
    'A 1ª fala é do narrador e repete a premissa, que começa com "Na minha cidade" ou "Nessa cidade".'));

  // 7. Escalada: 5 carimbos de etapa em ordem (carimbos repetidos em planos seguidos contam uma vez)
  const carimbos = planos.map((p) => p.carimbo).filter((c): c is string => !!c)
    .filter((c, i, a) => i === 0 || c !== a[i - 1]);
  const ordinais = carimbos.map((c) => {
    const m = /(?:DIA|VEZ|ETAPA)\s*(\d+)|(\d+)\s*[ªº]/i.exec(c);
    return m ? Number(m[1] ?? m[2]) : NaN;
  });
  const temOrdinal = ordinais.every((n) => !Number.isNaN(n));
  const emOrdem = !temOrdinal || ordinais.every((n, i) => i === 0 || n > ordinais[i - 1]);
  const escOk = carimbos.length === ALVOS.carimbos && emOrdem;
  itens.push(item("Escalada (carimbos de etapa)", carimbos.length ? carimbos.join(" > ") : "nenhum",
    `${ALVOS.carimbos} carimbos de etapa em ordem (ex.: DIA 1…DIA 5 ou 1ª VEZ…5ª VEZ)`, escOk,
    "Ter exatamente 5 carimbos de etapa distintos, na ordem do tempo; se numerados (DIA 1, 1ª VEZ), em ordem crescente."));

  // 8. Final
  const ultima = linha.falas[linha.falas.length - 1];
  const finalOk = !!ultima && ULTIMA_FALA.test(ultima.texto);
  itens.push(item("Final pede comentário", ultima ? `"${ultima.texto}"` : "sem falas", '"Comenta <PALAVRA>…"', finalOk,
    "A última fala deve começar com 'Comenta' seguido de uma PALAVRA em maiúsculas."));

  // 9. Inscrição: no máximo 1, por personagem, no último quarto
  const pedidos = linha.falas.filter((f) => PEDE_INSCRICAO.test(semAcento(f.texto)));
  const noFim = (f: { inicio: number }) => f.inicio / linha.total >= 0.75;
  const inscOk = pedidos.length <= 1 && pedidos.every((f) => f.quem !== "narrador" && noFim(f));
  itens.push(item("Inscrição", pedidos.length ? pedidos.map((f) => `${NOME[f.quem]} em ${((f.inicio / linha.total) * 100).toFixed(0)}%`).join("; ") : "nenhum pedido",
    "no máximo 1, por personagem, no último quarto", inscOk,
    "Deixar no máximo um pedido, dito por um personagem (nunca pelo narrador) no último quarto do vídeo."));

  // 10. Duração
  itens.push(item("Duração", `${duracao.toFixed(1)} s`, `${ALVOS.duracaoMin}–${ALVOS.duracaoMax} s`,
    duracao >= ALVOS.duracaoMin && duracao <= ALVOS.duracaoMax, "Ajustar o roteiro para ficar entre 45 e 55 segundos."));

  // 11-13. Som (precisa do mix medido)
  const naoMedido = (criterio: string, alvo: string): Item =>
    ({ criterio, valor: "não medido", alvo, situacao: "aviso", dica: "Rodar npm run verificar com --video, que mede o mix.wav." });
  if (!som) {
    itens.push(naoMedido("Queda de volume entre falas", `≤ ${ALVOS.quedaMax} dB`),
      naoMedido("Volume integrado (LUFS)", `${ALVOS.lufsAlvo} ± ${ALVOS.lufsTolerancia}`),
      naoMedido("Pico", `≤ ${ALVOS.picoMax} dBFS`));
  } else {
    itens.push(
      item("Queda de volume entre falas", `${som.quedaDb.toFixed(1)} dB`, `≤ ${ALVOS.quedaMax} dB`, som.quedaDb <= ALVOS.quedaMax, "Subir a música nos intervalos ou nivelar as falas."),
      item("Volume integrado (LUFS)", `${som.lufs.toFixed(1)} LUFS`, `${ALVOS.lufsAlvo} ± ${ALVOS.lufsTolerancia}`,
        Math.abs(som.lufs - ALVOS.lufsAlvo) <= ALVOS.lufsTolerancia, "Normalizar o mix para -14 LUFS."),
      item("Pico", `${som.picoDbfs.toFixed(1)} dBFS`, `≤ ${ALVOS.picoMax} dBFS`, som.picoDbfs <= ALVOS.picoMax, "Baixar o ganho ou limitar o pico."),
    );
  }
  return itens;
}
