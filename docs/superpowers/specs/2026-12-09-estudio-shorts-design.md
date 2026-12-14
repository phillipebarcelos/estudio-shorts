# Desenho: Estúdio de shorts "Na minha cidade" + conjunto de skills

Data: 09/12/2026 · Status: revisado após as respostas do dono (aguardando aprovação final)
Base: `base-conhecimento-canal-shorts-ia.md` (processo do vídeo de referência, decisões e pesquisa de tema) e o teste descartável `spike-remotion/`.

Legenda: **[decidido]** = combinado com o dono do canal · **[proposta]** = escolha minha, que ele pode corrigir.

---

## 1. Intenção e por quê

O dono do canal quer **reproduzir em um canal próprio o processo do vídeo de referência**: shorts animados feitos com IA, numa linha de produção que se repete todo dia, com qualidade garantida por medição e não por sorte. O objetivo prático é publicar **um episódio por dia** com pouco trabalho manual, aprovando só os pontos que importam (a ideia, o roteiro e o vídeo final).

O teste mostrou que o caminho técnico funciona: animação em código com Remotion, planos que entram na palavra certa da fala, efeitos gerados a partir dos planos e um boletim que reprova o que está fora da receita. Agora isso precisa virar um **estúdio definitivo** e um **conjunto de skills** que ensinam o Claude a operá-lo.

### O canal [decidido]
- **Formato:** "Na minha cidade, quem [faz X], [consequência absurda]". A premissa é o título e a primeira frase; depois vem uma **escalada em 5 etapas**, uma virada no fim e o pedido de comentário de uma palavra.
- **Elenco fixo:** **Os Kubo**, "a família mais quadrada do Brasil": uma família brasileira de blocos vivendo numa cidade de regras absurdas, com humor de família brasileira.
- **Série numerada:** EP001, EP002…
- Idioma pt-BR; publicação no YouTube Shorts e o mesmo arquivo no Instagram Reels.
- **Não marcado como "conteúdo para crianças"** no YouTube [decidido]. O público é a família inteira, com piada em duas camadas (criança e adulto). Os roteiros evitam linguagem e temas voltados a crianças pequenas. O YouTube pode reclassificar pelo conteúdo, então o checklist de publicação lembra de conferir isso.
- **Pedido de inscrição só dentro da história** [decidido]: nunca como interrupção. No máximo um por episódio, falado por um personagem como parte da piada, no último quarto do vídeo (como os vídeos de referência, em que o pedido vira piada, às vezes com "prêmio").

### Elenco e cidade [decidido: identidade "Os Kubo", 09/12/2026]
O canal se chama **Os Kubo**. A identidade visual do dono (`C:\Projetos\TesteGame\fontes`: bonecos, identidade, banner e avatar) é o **modelo de estilo** dos personagens; o estúdio redesenha a família nesse estilo em SVG, sem precisar ser igual.

| Personagem (id) | Papel | Marca visual | Voz (rascunho) |
|---|---|---|---|
| **Mãe**, Dona Kátia (`mae`) | Protagonista na maioria dos episódios; frases de mãe brasileira | Coque com presilha roxa, brincos, vestido roxo florido, avental lilás, chinelo | Maria, tom alto |
| **Filho**, Caio, 10 anos (`filho`) | Quem sofre ou aproveita a regra; cúmplice do público; avatar do canal | Boné vermelho virado para trás, moletom amarelo, bermuda jeans, tênis azul | Maria, tom bem alto |
| **Pai**, Seu Kubo (`pai`) | Escada cômica; tenta driblar as regras | Têmporas grisalhas, óculos, bigodão, olhar de sono, polo verde, cinto, relógio, meia com sandália | Maria, tom grave |
| **Vó**, Vó Dita (`vo`) | Aparição curta; sempre sabe algo da cidade | Cabelo branco fofo, óculos redondos, colar de pérolas, casaquinho rosa, saia longa | Maria, tom bem grave e médio |
| **Irmãozinho**, Leo (`leo`) | Bebê da casa; fala uma ou duas palavras; reação visual | Cabelo bagunçado, chupeta azul, camiseta listrada verde-água | Maria, tom bem alto e lento |
| **Narrador** | Fora da tela, 1ª pessoa ("Na minha cidade…"), é a "voz do canal". **Não é o Filho** [decidido] | — | Maria neutra agora; **voz clonada do dono** na publicação |

- **Coadjuvantes** [decidido]: quando a história pede alguém de fora da família (vizinho, professora, entregador…), ele é criado pela skill `ampliar-biblioteca` com as mesmas peças de desenho (cabelo, roupa, pés, traços do rosto, cores), com uma cor e um traço marcante próprios.
- **Estilo visual** [decidido]: cabeças quadradas de cantos arredondados (cerca de 40% da altura), contorno grosso Preto Traço `#111827`, sombra em dois tons, olhos grandes com brilho, bochechas rosadas, orelhas. Paleta: Amarelo Solar `#FFD60A`, Azul Cobalto `#1D63FF`, Vermelho Tomate `#FF3B30`, Verde Esmeralda `#10B981`, Roxo Mãe `#8B5CF6`. Textos em **Fredoka** 700 (SIL OFL, guardada em `public/fontes`).
- **Cidade:** **Bairro Bloco** [decidido]: mundo de blocos próprio, sem marcas de terceiros.
- **Cenários da v1:** casa (sala e cozinha), rua com casas, praça. Novos cenários entram conforme os episódios pedirem.

---

## 2. Metas, não-metas e anti-metas

**Metas (v1)**
1. Do pedido "novo episódio" ao MP4 aprovado pelo boletim, com o humano agindo só em 3 pontos: escolher a regra, aprovar o roteiro e aprovar o vídeo.
2. Episódios de **45–55 s**, 1080×1920 a 60 fps, que passam em **todos** os critérios do boletim (seção 5).
3. Render completo em **menos de 3 minutos** na máquina atual. **[proposta]** Os 60 fps são fixos, porque é o padrão medido nos vídeos de referência; o tempo de render é a meta flexível (até 5 min é aceitável). Se passar disso, otimizar primeiro (concorrência do Remotion, menos elementos SVG) e só depois discutir o fps.
4. Áudio mixado numa faixa única e normalizado para **-14 LUFS ±1** (referência de volume das plataformas).
5. Pacote de publicação pronto: título, descrição, hashtags e texto do Instagram.
6. Trocar a voz de rascunho pela ElevenLabs **sem mudar nada além do adaptador de voz** (mesmo formato de linha do tempo).

**Não-metas (v1)**
- Publicar automaticamente no YouTube, Instagram ou TikTok: o dono posta à mão.
- O ciclo 2 automatizado (YouTube Analytics API). A skill `analisar-metricas` entra numa versão posterior, primeiro no modo manual (print do Studio).
- Integração real com a ElevenLabs: só o **contrato** do adaptador fica pronto; a implementação vem quando existir conta.
- 3D, lip-sync fiel, gerador de imagem.

**Anti-metas (falha mesmo que "funcione")**
- Copiar vídeo, personagem, arte ou roteiro de outro canal, ou usar os nomes/arte de Roblox ou Minecraft.
- Pedido de inscrição como interrupção ("se inscreve aí") ou fora do último quarto do vídeo.
- Entregar vídeo que não passou no boletim, ou pular a aprovação humana do roteiro.
- Episódios que exigem editar código de componente para existir: um episódio novo precisa ser **só dados** (roteiro + planos). Se a regra pedir um objeto ou cenário que não existe, isso vira uma tarefa separada de "ampliar a biblioteca", nunca um remendo no episódio.

---

## 3. Restrições

- Windows 10, PowerShell 5.1, Node 21, sem GPU dedicada presumida.
- Voz de rascunho: Microsoft Maria Desktop via System.Speech, **gerada em 22.050 Hz** (em 44,1 kHz o tempo das palavras vem dobrado; ver base 9.4).
- O FFmpeg que vem com o Remotion é reduzido: não tem filtros como `astats`/`loudnorm` nem o muxer `s16le`. Medições de áudio são feitas em Node sobre WAV (como em `medir-som.mjs`).
- Ao misturar muitas faixas, o Remotion atenua cada uma (base 9.5). Por isso o áudio é **pré-mixado** antes e o Remotion recebe **uma faixa só**.
- Licença do Remotion: gratuita para pessoa física. Reavaliar se o canal virar empresa.
- O ambiente de execução do Claude pode bloquear `pip install`; preferir ferramentas Node/PowerShell já presentes.

---

## 4. Abordagens consideradas

| | Abordagem | Ganho | Custo |
|---|---|---|---|
| A | Uma skill única "criar episódio" (como a do autor) | Um comando só | Longa e difícil de ajustar; aprovações enterradas no meio |
| B | Uma skill por etapa, usadas separadamente | Cada etapa se testa e melhora sozinha | O dono precisa lembrar a ordem |
| **C** | **Skills por etapa + uma orquestradora `novo-episodio`** | Simples no dia a dia e fácil de manter; pausa nos pontos de aprovação | Mais skills para manter |

**Escolhida: C [decidido].** A orquestradora conduz o episódio inteiro e para nas aprovações; cada etapa pode ser chamada sozinha para retrabalho.

Também decidido antes: animação em **Remotion** (React + SVG) [decidido]; música e efeitos **gerados em código**, estilo 8-bit [decidido]; voz de **rascunho** agora e ElevenLabs depois [decidido].

---

## 5. O estúdio (código)

### 5.1 Onde fica [proposta]
Projeto novo em `C:\Projetos\TesteGame\estudio-shorts\`, com **git próprio**. O `spike-remotion/` fica como referência e não é reaproveitado diretamente; o código útil é portado e limpo.

### 5.2 Estrutura [proposta]
```
estudio-shorts/
  package.json            scripts: voz, sons, mixar, verificar, render, episodio
  src/
    Root.tsx              registra uma composição por episódio (id = "EP001"...)
    motor/                lista de planos, câmera, resolução "plano entra na palavra", efeitos derivados
    personagens/          fichas (mae, filho, pai, vo, leo) montadas com peças: Rosto, Cabelo, Corpo, Forma
    cenarios/             Casa, Rua, Praca + objetos (props) reutilizáveis
    texto/                pergunta/premissa, carimbo "DIA X", balões, legenda palavra a palavra
    verificacao/          boletim (critérios e alvos)
  ferramentas/
    voz/                  adaptador: rascunho (Windows) | elevenlabs (contrato apenas na v1)
    sons.mjs              biblioteca de efeitos e trilhas 8-bit
    mixar.mjs             pré-mixagem: voz + efeitos + música com ducking → mix.wav normalizado
    verificar.mjs         roda o boletim (com ou sem o vídeo)
    medir-som.mjs         volume em janelas e loudness integrado
  episodios/
    EP001/
      episodio.json       metadados: número, regra, status, título, descrição
      roteiro.json        falas (quem, texto, emoção) e a estrutura (premissa, 5 etapas, virada, final)
      planos.json         lista de planos ancorados em palavras (só dados)
      boletim.md          gerado
  public/episodios/EP001/ voz/*.wav, linha.json, mix.wav (gerados)
  saida/                  EP001.mp4 (gerado)
  pesquisas/              relatórios da skill pesquisar-formato
  .claude/skills/         as skills (seção 6)
```

### 5.3 Contratos de dados [proposta]
Os episódios são **dados**, para que as skills escrevam JSON validado e não código:

- **`roteiro.json`**: `{ premissa, etapas: [5 itens], virada, final, falas: [{ id, quem: narrador|mae|filho|pai|vo|leo, texto, emocao }] }`. A primeira fala é a premissa, dita pelo narrador. A última é "Comenta <PALAVRA>…".
- **`linha.json`** (gerada pela voz, idêntica para rascunho e ElevenLabs): `{ falas: [{ id, quem, texto, arquivo, inicio, duracao, palavras: [{ texto, inicio }] }], total }`.
- **`planos.json`**: lista de `{ em: { fala, palavra? }, cenario, cam: { alvo: rosto:<personagem> | corpo:<personagem> | grupo | fixo, z, x?, y? }, elenco: { <personagem>: { expr, pose, posicao } }, carimbo?, tremor?, semEmpurrao?, efeitoExtra? }`. O motor valida o arquivo (personagem, expressão e cenário precisam existir) e falha com mensagem clara.
- **Vocabulário de ações em dados** [decidido]. Cada plano pode ter `acoes: [{ quem, tipo, em?: { fala, palavra }, duracao?, ate?, variante? }]` e `objetos: [{ id, tipo, posicao, aparece?, some? }]`. Tipos de ação da v1:

  | Ação | O que faz | Exemplo de uso |
  |---|---|---|
  | `entrar` / `sair` | personagem entra ou sai pela lateral | a Vó chega com a novidade |
  | `andar` | anda até uma posição | o pai tenta fugir da regra |
  | `pular` | arco de pulo até uma posição | o pulo que cai na palavra certa |
  | `cair` | cai ou afunda (chão, lava, buraco) | a mãe na lava do teste |
  | `tremer` | treme no lugar (susto, raiva, frio) | a reação do chefão |
  | `girar` | gira ou rodopia | comemoração |
  | `transformar` | troca para uma **variante** visual do personagem (ex.: congelado, miniatura, gigante, pintado) com um "puf" | a consequência absurda da regra |
  | `objeto` aparece / some | um objeto da biblioteca surge ou some com efeito | o celular, o controle, o bolo |

  As ações podem começar numa palavra (`em`), como os planos. Variantes e objetos vêm da biblioteca; se o roteiro pedir um que não existe, a skill `ampliar-biblioteca` cria o novo antes, e o episódio continua sendo só dados.
- Os efeitos sonoros continuam **derivados automaticamente** dos planos **e das ações** (troca de plano → som de transição do rodízio, ver 5.4; carimbo → impacto, balão → pop, pulo → boing, queda → splash, transformação → "puf", girar → giro, andar → passos), com `efeitoExtra` para casos especiais. Cada ação também conta como mudança na tela para o critério de ritmo do boletim.

### 5.4 Áudio [proposta]
`mixar.mjs` gera um `mix.wav` único:
1. Música em loop durante todo o episódio, abaixando sob as falas (ducking).
2. Falas no tempo da `linha.json`; efeitos nos quadros derivados dos planos.
3. Normalização para **-14 LUFS integrado** (medição ITU-R BS.1770 implementada em Node) com limitador para o pico não passar de -1 dBFS.
4. O Remotion usa só `<Audio src="mix.wav">`.

#### Transições e som das transições [decidido: 10/12/2026, comparação com canais de referência]
Transição é **suave e baixa**: o olho percebe a troca, o ouvido quase não. Regras fixas do motor (`src/motor/transicao.ts`, `src/motor/efeitos.ts`):

- **Imagem.** Nada de corte seco. No mesmo cenário o plano anterior **dissolve** em 10 quadros (0,17 s); com cenário novo ele **desliza** para a esquerda esmaecendo enquanto o novo entra da direita, em 16 quadros. A transição nunca passa da metade do plano que entra. A câmera entra 4% mais perto e assenta suave (16 quadros). O 1º plano não tem transição (o loop emenda).
- **Um som só por troca de plano** (câmera, expressão ou cenário), com volume **0,035**: sempre o mais baixo de todos os efeitos.
- **Rodízio de sons suaves**, sem agudo áspero e com ataque macio, para não repetir o mesmo som seguido. Cenário novo usa sempre `sopro`, que acompanha o deslize.

  | Som | Como soa |
  |---|---|
  | `toque` | batidinha de madeira (marimba) |
  | `bolha` | bolhinha subindo |
  | `sopro` | ar passando, filtrado |
  | `deslize` | glissando macio de baixo para cima |
  | `brilho` | duas notas de sininho |

- **Volumes dos outros efeitos** (antes da normalização do mix): fala de personagem `pop` 0,22; carimbo `impacto` 0,45; tremor 0,35; pulo `boing` 0,25; queda `splash` 0,4; `puf` 0,45; `passos` 0,25; `giro` 0,22; pop do loop 0,2. O `whoosh` antigo e o `boing` na troca de expressão saíram das transições (ficam só para `efeitoExtra`).
- **Ação contínua soa uma vez** [14/12/2026]: várias ações iguais da mesma pessoa emendadas (ex.: o giro que "não para", feito de muitos `girar`) tocam o som só na primeira.
- **Compressor leve na voz** [14/12/2026] (limiar -24 dB, razão 3:1): deixa a fala uniforme e mantém a queda entre falas abaixo de 3 dB sem subir a música, que continua a -22 dB e 0,15 sob a fala.
- Mudar essas regras é mudança do motor (commit próprio, testes em `test/efeitos.test.ts` e `test/transicao.test.ts`), nunca ajuste dentro de um episódio.

### 5.5 Boletim (critérios obrigatórios da v1)
| Critério | Alvo | Origem |
|---|---|---|
| Ritmo | ≥ 13 mudanças / 10 s | base 9.5 |
| Maior trecho parado | ≤ 1,2 s | base 9.5 |
| Close no rosto | 35–60% do tempo | base 9.5 |
| Rosto no 1º quadro | ≥ 40% da altura | base 9.5 |
| Loop | último plano = primeiro | base 9.5 |
| Premissa | 1ª fala do narrador começa com "Na minha cidade" ou "Nessa cidade" | formato [decidido] |
| Escalada | 5 carimbos de etapa, em ordem | formato |
| Final | última fala: "Comenta <PALAVRA>…" | base |
| Inscrição | no máximo 1 pedido, falado por personagem (nunca pelo narrador), no último quarto do vídeo | decisão do dono |
| **Duração** | **45–55 s (agora obrigatório)** | base |
| Queda de volume entre falas | ≤ 3 dB | base 9.5 |
| Loudness integrado | -14 LUFS ±1 | 5.4 |
| Pico | ≤ -1 dBFS | 5.4 |

O boletim roda **antes do render** (critérios de dados, < 1 s) e **depois** (som). Sai com erro se algum critério falhar; a orquestradora não entrega vídeo reprovado.

### 5.6 Voz
- `voz/rascunho.ps1`: porta o gerador do teste, com um perfil por personagem (tom e velocidade).
- `voz/elevenlabs` (v1: só o contrato e um README): recebe o roteiro, chama o modo "with timestamps", converte o alinhamento por caractere em palavras e escreve a mesma `linha.json`. Chave da API via variável de ambiente, nunca no código.
- A escolha do adaptador vem de `episodio.json` ou de um padrão no `package.json`.

---

## 6. As skills

Todas ficam em `estudio-shorts/.claude/skills/`. Cada skill diz quando usar, o que lê e escreve, os comandos que roda e o critério de pronto.

| Skill | Entrada | Saída | Pronto quando |
|---|---|---|---|
| **`novo-episodio`** (orquestradora) | "novo episódio" (com ou sem ideia) | EP pronto + pacote | Passa por todas as etapas abaixo, parando em ⏸ |
| `pesquisar-formato` | tema ou formato a investigar | `pesquisas/AAAA-MM-DD-<tema>.md` | Tabela de vídeos fora da curva (views ÷ inscritos) e leitura dos padrões; método da base, seção 10. **Ferramenta [proposta, já testada]:** o navegador embutido do app, sem login, com um script na página do YouTube que lê `ytInitialData` das buscas de Shorts e, para cada short, `/shorts/<id>` (canal) e a página do canal (inscritos). `/watch` é bloqueado nesse contexto; as buscas rodam em segundo plano na página e o resultado é consultado aos poucos (limite de 45 s por execução). Sem chave de API. |
| `criar-regra` | nada ou uma ideia | 3–5 regras candidatas no formato "Na minha cidade, quem X, Y" | ⏸ **o dono escolhe uma** |
| `roteirizar-episodio` | regra escolhida | `roteiro.json` + `episodio.json` | Premissa, 5 etapas de escalada, virada e final; humor de família brasileira; ⏸ **o dono aprova o roteiro** |
| `storyboard-episodio` (agente `diretor-de-arte`) [decidido: 14/12/2026] | roteiro escrito | storyboard.md | Diretor de arte e ilustrador: 8 a 12 cenas numeradas (título; prompt com personagens, ação, cenário, emoção, estilo de blocos e ângulo; câmera para a decupagem), tabela de continuidade e notas de história. Roda antes da aprovação do roteiro; o dono vê os dois juntos. Os prompts usam a bíblia visual fixa (`.claude/skills/storyboard-episodio/biblia-visual.md`); as imagens o dono gera no gerador dele |
| `decupar-planos` | roteiro + `linha.json` | `planos.json` | Passa no boletim pré-render (corrige sozinho até passar) |
| `produzir-video` | episódio com planos | `mix.wav`, `saida/EPxxx.mp4`, `boletim.md` | Voz → mix → render → boletim com som aprovado; ⏸ **o dono assiste e aprova** |
| `pacote-publicacao` | episódio aprovado | título, descrição, hashtags, texto do Instagram, checklist de postagem (em `episodio.json` e no chat) | Título = premissa; sem marcas de terceiros |
| `ampliar-biblioteca` | pedido de personagem, expressão, objeto ou cenário novo | componente novo no estúdio + exemplo | Usado quando um episódio pede algo que não existe (anti-meta da seção 2) |

Ciclo 2 (v2, fora deste plano): `analisar-metricas`, que recebe um print ou os números do Studio depois de 48 h e devolve o diagnóstico (começo, curva, chamada para ação) conforme a base, seção 5. Se o dono deixar o navegador embutido logado na conta do canal, a skill pode **ler o YouTube Studio diretamente** (só leitura, sem alterar nada) em vez de depender de print.

### Navegador logado na conta do canal [decidido: viável]
- O navegador embutido do app guarda as sessões entre conversas. Se o dono **fizer login ele mesmo** (o Claude nunca digita senha), as skills podem ler páginas que exigem conta: YouTube Studio e, se ele também logar, o TikTok Creative Center completo e o Instagram.
- A sessão é tratada como do dono: só leitura, nada de mudar configuração, postar ou comentar sem pedido explícito.
- Para a `pesquisar-formato`, buscas **logadas** vêm personalizadas pelo histórico do canal. O relatório registra se a busca foi logada ou não.

### Regras de escrita que as skills carregam [proposta]
- A **premissa é o título e a primeira frase**, e o primeiro quadro já mostra o rosto grande.
- As 5 etapas sobem de absurdo; cada etapa ganha um carimbo ("DIA 1", "DIA 2"… ou "1ª VEZ"…, conforme a regra).
- Pelo menos **uma fala de mãe brasileira** por episódio; humor em duas camadas (criança e adulto).
- Pedido de inscrição só como piada dentro da história, falado por um personagem, no último quarto; o final continua pedindo **comentário de uma palavra** ligado à piada.
- Linguagem e temas para a família inteira, sem mirar crianças pequenas (o canal não é marcado como infantil).
- Sem marcas de terceiros em fala, título ou arte.
- **História e continuidade** [decidido: 14/12/2026]: a regra vale sempre e do mesmo jeito (só quem quebra sofre); toda piada aparece na imagem; a escalada sobe até a 5ª etapa; nenhum recurso volta antes de 3 episódios; uma gag visual concreta por etapa; continuidade de estado, objetos e hora do dia; loop também na fala. Texto completo em `.claude/skills/roteirizar-episodio/regras-de-escrita.md`; o diretor de arte confere no storyboard.

---

## 7. Como validamos a v1

1. **EP001 de ponta a ponta** pela orquestradora, com o dono aprovando nos 3 pontos: o boletim passa tudo e o render leva menos de 3 minutos.
2. **EP002 com outra regra e outro protagonista** (ex.: o pai), sem tocar em código de componente: isso prova que episódio é só dados. O episódio precisa usar pelo menos 4 tipos de ação diferentes, incluindo `transformar`.
3. **Troca de voz simulada:** uma `linha.json` gerada com outros tempos (ex.: velocidade diferente) re-sincroniza o vídeo sem editar os planos.
4. **Boletim reprova de propósito:** um planos.json com ritmo baixo precisa falhar com dica clara.

---

## 8. O que fica a cargo de quem constrói

- Arquitetura interna dos componentes, desenho exato dos novos personagens e cenários (dentro do estilo "Os Kubo" da seção 1).
- Desenho dos sons e da trilha, desde que gerados em código.
- Implementação do LUFS (BS.1770) e do limitador.
- Nomes de scripts, organização de testes e validação de JSON.
- Como a orquestradora registra o progresso (`episodio.json` com status é a sugestão).
