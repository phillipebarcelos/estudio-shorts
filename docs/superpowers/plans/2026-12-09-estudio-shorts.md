# Estúdio de shorts "Na minha cidade" — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir o estúdio Remotion definitivo (motor de planos e ações em dados, biblioteca da família, voz, mixagem normalizada e boletim) e as 8 skills que o operam, até o EP001 sair aprovado.

**Architecture:** Um episódio é só dados (`roteiro.json`, `planos.json`, `episodio.json`). Funções puras em `src/motor/` transformam dados em estado por quadro (planos, ações, câmera, efeitos), e a mesma lógica alimenta o render, a mixagem de áudio e o boletim. As ferramentas de linha de comando são TypeScript executado com `tsx`, para reaproveitar o motor sem passo de build. As skills ficam em `.claude/skills/` e chamam esses comandos.

**Tech Stack:** Remotion 4.0.290, React 18.3.1, TypeScript 5.6, Vitest, tsx, Node 21, PowerShell 5.1 com System.Speech (voz de rascunho).

**Spec:** `docs/superpowers/specs/2026-12-09-estudio-shorts-design.md`. Contexto: `base-conhecimento-canal-shorts-ia.md`; protótipo de referência: `spike-remotion/`.

## Global Constraints

- Projeto em `C:\Projetos\TesteGame\estudio-shorts\`, com git próprio; o `spike-remotion/` não é modificado.
- Vídeo 1080×1920, **60 fps fixos**; render alvo < 3 min, aceitável até 5 min.
- Duração do episódio **45–55 s** (critério obrigatório).
- Áudio: uma faixa única `mix.wav`, **-14 LUFS ±1** integrado (ITU-R BS.1770), **pico ≤ -1 dBFS**, queda entre falas **≤ 3 dB**.
- Boletim: ritmo **≥ 13 mudanças / 10 s**; maior trecho parado **≤ 1,2 s**; close **35–60%**; rosto no 1º quadro **≥ 40%** da altura; loop (último plano = primeiro); premissa começa com "Na minha cidade" ou "Nessa cidade"; **5 carimbos** de etapa em ordem; última fala "Comenta <PALAVRA>…"; inscrição: **no máximo 1**, falada por personagem (nunca pelo narrador), no **último quarto** do vídeo.
- Voz de rascunho: Microsoft Maria Desktop, **gerada em 22.050 Hz** (em 44,1 kHz o tempo das palavras vem dobrado).
- A chave da ElevenLabs vem de variável de ambiente (`ELEVENLABS_API_KEY`), nunca do código.
- Elenco: Mãe (Dona Neide), Filho (Caio, 10), Pai (Seu Zé), Vó (Vó Dita); narrador fora da tela; cidade "Vila Quadrada"; cenários v1: casa, rua, praça.
  > **Atualizado em 09/12/2026:** o elenco virou "Os Kubo" (Dona Kátia, Caio, Seu Kubo, Vó Dita e Leo, cidade Bairro Bloco), redesenhado no estilo da identidade do canal. O spec (seção 1, "Elenco e cidade") é a referência; este plano fica como registro do que foi executado.
- Nada de Roblox/Minecraft (ou arte de terceiros) em falas, títulos ou desenho.
- O FFmpeg do Remotion é reduzido: medições de áudio são feitas em TypeScript sobre WAV, nunca com filtros do FFmpeg.
- Episódio novo nunca exige editar componente: o que falta vira tarefa da skill `ampliar-biblioteca`.

## Review Focus

1. **Voz regenerada muda as palavras:** depois de editar uma fala, um índice de `palavra` em `planos.json` pode apontar além do fim. Espera-se um erro de validação que cite fala, índice e total de palavras, nunca um plano silenciosamente no quadro errado. → teste em Task 2 (`palavra fora do intervalo`).
2. **Texto com `&`, `<`, aspas ou emoji** nas falas: a voz de rascunho escapa para SSML e o balão mostra o texto como está. → verificação na Task 9.
3. **Planos fora de ordem ou no mesmo quadro** (duas âncoras resolvem para o mesmo tempo): o resolvedor rejeita ordem decrescente com mensagem clara e aceita empate desde que cada plano dure ≥ 1 quadro. → teste na Task 3.
4. **Ações sobrepostas no mesmo personagem** (andar enquanto pula): regra fixa, em que a ação que começou por último vence no deslocamento e as anteriores ficam com o estado final. → teste na Task 4.
5. **Episódio mais longo que a trilha** (trilha de 40 s, episódio de 55 s): a música entra em loop até o fim, sem silêncio no último segundo. → teste na Task 10.

---

## Mapa de arquivos

```
estudio-shorts/
  package.json, tsconfig.json, vitest.config.ts, .gitignore, README.md
  src/
    index.ts                       registerRoot
    Root.tsx                       uma <Composition> por episódio + "Catalogo"
    episodios.gerado.ts            gerado por ferramentas/indexar.ts (imports estáticos dos JSON)
    motor/tipos.ts                 todos os tipos de dados
    motor/validar.ts               validação de episódio contra a biblioteca
    motor/linhaDoTempo.ts          âncora → quadro; planos e ações resolvidos
    motor/elenco.ts                estado de cada personagem e objeto por quadro (ações)
    motor/camera.ts                câmera por quadro
    motor/efeitos.ts               efeitos sonoros e mudanças na tela derivados
    biblioteca/registro.ts         nomes válidos: personagens, expressões, poses, variantes, cenários, objetos + medidas
    personagens/Bloco.tsx, Rosto.tsx, Personagem.tsx, mae.ts, filho.ts, pai.ts, vo.ts
    cenarios/Casa.tsx, Rua.tsx, Praca.tsx, Objeto.tsx
    texto/Premissa.tsx, Carimbo.tsx, Balao.tsx, Legenda.tsx
    Episodio.tsx                   composição que junta tudo
    Catalogo.tsx                   grade com todas as expressões/poses/variantes/cenários
    verificacao/boletim.ts         critérios e alvos
  ferramentas/
    carregar.ts                    lê os arquivos de um episódio → Episodio
    voz/rascunho.ps1               gera wav + linha.json
    voz/elevenlabs/README.md       contrato do adaptador (v1: só documentação)
    audio/wav.ts, audio/lufs.ts, audio/sons.ts, audio/mixar.ts
    verificar.ts, indexar.ts, episodio.ts (CLI principal)
  episodios/EP000/                 episódio-exemplo (fixture e referência para as skills)
  test/                            testes Vitest + fixtures
  .claude/skills/<8 skills>/SKILL.md
```

---

### Task 1: Esqueleto do projeto

**Files:**
- Create: `estudio-shorts/package.json`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `README.md`, `test/sanidade.test.ts`

**Interfaces:**
- Produces: scripts npm `test`, `studio`, `episodio` (→ `tsx ferramentas/episodio.ts`), `verificar` (→ `tsx ferramentas/verificar.ts`).

- [ ] **Step 1:** `git init` em `C:\Projetos\TesteGame\estudio-shorts`; `package.json` com dependências `remotion@4.0.290`, `@remotion/cli@4.0.290`, `react@18.3.1`, `react-dom@18.3.1`; dev: `typescript@5.6.3`, `@types/react@18.3.12`, `vitest`, `tsx`. `tsconfig` igual ao do spike, mais `resolveJsonModule`.
- [ ] **Step 2:** `.gitignore`: `node_modules/`, `saida/`, `public/episodios/*/voz/`, `public/episodios/*/mix.wav`, `public/sons/`, `out/`.
- [ ] **Step 3:** Teste `test/sanidade.test.ts`: `expect(1 + 1).toBe(2)`. Rodar `npm install` e depois `npx vitest run`. Esperado: 1 passou.
- [ ] **Step 4:** Commit `chore: esqueleto do estúdio`.

---

### Task 2: Tipos, registro da biblioteca e validação

**Files:**
- Create: `src/motor/tipos.ts`, `src/biblioteca/registro.ts`, `src/motor/validar.ts`, `test/validar.test.ts`, `test/fixtures/episodio-minimo.ts`

**Interfaces:**
- Produces (em `tipos.ts`):
  ```ts
  type Personagem = "mae" | "filho" | "pai" | "vo";
  type Quem = "narrador" | Personagem;
  interface FalaRoteiro { id: string; quem: Quem; texto: string; emocao?: string }
  interface Roteiro { premissa: string; etapas: string[]; virada: string; final: string; falas: FalaRoteiro[] }
  interface FalaLinha extends FalaRoteiro { arquivo: string; inicio: number; duracao: number; palavras: { texto: string; inicio: number }[] }
  interface Linha { falas: FalaLinha[]; total: number }            // segundos
  interface Ancora { fala: string; palavra?: number }
  type AlvoCamera = `rosto:${Personagem}` | `corpo:${Personagem}` | "grupo" | "fixo";
  interface Camera { alvo: AlvoCamera; z: number; x?: number; y?: number }
  interface Atuacao { expr: string; pose: string; posicao: number; variante?: string }   // posicao = x no mundo
  type TipoAcao = "entrar" | "sair" | "andar" | "pular" | "cair" | "tremer" | "girar" | "transformar";
  interface Acao { quem: Personagem; tipo: TipoAcao; em?: Ancora; duracao?: number; ate?: number; variante?: string; lado?: "esquerda" | "direita" }
  interface Objeto { id: string; tipo: string; posicao: { x: number; y: number }; aparece: Ancora; some?: Ancora }
  interface Plano { em: Ancora; cenario: string; cam: Camera; elenco: Partial<Record<Personagem, Atuacao>>; acoes?: Acao[]; carimbo?: string; tremor?: boolean; semEmpurrao?: boolean; efeitoExtra?: { som: string; volume?: number } }
  interface PlanosArquivo { planos: Plano[]; objetos?: Objeto[] }
  type Status = "regra" | "roteiro" | "roteiro-aprovado" | "planos" | "produzido" | "aprovado" | "publicado";
  interface EpisodioMeta { numero: string; regra: string; status: Status; voz: "rascunho" | "elevenlabs"; titulo?: string; descricao?: string; hashtags?: string[]; textoInstagram?: string }
  interface Episodio { meta: EpisodioMeta; roteiro: Roteiro; linha: Linha; planos: PlanosArquivo }
  ```
- Produces (em `registro.ts`): `BIBLIOTECA` com, para cada personagem, `{ expressoes: string[]; poses: string[]; variantes: string[]; alturaCabeca: number; alturaCorpo: number }`; mais `cenarios: string[]` e `objetos: string[]`. Valores da v1: expressões `feliz, curiosa, determinada, assustada, confusa, brava, vidrada, cansada` (as 8 do spike, para os 4 personagens); poses `solto, cima, cruzados, celular, apontando, maos-na-cintura`; variantes `normal, congelado, gigante, miniatura, pintado`; cenários `casa, rua, praca`; objetos `celular, controle, bolo, placa, relogio`. Medidas da Mãe: `alturaCabeca: 240`. As dos outros personagens saem na Task 6 e o teste da Task 6 confere.
- Produces (em `validar.ts`): `validarEpisodio(ep: Episodio): string[]`, uma mensagem por erro, vazio se estiver válido.

- [ ] **Step 1: testes que falham** em `test/validar.test.ts`, usando o fixture mínimo (3 falas, 3 planos):
  - `episódio mínimo é válido` → `[]`
  - `personagem desconhecido` (`elenco.tia`) → uma mensagem contendo `"tia"` e o índice do plano
  - `expressão inexistente` → contém o nome da expressão e do personagem
  - `fala inexistente na âncora` → contém o id da fala
  - `palavra fora do intervalo` (`palavra: 9` numa fala de 3 palavras) → mensagem contendo `"palavra 9"` e `"3 palavras"`
  - `ação transformar sem variante` → erro; `variante inexistente` → erro
  - `objeto de tipo desconhecido` → erro
  - `alvo rosto:pai sem o pai no elenco do plano` → erro
- [ ] **Step 2:** Rodar `npx vitest run test/validar.test.ts`. Esperado: FALHA (módulo inexistente).
- [ ] **Step 3:** Implementar `tipos.ts`, `registro.ts` e `validarEpisodio`.
- [ ] **Step 4:** Rodar de novo. Esperado: todos passam.
- [ ] **Step 5:** Commit `feat(motor): tipos, biblioteca e validação de episódio`.

---

### Task 3: Linha do tempo (âncoras → quadros)

**Files:**
- Create: `src/motor/linhaDoTempo.ts`, `test/linhaDoTempo.test.ts`

**Interfaces:**
- Consumes: tipos da Task 2.
- Produces:
  ```ts
  const FPS = 60;
  quadroDaAncora(a: Ancora, linha: Linha, fps?: number): number
  duracaoEmQuadros(linha: Linha, fps?: number): number            // ceil(total * fps)
  interface PlanoResolvido extends Plano { indice: number; de: number; fim: number }   // fim exclusivo
  interface AcaoResolvida extends Acao { de: number; quadros: number }               // duracao padrão por tipo
  resolverPlanos(p: PlanosArquivo, linha: Linha, fps?: number): PlanoResolvido[]    // 1º plano sempre de = 0
  resolverAcoes(planos: PlanoResolvido[], linha: Linha, fps?: number): AcaoResolvida[]  // em ausente = início do plano
  planoNo(planos: PlanoResolvido[], quadro: number): PlanoResolvido
  falaNo(linha: Linha, quadro: number, fps?: number): FalaLinha | undefined        // até duracao + 0,1 s
  ```
  Durações padrão das ações (s): entrar/sair 0,5; andar 0,8; pular 0,67; cair 0,15; tremer 0,4; girar 0,5; transformar 0,25.

- [ ] **Step 1: testes que falham:**
  - `âncora sem palavra` = `round(fala.inicio * 60)`; `com palavra` = `round((fala.inicio + palavra.inicio) * 60)`
  - `primeiro plano começa em 0 mesmo que a âncora seja 0,15 s`
  - `fim do último plano = duracaoEmQuadros`
  - `plano anterior ao anterior lança erro` com mensagem contendo os dois índices
  - `dois planos no mesmo quadro`: o segundo é deslocado para `de + 1` (cada plano dura ≥ 1 quadro)
  - `ação sem em começa no início do plano`; `ação pular sem duracao` dura 40 quadros
  - `falaNo` retorna a fala até 0,1 s após o fim e `undefined` no intervalo entre falas
- [ ] **Step 2:** Rodar e confirmar FALHA.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Rodar e confirmar que passa.
- [ ] **Step 5:** Commit `feat(motor): linha do tempo ancorada em palavras`.

---

### Task 4: Estado do elenco por quadro (ações e objetos)

**Files:**
- Create: `src/motor/elenco.ts`, `test/elenco.test.ts`

**Interfaces:**
- Consumes: `PlanoResolvido`, `AcaoResolvida`, `Objeto`, `quadroDaAncora`.
- Produces:
  ```ts
  const CHAO_Y = 1450;              // y dos pés no mundo (mesmo referencial do spike)
  interface EstadoPersonagem { x: number; y: number; rotacao: number; escala: number; variante: string; visivel: boolean; expr: string; pose: string; puf: number }  // puf 0..1 (nuvem da transformação)
  estadoDoElenco(plano: PlanoResolvido, acoes: AcaoResolvida[], quadro: number): Partial<Record<Personagem, EstadoPersonagem>>
  objetosVisiveis(p: PlanosArquivo, linha: Linha, quadro: number): (Objeto & { surgimento: number })[]   // surgimento 0..1 (escala de entrada)
  ```
  Semântica: o estado base vem de `plano.elenco` (x = posicao, y = CHAO_Y). Cada ação do plano atual é aplicada em ordem de `de`; quando há sobreposição, a que começou por último vence no deslocamento (x, y). `entrar`: vem de fora da tela (lado) até a posição; `sair`: vai até fora e fica `visivel=false`; `andar`/`pular`: até `ate`; `pular`: arco com pico de 320 no meio; `cair`: afunda 150 no y; `tremer`: x ± 12 oscilando, volta ao base; `girar`: rotacao 0→360; `transformar`: troca `variante` no quadro `de` e `puf` sobe e desce no período; `gigante` = escala 1,8, `miniatura` = 0,45.

- [ ] **Step 1: testes que falham:**
  - `sem ações` → estado = elenco do plano, visivel true, variante "normal"
  - `pular`: em `de` x = origem; no meio y = CHAO_Y - 320 (±1); no fim x = `ate`, y = CHAO_Y
  - `sair`: após `de + quadros` → `visivel === false`
  - `transformar gigante`: antes de `de` → escala 1, variante "normal"; em `de` → variante "gigante", escala 1,8
  - `andar e pular sobrepostos`: o x segue o pulo (começou depois)
  - `tremer` termina com x igual ao base
  - `objeto` invisível antes de `aparece`, visível depois, invisível depois de `some`
- [ ] **Step 2:** Rodar e confirmar FALHA. **Step 3:** Implementar. **Step 4:** Rodar e confirmar que passa.
- [ ] **Step 5:** Commit `feat(motor): vocabulário de ações e objetos`.

---

### Task 5: Câmera e efeitos derivados

**Files:**
- Create: `src/motor/camera.ts`, `src/motor/efeitos.ts`, `test/camera.test.ts`, `test/efeitos.test.ts`

**Interfaces:**
- Consumes: Tasks 3 e 4, `BIBLIOTECA` (alturaCabeca/alturaCorpo).
- Produces:
  ```ts
  interface Quadro { x: number; y: number; z: number; sx: number; sy: number }   // alvo no mundo, zoom, tremor em px de tela
  camera(plano: PlanoResolvido, elenco: Partial<Record<Personagem, EstadoPersonagem>>, quadro: number): Quadro
  type Som = "pop" | "whoosh" | "boing" | "impacto" | "splash" | "puf" | "passos" | "giro";
  interface Efeito { de: number; som: Som; volume: number }
  derivarEfeitos(planos: PlanoResolvido[], acoes: AcaoResolvida[], linha: Linha, fps?: number): Efeito[]
  mudancasNaTela(planos: PlanoResolvido[], acoes: AcaoResolvida[], objetos: Objeto[], linha: Linha, fim: number, fps?: number): number[]   // quadros únicos (agrupa ≤ 3 quadros)
  ```
  Câmera: `rosto:p` mira em `(x, y - alturaCabeca*escala*1,46)` do personagem (equivale ao -350 do spike para a Mãe); `corpo:p` em `y - 180*escala`; `grupo` no centro da caixa dos visíveis, com z para caber a caixa e 15% de margem; `fixo` usa `x`, `y`. Empurrão de +5% ao longo do plano, salvo `semEmpurrao`; tremor decai em 25 quadros (amplitudes 22/16, como no spike). Efeitos: as regras do spike (corte → whoosh 0,5; expressão → boing 0,35; carimbo novo → impacto 0,7 em +2 quadros; tremor → impacto 0,55; balão de personagem → pop 0,45; pop na volta da premissa em `fim - 30`), mais pulo → boing; cair → splash; transformar → puf; andar/entrar/sair → passos; girar → giro; `efeitoExtra` no início do plano.

- [ ] **Step 1: testes que falham:**
  - `rosto:mae` com escala 1 → `y === CHAO_Y - 350` (±1)
  - `semEmpurrao` → z constante; senão z no fim do plano = 1,05 × z
  - `tremor` → `sx !== 0` no 1º quadro e `sx === 0` após 25
  - `grupo` com mãe em x=300 e pai em x=780 → x da câmera = 540
  - efeitos: troca de expressão gera `boing`; `transformar` gera `puf` no `de` da ação; `cair` gera `splash`; fala de narrador não gera `pop`
  - `mudancasNaTela` agrupa um plano e uma ação a 2 quadros de distância num só evento
- [ ] **Step 2:** Rodar e confirmar FALHA. **Step 3:** Implementar. **Step 4:** Rodar e confirmar que passa.
- [ ] **Step 5:** Commit `feat(motor): câmera e efeitos derivados`.

---

### Task 6: Biblioteca visual (família, cenários, objetos) e catálogo

**Files:**
- Create: `src/personagens/Bloco.tsx` (portar do spike), `Rosto.tsx` (expressões do spike, generalizadas por cor de pele/cabelo), `Personagem.tsx`, `mae.ts`, `filho.ts`, `pai.ts`, `vo.ts`; `src/cenarios/Casa.tsx`, `Rua.tsx`, `Praca.tsx`, `Objeto.tsx`; `src/Catalogo.tsx`; `test/biblioteca.test.tsx`

**Interfaces:**
- Consumes: `BIBLIOTECA`, `EstadoPersonagem`.
- Produces:
  ```tsx
  <Personagem quem={Personagem} estado={EstadoPersonagem} quadro={number} />   // desenha no referencial do mundo
  <Cenario nome={string} quadro={number} noite?={boolean} />
  <ObjetoCena tipo={string} x={number} y={number} surgimento={number} />
  ```
  Cada `mae.ts`/`filho.ts`/... exporta uma "ficha" (`cores`, `acessorios`: coque, boné, bigode e regata, óculos e cabelo branco) usada por `Personagem.tsx`. As variantes são aplicadas sobre a ficha: `congelado` (azul-claro e cristais), `pintado` (cores trocadas), `gigante`/`miniatura` (escala). As medidas de `registro.ts` precisam bater com o desenho.

- [ ] **Step 1: teste que falha** `test/biblioteca.test.tsx` (usa `react-dom/server` `renderToStaticMarkup`):
  - para cada personagem × expressão × pose × variante do registro, renderizar `<svg><Personagem …/></svg>` não lança erro e gera um `<g`
  - para cada cenário e objeto do registro, renderiza sem erro
  - `alturaCabeca` de cada personagem = distância medida entre o topo do cabelo e o queixo, constantes exportadas pela ficha
- [ ] **Step 2:** Rodar e confirmar FALHA. **Step 3:** Implementar os componentes. **Step 4:** Rodar e confirmar que passa.
- [ ] **Step 5:** `Catalogo.tsx`: composição estática 1080×1920 com grade de todos os personagens (expressões e variantes), cenários e objetos. Rodar `npx remotion still src/index.ts Catalogo out/catalogo.png --frame=0` e conferir a imagem: tudo legível, sem peças fora do lugar, estilo de blocos coerente com o spike.
- [ ] **Step 6:** Commit `feat(biblioteca): família, cenários, objetos e catálogo`.

---

### Task 7: Composição do episódio

**Files:**
- Create: `src/texto/Premissa.tsx`, `Carimbo.tsx`, `Balao.tsx`, `Legenda.tsx` (portados do spike; balão com nome do personagem fora de cena), `src/Episodio.tsx`, `src/Root.tsx`, `src/index.ts`, `ferramentas/indexar.ts`, `ferramentas/carregar.ts`, `episodios/EP000/*` (episódio-exemplo), `test/indexar.test.ts`

**Interfaces:**
- Consumes: todo o motor e a biblioteca.
- Produces:
  ```ts
  carregarEpisodio(numero: string, raiz?: string): Episodio      // lê episodios/<n>/*.json + public/episodios/<n>/linha.json
  indexarEpisodios(raiz?: string): string                        // gera o conteúdo de src/episodios.gerado.ts
  ```
  `<Episodio ep={Episodio} />`: mundo (cenário do plano, objetos, elenco) sob a câmera; textos na tela (premissa enquanto o narrador a lê e nos 30 quadros finais; carimbo; balão das falas de personagem; legenda palavra a palavra das falas do narrador, exceto a premissa); `<Audio src={staticFile(\`episodios/${n}/mix.wav\`)} />` quando o arquivo existir. `Root.tsx` registra `Catalogo` e uma `<Composition id={numero} fps={60} width={1080} height={1920} durationInFrames={duracaoEmQuadros(linha)}>` para cada entrada de `episodios.gerado.ts`, que só inclui episódios com `linha.json`.
  EP000: a história do spike reescrita no formato "Na minha cidade, quem joga videogame vira personagem do jogo", com 5 etapas, a família, pelo menos uma ação de cada tipo e um pedido de inscrição falado pelo Caio no último quarto.

- [ ] **Step 1: teste que falha** `test/indexar.test.ts`: numa pasta temporária com `EP000` (com linha.json) e `EP001` (sem), `indexarEpisodios` gera código que importa só `EP000`.
- [ ] **Step 2:** Rodar e confirmar FALHA. **Step 3:** Implementar. **Step 4:** Rodar e confirmar que passa.
- [ ] **Step 5:** Escrever `episodios/EP000/` (roteiro, planos, episódio). Gerar `linha.json` com a Task 9 quando ela existir; até lá, usar uma `linha.json` sintética com tempos fixos, commitada em `test/fixtures/` e copiada para `public/`. Renderizar stills dos quadros 0, metade e último e conferir que o último quadro é igual ao primeiro.
- [ ] **Step 6:** Commit `feat: composição do episódio e EP000`.

---

### Task 8: Boletim e verificação

**Files:**
- Create: `src/verificacao/boletim.ts`, `ferramentas/verificar.ts`, `test/boletim.test.ts`

**Interfaces:**
- Consumes: motor, `Episodio`, `MedicaoSom` (Task 10).
- Produces:
  ```ts
  interface MedicaoSom { quedaDb: number; lufs: number; picoDbfs: number }
  interface Item { criterio: string; valor: string; alvo: string; situacao: "ok" | "falhou" | "aviso"; dica?: string }
  gerarBoletim(ep: Episodio, som?: MedicaoSom): Item[]
  ```
  `tsx ferramentas/verificar.ts EP001 [--video]` imprime a tabela, grava `episodios/EP001/boletim.md` e sai com código 1 se houver "falhou". Sem `--video`, os três critérios de som ficam como "aviso: não medido". Todos os alvos vêm das Global Constraints. O ritmo usa `mudancasNaTela` (planos, ações, objetos, falas e volta da premissa). Close = quadros com `cam.alvo` começando com `rosto:`. Rosto no 1º quadro = `alturaCabeca × escala × z / 1920`.

- [ ] **Step 1: testes que falham**, cada um alterando o EP000 em memória:
  - EP000 válido → nenhum "falhou" sem som
  - remover metade dos planos → `Ritmo` falhou e a dica menciona "planos ancorados em palavras"
  - premissa "Na casa da vó…" → `Premissa` falhou
  - só 4 carimbos → `Escalada` falhou; carimbos fora de ordem → falhou
  - narrador dizendo "se inscreve" → `Inscrição` falhou; o Caio dizendo "se inscreve" a 40% do vídeo → falhou; o Caio a 80% → ok; dois pedidos → falhou
  - `linha.total = 30` → `Duração` falhou
  - `som = { quedaDb: 2.5, lufs: -14.3, picoDbfs: -1.2 }` → três ok; `lufs: -16` → falhou; `picoDbfs: -0.5` → falhou
- [ ] **Step 2:** Rodar e confirmar FALHA. **Step 3:** Implementar. **Step 4:** Rodar e confirmar que passa.
- [ ] **Step 5:** Rodar `npx tsx ferramentas/verificar.ts EP000` e ajustar o **EP000** (dados, não código) até passar em tudo, exceto o som.
- [ ] **Step 6:** Commit `feat: boletim do episódio`.

---

### Task 9: Voz de rascunho e contrato da ElevenLabs

**Files:**
- Create: `ferramentas/voz/rascunho.ps1`, `ferramentas/voz/elevenlabs/README.md`, `test/linha.test.ts`

**Interfaces:**
- Produces: `powershell -File ferramentas/voz/rascunho.ps1 -Episodio EP000` → `public/episodios/EP000/voz/<id>.wav` (22.050 Hz, mono, 16 bits) e `public/episodios/EP000/linha.json` no contrato `Linha`. Perfis: narrador `medium/fast`, mae `high/fast`, filho `x-high/fast`, pai `low/medium`, vo `medium/slow`. Intervalo entre falas: 0,12 s; início: 0,15 s; `total` = fim da última fala + 0,6 s.
- `elevenlabs/README.md`: contrato do adaptador. Entrada: `roteiro.json`; mapa personagem → `voice_id`; endpoint "text-to-speech with timestamps"; conversão do alinhamento por caractere em palavras (início da 1ª letra de cada palavra); saída idêntica a `linha.json`; chave em `ELEVENLABS_API_KEY`.

- [ ] **Step 1:** Portar `spike-remotion/ferramentas/voz-rascunho.ps1` com os parâmetros acima.
- [ ] **Step 2: teste** `test/linha.test.ts` (roda só se `public/episodios/EP000/linha.json` existir): cada fala tem palavras em ordem crescente, a última palavra começa antes de `duracao`, e `inicio` da fala n+1 ≥ `inicio + duracao` da fala n.
- [ ] **Step 3:** Rodar a voz no EP000 com uma fala temporária contendo `Tom & Jerry <3 "aspas"`. Esperado: gera sem erro e o balão mostra o texto literal. Remover a fala temporária.
- [ ] **Step 4:** Rodar `npx vitest run test/linha.test.ts`. Esperado: passa.
- [ ] **Step 5:** Commit `feat(voz): rascunho por episódio e contrato da ElevenLabs`.

---

### Task 10: Sons, mixagem e loudness

**Files:**
- Create: `ferramentas/audio/wav.ts`, `ferramentas/audio/lufs.ts`, `ferramentas/audio/sons.ts`, `ferramentas/audio/mixar.ts`, `test/lufs.test.ts`, `test/mixar.test.ts`

**Interfaces:**
- Produces:
  ```ts
  lerWav(caminho: string): { sr: number; amostras: Float32Array }       // mono; estéreo vira média
  escreverWav(caminho: string, amostras: Float32Array, sr: number): void
  lufsIntegrado(amostras: Float32Array, sr: number): number             // BS.1770-4: K-weighting, blocos de 400 ms com 75% de sobreposição, gates -70 LUFS e -10 LU
  picoDbfs(amostras: Float32Array): number
  quedaEntreFalasDb(amostras: Float32Array, sr: number): number         // mediana - percentil 10 do RMS em janelas de 0,25 s (método do spike)
  gerarSons(destino: string): void                                      // os 6 do spike + puf, passos, giro; trilha de 40 s
  mixar(ep: Episodio, opcoes?: { sr?: number }): Float32Array           // 48 kHz
  medirSom(amostras: Float32Array, sr: number): MedicaoSom
  ```
  Mixagem: música em loop pela duração inteira; ganho da música 1,0 nos intervalos e 0,35 sob as falas, com rampa de 80 ms; falas em ganho 1,0; efeitos com o volume de `derivarEfeitos`. Depois: normalizar para -14 LUFS e aplicar um limitador com teto em -1 dBFS (look-ahead de 5 ms). Grava `public/episodios/<n>/mix.wav`.

- [ ] **Step 1: testes que falham** `test/lufs.test.ts`:
  - senoide de 1 kHz, 0 dBFS, 10 s, 48 kHz → `lufsIntegrado ≈ -3.01` (±0,1)
  - a mesma a -20 dBFS → `≈ -23.01` (±0,1)
  - 10 s de silêncio + 10 s de senoide a -20 dBFS → `≈ -23.01` (o gate exclui o silêncio)
- [ ] **Step 2: testes que falham** `test/mixar.test.ts` (EP000 com `linha` sintética e sons gerados num diretório temporário):
  - `lufsIntegrado(mix) ∈ [-15, -13]`; `picoDbfs(mix) ≤ -1`
  - `quedaEntreFalasDb(mix) ≤ 3`
  - episódio de 55 s com trilha de 40 s: RMS do último segundo > -40 dBFS (a trilha entrou em loop)
  - comprimento = `duracaoEmQuadros / 60 × 48000` (±1 amostra)
- [ ] **Step 3:** Rodar e confirmar FALHA. **Step 4:** Implementar. **Step 5:** Rodar e confirmar que passa.
- [ ] **Step 6:** Ligar `medirSom` ao `verificar.ts --video`: ele lê `mix.wav` (o render não altera o áudio, então medir o mix é equivalente; sem depender do FFmpeg).
- [ ] **Step 7:** Commit `feat(audio): sons, mixagem e normalização -14 LUFS`.

---

### Task 11: CLI do episódio (pipeline completo)

**Files:**
- Create: `ferramentas/episodio.ts`, `episodios/_modelo/` (roteiro, planos e episódio vazios comentados no README do modelo), `test/episodio.test.ts`

**Interfaces:**
- Produces: `npm run episodio -- <comando> <EPxxx>` com os comandos:
  - `novo` → copia `_modelo` para o próximo número livre (ou o informado), status `regra`
  - `voz` → roda `rascunho.ps1` (ou falha com "adaptador elevenlabs ainda não implementado" se `meta.voz = "elevenlabs"`), depois `indexar`
  - `validar` → `validarEpisodio` + boletim sem som
  - `mix` → `gerarSons` (se `public/sons` não existir) + `mixar`
  - `render` → `remotion render src/index.ts <EP> saida/<EP>.mp4`
  - `produzir` → voz, validar, mix, render e verificar --video, parando no primeiro erro; mede e imprime o tempo de render; status `produzido` só com boletim ok
  - `status` → imprime `meta.status` e o resumo do último boletim
  - `proximoNumero(raiz): string` exportada para teste

- [ ] **Step 1: teste que falha:** `proximoNumero` com EP000 e EP001 existentes → `"EP002"`; `novo` em pasta temporária cria os 3 JSON com status `regra`.
- [ ] **Step 2:** Rodar e confirmar FALHA. **Step 3:** Implementar. **Step 4:** Rodar e confirmar que passa.
- [ ] **Step 5:** Rodar `npm run episodio -- produzir EP000`. Esperado: boletim todo ok (com som), MP4 em `saida/EP000.mp4` e tempo de render impresso (meta < 3 min; registrar o valor no README).
- [ ] **Step 6:** Commit `feat: pipeline de episódio de ponta a ponta`.

---

### Task 12: As skills

**Files:**
- Create: `.claude/skills/{novo-episodio,pesquisar-formato,criar-regra,roteirizar-episodio,decupar-planos,produzir-video,pacote-publicacao,ampliar-biblioteca}/SKILL.md`; `.claude/skills/roteirizar-episodio/regras-de-escrita.md`; `.claude/skills/pesquisar-formato/coletor.js` (script do navegador)

**Interfaces:**
- Consumes: os comandos da Task 11, os contratos da Task 2 e o EP000 como exemplo canônico.

Conteúdo obrigatório de cada `SKILL.md` (frontmatter `name` + `description` com gatilhos em português; corpo com quando usar, entradas, saídas, comandos e critério de pronto, como na tabela da seção 6 do spec):
- `novo-episodio`: roda na ordem criar-regra ⏸ → roteirizar ⏸ → `voz` → decupar → produzir ⏸ → pacote. Retoma pelo `meta.status`, nunca pula aprovação e nunca entrega vídeo com boletim reprovado.
- `criar-regra`: 3–5 regras "Na minha cidade, quem X, Y" com quem é o protagonista e a ideia das 5 etapas; checa repetição contra os `episodios/*/episodio.json` existentes.
- `roteirizar-episodio`: escreve `roteiro.json` seguindo `regras-de-escrita.md`. Esse arquivo traz: premissa = título = 1ª fala; 5 etapas escalando; ≥ 1 fala de mãe brasileira; humor em duas camadas; inscrição só como piada de personagem no último quarto; final "Comenta <PALAVRA>"; sem marcas de terceiros; meta de 45–55 s (≈ 120–140 palavras faladas).
- `decupar-planos`: escreve `planos.json` a partir de `linha.json`, usando as âncoras por palavra e o vocabulário de ações. Roda `validar` em loop, corrigindo dados até o boletim sem som passar. Se faltar algo na biblioteca, para e chama `ampliar-biblioteca`.
- `produzir-video`: `produzir`, lê o boletim, corrige (dados) e repete; ⏸ mostra o MP4 ao dono.
- `pacote-publicacao`: preenche título (= premissa), descrição, 3–5 hashtags e texto do Instagram em `episodio.json`, e imprime o checklist: não marcar como infantil, conferir se o YouTube reclassificou, postar o mesmo arquivo nos Reels, anotar a data para a análise de 48 h.
- `pesquisar-formato`: o método da base de conhecimento (seção 10) com `coletor.js`. Mostra no navegador embutido as buscas de Shorts em `ytInitialData`, depois `/shorts/<id>` e a página do canal para os inscritos (nunca `/watch`); roda em segundo plano na página e consulta o resultado a cada ≤ 45 s; registra se a busca foi logada. Relatório em `pesquisas/AAAA-MM-DD-<tema>.md` com a tabela de views ÷ inscritos.
- `ampliar-biblioteca`: adiciona expressão, pose, variante, objeto ou cenário. Ordem: registro → componente → teste da Task 6 passa → still do Catálogo conferido → commit.

- [ ] **Step 1:** Escrever as 8 skills e os arquivos de apoio.
- [ ] **Step 2:** Revisão de consistência: todo comando citado existe no `package.json`, todo campo citado existe em `tipos.ts`, e nenhuma skill manda pular aprovação.
- [ ] **Step 3:** Commit `feat(skills): conjunto de skills do estúdio`.

---

### Task 13: Aceitação (com o dono do canal)

- [ ] **Step 1: EP001 pela orquestradora.** O dono pede "novo episódio", escolhe a regra, aprova o roteiro e aprova o vídeo. Esperado: boletim todo ok, render < 3 min (aceitável ≤ 5), pacote de publicação preenchido.
- [ ] **Step 2: EP002** com outra regra e o **pai** como protagonista, usando ≥ 4 tipos de ação incluindo `transformar`, **sem alterar nenhum arquivo em `src/`** (conferir com `git diff --stat src/`; mudanças vindas da `ampliar-biblioteca` vão em commit separado e anterior).
- [ ] **Step 3: troca de voz simulada.** Copiar a `linha.json` do EP001, multiplicar todos os tempos por 1,15 e rodar `validar` + `render`. Esperado: o boletim continua ok, sem editar `planos.json`.
- [ ] **Step 4:** Atualizar `base-conhecimento-canal-shorts-ia.md` (seção 9) com o tempo de render real e o que mudou no processo. Commit `docs: aceitação da v1`.
