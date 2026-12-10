import { Composition } from "remotion";
import { Catalogo } from "./Catalogo";
import { Elenco } from "./Elenco";
import { Episodio } from "./Episodio";
import { EPISODIOS } from "./episodios.gerado";
import { FPS, duracaoEmQuadros } from "./motor/linhaDoTempo";

// Uma composição por episódio com linha.json (src/episodios.gerado.ts, via npm run indexar) + o catálogo.
export const Root: React.FC = () => (
  <>
    <Composition id="Catalogo" component={Catalogo} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Elenco" component={Elenco} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    {EPISODIOS.map((ep) => (
      <Composition
        key={ep.meta.numero}
        id={ep.meta.numero}
        component={Episodio}
        defaultProps={{ ep }}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={duracaoEmQuadros(ep.linha)}
      />
    ))}
  </>
);
