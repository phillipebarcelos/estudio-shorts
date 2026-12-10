import { BIBLIOTECA } from "../biblioteca/registro";
import type { Personagem } from "./tipos";
import type { EstadoPersonagem } from "./elenco";
import type { PlanoResolvido } from "./linhaDoTempo";

/** sx, sy: deslocamento na tela (px); rot: giro da câmera em graus, em torno do centro da tela. */
export interface Quadro { x: number; y: number; z: number; sx: number; sy: number; rot: number }

const LARGURA = 1080;
const ALTURA = 1920;
const MARGEM = 1.04;
const EMPURRAO = 0.08;
const PES_DO_GRUPO = 0.73; // no plano de grupo, os pés ficam a 73% da altura da tela (menos céu, câmera mais baixa)
const TOPO_DO_GRUPO = 0.06; // ...sem cortar a cabeça de ninguém
const SOCO = 0.04; // no corte, a câmera entra 4% mais perto e assenta suave em QUADROS_SOCO
const QUADROS_SOCO = 16;
const QUADROS_TREMOR = 25;

/**
 * Câmera viva: deriva lenta e contínua (balanço de câmera na mão), para a imagem nunca ficar parada
 * entre os cortes. `relogio` = quadros do relógio das animações; vale 0 no 1º e no último quadro
 * (ver Episodio.tsx), então a deriva é zero nos dois e o loop emenda.
 */
export function vida(relogio: number, fps = 60): { dx: number; dy: number; rot: number; dz: number } {
  const t = relogio / fps;
  const s = (periodo: number) => Math.sin((2 * Math.PI * t) / periodo);
  return {
    dx: 22 * s(2.9) + 10 * s(1.3),
    dy: 15 * s(3.7) + 7 * s(1.1),
    rot: 1.1 * s(4.3),
    dz: 1 + 0.035 * s(2.3),
  };
}

export function camera(
  plano: PlanoResolvido, elenco: Partial<Record<Personagem, EstadoPersonagem>>, quadro: number, relogio?: number,
): Quadro {
  const { alvo } = plano.cam;
  let x = plano.cam.x ?? LARGURA / 2;
  let y = plano.cam.y ?? ALTURA / 2;
  let z = plano.cam.z;

  if (alvo === "grupo") {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of Object.keys(elenco) as Personagem[]) {
      const e = elenco[p]!;
      if (!e.visivel) continue;
      x0 = Math.min(x0, e.x - 100 * e.escala);
      x1 = Math.max(x1, e.x + 100 * e.escala);
      y0 = Math.min(y0, e.y - BIBLIOTECA.personagens[p].alturaCorpo * e.escala);
      y1 = Math.max(y1, e.y);
    }
    if (x0 !== Infinity) {
      x = (x0 + x1) / 2;
      z = Math.min(LARGURA / ((x1 - x0) * MARGEM), ALTURA / ((y1 - y0) * MARGEM));
      y = Math.min(y1 - ((PES_DO_GRUPO - 0.5) * ALTURA) / z, y0 + ((0.5 - TOPO_DO_GRUPO) * ALTURA) / z);
    }
  } else if (alvo !== "fixo") {
    const [tipo, quem] = alvo.split(":") as ["rosto" | "corpo", Personagem];
    const e = elenco[quem];
    if (e) {
      x = e.x;
      // pés em e.y; rosto = centro da cabeça, corpo = meio do corpo (medidas do desenho, ver registro.ts)
      const { alturaCorpo, alturaCabeca } = BIBLIOTECA.personagens[quem];
      y = tipo === "rosto" ? e.y - (alturaCorpo - alturaCabeca / 2) * e.escala : e.y - (alturaCorpo / 2) * e.escala;
    }
  }

  if (!plano.semEmpurrao) {
    const dur = Math.max(1, plano.fim - plano.de);
    const t = Math.min(1, Math.max(0, (quadro - plano.de) / dur));
    z *= 1 + EMPURRAO * t;
  }

  // Soco no corte (não no 1º plano: o 1º quadro tem de ser igual ao último).
  if (plano.indice > 0) {
    const d = Math.max(0, 1 - (quadro - plano.de) / QUADROS_SOCO);
    z *= 1 + SOCO * d * d * d;
  }

  let sx = 0, sy = 0, rot = 0;
  if (plano.tremor) {
    const d = Math.max(0, 1 - (quadro - plano.de) / QUADROS_TREMOR);
    sx = Math.sin(quadro * 1.7) * 22 * d;
    sy = Math.cos(quadro * 2.3) * 16 * d;
  }
  if (relogio !== undefined) {
    const v = vida(relogio);
    sx += v.dx;
    sy += v.dy;
    rot = v.rot;
    z *= v.dz;
  }
  return { x, y, z, sx, sy, rot };
}
