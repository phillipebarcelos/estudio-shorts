import { useFonte } from "./texto/fonte";
import { useMemo } from "react";
import { AbsoluteFill, Audio, getStaticFiles, spring, staticFile, useCurrentFrame } from "remotion";
import type { Episodio as DadosEpisodio, Personagem as IdPersonagem } from "./motor/tipos";
import { FPS, duracaoEmQuadros, falaNo, planoNo, resolverAcoes, resolverPlanos, type PlanoResolvido } from "./motor/linhaDoTempo";
import { estadoDoElenco, objetosVisiveis, type EstadoPersonagem } from "./motor/elenco";
import { camera, type Quadro } from "./motor/camera";
import { BIBLIOTECA } from "./biblioteca/registro";
import { Personagem } from "./personagens/Personagem";
import { Cenario } from "./cenarios/Cenario";
import { ObjetoCena } from "./cenarios/Objeto";
import { Premissa } from "./texto/Premissa";
import { Carimbo } from "./texto/Carimbo";
import { Balao } from "./texto/Balao";
import { Legenda } from "./texto/Legenda";

const LARGURA = 1080;
const ALTURA = 1920;
const QUADROS_LOOP = 30; // a premissa volta nos últimos 30 quadros: o fim emenda no começo
const MOLA = { damping: 11, stiffness: 180 };

// Ponto do mundo → tela, pela mesma transformação aplicada ao <g> do mundo.
const naTela = (cam: Quadro, x: number, y: number) => {
  const a = (cam.rot * Math.PI) / 180;
  const dx = cam.z * (x - cam.x), dy = cam.z * (y - cam.y);
  return {
    x: LARGURA / 2 + cam.sx + dx * Math.cos(a) - dy * Math.sin(a),
    y: ALTURA / 2 + cam.sy + dx * Math.sin(a) + dy * Math.cos(a),
  };
};

// Onde está o rosto de quem fala na tela; undefined se ele não aparece no quadro.
function rostoNaTela(quem: IdPersonagem, e: EstadoPersonagem | undefined, cam: Quadro) {
  if (!e || !e.visivel) return undefined;
  const { alturaCorpo, alturaCabeca } = BIBLIOTECA.personagens[quem];
  const p = naTela(cam, e.x, e.y - (alturaCorpo - alturaCabeca / 2) * e.escala);
  return p.x >= 0 && p.x <= LARGURA && p.y >= 0 && p.y <= ALTURA ? p : undefined;
}

// Primeiro plano da sequência de planos seguidos com o mesmo carimbo (o carimbo entra uma vez só).
function inicioDoCarimbo(planos: PlanoResolvido[], p: PlanoResolvido): number {
  let i = p.indice;
  while (i > 0 && planos[i - 1].carimbo === p.carimbo) i--;
  return planos[i].de;
}

export const Episodio: React.FC<{ ep: DadosEpisodio }> = ({ ep }) => {
  useFonte();
  const quadro = useCurrentFrame();
  const r = useMemo(() => {
    const planos = resolverPlanos(ep.planos, ep.linha);
    return { planos, acoes: resolverAcoes(planos, ep.linha), fim: duracaoEmQuadros(ep.linha) };
  }, [ep]);
  const mix = `episodios/${ep.meta.numero}/mix.wav`;
  const temMix = useMemo(() => getStaticFiles().some((f) => f.name.replace(/\\/g, "/") === mix), [mix]);

  const plano = planoNo(r.planos, quadro);
  const elenco = estadoDoElenco(plano, r.acoes, quadro);
  // Relógio das animações contínuas (respirar, piscar, nuvens, câmera viva). No último plano ele é deslocado
  // para valer 0 no último quadro, que assim fica igual ao primeiro; o salto cai no corte para esse plano.
  const ultimo = r.planos[r.planos.length - 1];
  const anim = r.planos.length > 1 && quadro >= ultimo.de ? quadro - (r.fim - 1) : quadro;
  const cam = camera(plano, elenco, quadro, anim);
  const objetos = objetosVisiveis(ep.planos, ep.linha, quadro);

  const loop = quadro >= r.fim - QUADROS_LOOP;
  const premissa = ep.linha.falas.find((f) => f.id === ep.roteiro.falas[0]?.id);
  const fala = falaNo(ep.linha, quadro);
  const mostraPremissa = loop || (premissa !== undefined && (fala?.id === premissa.id || quadro < Math.round(premissa.inicio * FPS)));
  const balao = !loop && fala && fala.quem !== "narrador" ? fala : undefined;
  const legenda = !loop && fala && fala.quem === "narrador" && fala.id !== premissa?.id ? fala : undefined;
  const popFala = fala ? spring({ frame: quadro - Math.round(fala.inicio * FPS), fps: FPS, config: MOLA }) : 0;
  const carimbo = !loop && plano.carimbo ? plano.carimbo : undefined;
  const rosto = balao ? rostoNaTela(balao.quem as IdPersonagem, elenco[balao.quem as IdPersonagem], cam) : undefined;

  // Os maiores (gigante) ficam atrás.
  const atores = (Object.keys(elenco) as IdPersonagem[]).sort((a, b) => elenco[b]!.escala - elenco[a]!.escala);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {temMix && <Audio src={staticFile(mix)} />}
      <svg width={LARGURA} height={ALTURA} viewBox={`0 0 ${LARGURA} ${ALTURA}`}>
        <g transform={`translate(${LARGURA / 2 + cam.sx},${ALTURA / 2 + cam.sy}) rotate(${cam.rot}) scale(${cam.z}) translate(${-cam.x},${-cam.y})`}>
          <Cenario nome={plano.cenario} quadro={anim} />
          {objetos.map((o) => (
            <ObjetoCena key={o.id} tipo={o.tipo} x={o.posicao.x} y={o.posicao.y} surgimento={o.surgimento} />
          ))}
          {atores.map((quem) => (
            <Personagem key={quem} quem={quem} estado={elenco[quem]!} quadro={anim} />
          ))}
        </g>
      </svg>

      {mostraPremissa && <Premissa texto={ep.roteiro.premissa} />}
      {carimbo && <Carimbo texto={carimbo} desde={quadro - inicioDoCarimbo(r.planos, plano)} />}
      {balao && (
        <Balao quem={balao.quem as IdPersonagem} texto={balao.texto} foraDeCena={!rosto} caudaX={rosto?.x} pop={popFala} />
      )}
      {legenda && <Legenda fala={legenda} t={quadro / FPS - legenda.inicio} />}
    </AbsoluteFill>
  );
};
