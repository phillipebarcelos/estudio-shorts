# Base de conhecimento: canal de shorts feitos com IA

> Fonte: transcrição do vídeo `ZBE7JIoPTtQ` (arquivo `transcricao.txt`).
> Este documento é uma **síntese** do processo descrito, para validarmos antes de virar skills.
> Legenda: ✅ = dito explicitamente no vídeo · 💡 = inferência/proposta minha · ❓ = lacuna (o vídeo não diz)

---

## 1. Visão geral

- ✅ Canal de shorts com desenhos animados no tema Roblox, em português, 100% produzido com IA (Claude + ElevenLabs).
- ✅ Em 7 dias de canal: ~390 mil views nas últimas 48h.
- ✅ Os 3 primeiros vídeos travaram no mesmo teto (~1.840–1.890 views). Depois de diagnosticar pelo painel e mudar a receita, vieram vídeos de 72 mil, 211 mil e 93 mil views.
- ✅ Tese central: **vídeo não trava por azar nem porque "o algoritmo não gosta de IA"; trava num segundo exato, e o motivo está no painel do YouTube Studio.**

O processo tem 4 fases, num ciclo:

```
 DESCOBERTA ──► PRODUÇÃO ──► PUBLICAÇÃO ──► ANÁLISE ──┐
     ▲                                                │
     └──────────── ajusta a receita ◄─────────────────┘
```

---

## 2. Fase 1: Descoberta (o que fazer)

### Passo 1 — Achar o formato que está puxando views
- ✅ Antes de produzir qualquer coisa, procurar vídeos que fizeram **muitas vezes o tamanho do próprio canal** (ex.: canal de 232 mil inscritos com um short de 3,6 milhões ≈ 15×).
- ✅ Quando o vídeo supera muito o canal, quem puxa é o **formato**, não os inscritos.
- 💡 Métrica de triagem: `views do vídeo ÷ inscritos do canal`. Quanto maior, mais forte o sinal do formato.
- ❓ Como ele buscou (manual no YouTube? ferramenta?) não é dito.

### Formato encontrado (referência)
- ✅ **Título = pergunta hipotética = primeira frase do vídeo** ("E se X fizesse Y?").
- ✅ **Escalada por dias**: dia 1, dia 2, dia 3…, cada um mais absurdo que o anterior.
- ✅ **Virada no fim.**
- ✅ **Final padrão**: sobre um painel de comentários, o personagem digita uma palavra e o narrador pede para o público comentar aquela palavra. Pedido de inscrição, quando existe, vira piada dentro da história.

### Passo 2 — Copiar a estrutura, nunca o vídeo
- ✅ O público de referência fala inglês; o dele, português. Ficou só com a **estrutura**, e a história foi escrita do zero.
- ✅ **Localização cultural** é o diferencial: piadas de "mãe brasileira" que não existem em inglês ("em casa a gente conversa", "na volta a gente compra").
- ✅ Personagens, cenário e desenho próprios, nada copiado.

---

## 3. Fase 2: Produção (linha de montagem)

### Passo 3 — Linha de montagem repetível todo dia
Fluxo, na ordem:

| # | Etapa | Quem faz | Saída | Observação |
|---|---|---|---|---|
| 1 | Ideia (a pergunta) | Humano | 1 frase | ✅ |
| 2 | Roteiro | Claude | Roteiro | ✅ **Check humano: aprovar antes de seguir** |
| 3 | Lista de planos (decupagem) | Claude | Tabela de cenas | ✅ Cada plano: o que aparece, duração, em qual palavra entra. Ex.: 49 s com 64 trocas de enquadramento |
| 4 | Desenho e animação | Claude, em código | Vídeo a 60 fps | ✅ Personagens, cenário e expressões desenhados em código, sem gerador de imagem. Bonecos de peças que giram (estilo Roblox) |
| 5 | Vozes | ElevenLabs | Áudios | ✅ Narrador = voz clonada do autor; personagens = vozes da biblioteca |
| 6 | Música e efeitos | Claude, em código | Trilha + SFX | ✅ Ex.: 222 efeitos sonoros num vídeo |
| 7 | Autoverificação | Claude | Relatório | ✅ Mede o próprio vídeo contra o alvo (trocas de imagem, tempo de rosto grande, volume) e avisa o que não bate |
| 8 | Metadados | Claude | Título, descrição, texto do Instagram | ✅ |

- ❓ Qual tecnologia renderiza o vídeo em código (Remotion? Canvas + FFmpeg? Manim?) não é dito.
- ❓ Como a música é gerada "em código" (síntese? MIDI?) não é dito.
- ❓ Como a voz é sincronizada com os planos ("em qual palavra entra") não é dito. 💡 Provavelmente usa os timestamps por palavra que a ElevenLabs devolve.
- ✅ A linha inteira virou **uma skill** ("shorts de Roblox"): você escolhe o tema e ela gera o vídeo. Ela é vendida na comunidade paga dele, então **não temos acesso a ela**; vamos reconstruir a partir do processo.

### Receita de edição que funcionou (alvos medidos)

| Critério | Antes (travado) | Referência / depois | Alvo 💡 |
|---|---|---|---|
| Ritmo: mudanças na tela a cada 10 s (corte, zoom, troca de expressão) | 4 | 13 | ≥ 13 |
| Tempo com rosto grande (close) | 0% | ⅓ a quase metade | 35–50% |
| Primeiro quadro: altura ocupada pelo rosto | personagem inteiro em ~⅕ | cabeça em ~40–50% | ≥ 40% |
| Queda de volume entre falas | 10–16 dB | quase nenhuma (sempre tem música/efeito) | ≤ 3 dB 💡 |
| Quadros por segundo | 60 | 60 | 60 |
| Estrutura do roteiro | 3 dias | 5 dias, escalando | 5 dias |
| Pedido de inscrição no meio | sim | não | nunca |
| Final | — | pedido de comentário de 1 palavra | sempre |
| Loop | não | último quadro emenda no primeiro | sempre |
| Duração | mais curta | ~49 s | 45–55 s 💡 |

- ✅ Achado importante: **qualidade de animação não era o problema** (mesmo fps, mesma técnica de bonecos, a câmera dele até se mexia mais). O problema era ritmo, rosto, primeiro quadro e som.
- ✅ Ele mudou várias coisas de uma vez (inclusive trocou vozes grátis por ElevenLabs e alongou a história), então **não dá para saber qual mudança pesou mais**.

---

## 4. Fase 3: Publicação

### Passo 8 — Mesmo arquivo em vários lugares
- ✅ Os mesmos vídeos postados como **Reels no Instagram**: 10 Reels somaram 140 mil+ views; um deles foi melhor no Instagram que no YouTube.
- ✅ Postar em mais de um lugar não custa um vídeo novo.
- 💡 TikTok seria o próximo candidato natural (não citado).
- ✅ Frequência: um vídeo por dia ("linha de montagem que você repete todo dia").

---

## 5. Fase 4: Análise e diagnóstico

### Como o YouTube distribui shorts (modelo mental)
- ✅ Mostra o short novo para um grupo pequeno. Se assistem e não deslizam, amplia para um grupo maior; senão, para. **Vários vídeos parando no mesmo número = o YouTube testou e não ampliou.**

### Passo 4 — Achar o "degrau" na curva de retenção
- ✅ Caminho: YouTube Studio → Shorts → Análise.
- ✅ Curva de retenção segundo a segundo (começa acima de 100% por causa de quem reassiste).
- ✅ Toda queda grande tem um culpado no segundo exato. No caso dele: pedido de inscrição no segundo 21 derrubou de 72% para 30% (e de 88% para 50% em outro vídeo). Quem passava desse ponto ia até o fim.

### Passo 5 — Medir o vídeo que estourou contra o seu
- ✅ Pediu ao Claude para medir, **quadro a quadro e com as mesmas ferramentas**, os vídeos de referência e os dele: frequência de mudança de imagem, movimento, tempo de rosto grande, volume entre falas.
- ❓ Quais ferramentas ele usou para medir não é dito. 💡 Provável: FFmpeg (detecção de cena, volume por trecho), detecção de rosto (OpenCV/MediaPipe), scripts em Python.

### Passo 7 — Os 3 números, 48 h depois de postar

| Número | Onde | Alvo | Se estiver ruim… |
|---|---|---|---|
| Engajamento dos espectadores (% que ficou em vez de deslizar) | Studio → Shorts → Análise | ✅ > 80% (antes: 53–70%; vídeo viral: 81,6%) | ✅ o problema é o **começo** (primeiro quadro, primeira frase) |
| Duração média vs. duração do vídeo | idem | ✅ ~97% (48 s de 49 s) | ✅ volte para a **curva** e ache o degrau |
| Ação do público (curtidas, comentários, inscrições) | idem | ✅ ex.: 5.100 curtidas, 1.500 comentários, 1.900 inscrições sem pedir | ✅ se 1 e 2 estão bons e as views não sobem, **falta um convite para a pessoa fazer algo** |

### Público (dado que surpreendeu)
- ✅ O YouTube diz que quem mais assiste é homem de 35–44 anos; no primeiro vídeo, quase metade do tempo assistido foi em TV.
- ✅ Palpite dele (não confirmado): criança assistindo na TV da sala com a conta do pai. Por isso a piada de mãe funciona para 10 e para 40 anos.
- 💡 Implicação: escrever humor que funcione em duas camadas (criança e adulto).

---

## 6. Checklist resumido (os 8 passos do vídeo)

1. Ache um vídeo que fez muitas vezes o tamanho do canal. Quem puxa é o formato.
2. Copie a estrutura, nunca o vídeo.
3. Monte uma linha de montagem e repita todo dia.
4. Abra a curva e ache o seu "segundo 21".
5. Meça o vídeo que estourou contra o seu: ritmo, rosto, primeiro quadro e som.
6. Nada de inscrição no meio. Peça um comentário de uma palavra no fim e emende o último quadro no primeiro.
7. 48 h depois, confira os 3 números.
8. Poste o mesmo arquivo no Reels.

---

## 7. Cuidados 💡

- **Direitos e marcas**: o nicho usa o universo Roblox (marca de terceiros). Personagens e histórias próprias, sem copiar vídeos de outros canais, como ele fez. Vale checar as regras de uso de marca do jogo escolhido.
- **Política de conteúdo com IA**: o YouTube pede para sinalizar conteúdo sintético realista; desenho animado em geral não exige, mas voz clonada é sua, então ok. Confirmar na hora de publicar.
- **Público infantil**: se o canal atrai crianças, a marcação "feito para crianças" muda comentários e monetização, e afeta o final "comente a palavra". Decisão importante.
- **Custo**: ElevenLabs é pago (voz clonada e vozes da biblioteca).

---

## 8. Lacunas a resolver antes das skills ❓

1. ~~Tecnologia de animação/render em código.~~ → decidido, ver 9.1
2. ~~Como gerar música e efeitos "em código".~~ → decidido, ver 9.3
3. ~~Sincronização voz ↔ planos.~~ → decidido, ver 9.2
4. Ferramentas de medição do vídeo (autoverificação e comparação com a referência).
5. Como coletar as métricas do Studio (manual ou via YouTube Analytics API).
6. Tema e público do canal (ainda em aberto; define o quanto as skills serão específicas).

---

## 9. Decisões tomadas

### 9.1 Animação e render — Remotion (decidido)
- Remotion (React + SVG), 1080×1920 a 60 fps, render quadro a quadro.
- Personagens de blocos próprios em 2D (peças que giram, expressões trocáveis), estilo "mundo de blocos" sem copiar a arte do Roblox.
- O roteiro vira **lista de planos em dados** (`planos.ts`): cada plano tem início, câmera, expressão, fala, título na tela. Trocar a história = trocar a lista.
- Teste validado: `spike-remotion/` → 10 s renderizados em ~30 s.
- Licença: gratuita para pessoa física e empresas pequenas; conferir os termos atuais se o canal virar empresa.

### 9.2 Voz (decidido)
- **Agora (rascunho):** voz local do Windows (Microsoft Maria, pt-BR), grátis e offline, que informa o tempo de cada palavra. Personagens diferenciados por tom e velocidade. Serve só para testar o ciclo sem gastar créditos.
- **Sincronia:** os tempos de cada palavra definem em que quadro cada plano começa ("em qual palavra entra"), em vez de quadros escritos à mão.
- **Depois (publicação) — opções para usar a sua voz como narrador:**

| Opção | Como funciona | Dá o tempo de cada palavra? | Observações |
|---|---|---|---|
| **ElevenLabs** (o que ele usa) | Clona a sua voz a partir de alguns minutos de gravação; personagens com vozes da biblioteca | Sim (modo "with timestamps" da API) | Clonagem exige plano pago; conferir preço atual. Caminho mais testado |
| **Gravar a própria voz** | Você grava a narração no microfone; um transcritor (ex.: Whisper, local e grátis) extrai o tempo de cada palavra | Sim, via transcrição | Custo zero e a voz mais autêntica; dá mais trabalho por vídeo. Personagens ainda precisam de outra solução |
| **Cartesia** | Clonagem de voz por API, foco em baixa latência | Sim | Alternativa paga à ElevenLabs; avaliar qualidade em pt-BR |
| **Modelos abertos de clonagem** (ex.: OpenVoice, F5-TTS) | Rodam no seu PC | Não direto; usar Whisper depois | Sem custo por uso, mas qualidade em pt-BR varia e é preciso **checar a licença** (alguns proíbem uso comercial, como o XTTS) |

  💡 Recomendação: ElevenLabs para os personagens e para a narração clonada; gravar a própria voz é o plano B de custo zero.

### 9.3 Música e efeitos (decidido, proposta minha aceita por padrão)
- Gerados **em código**, estilo 8-bit (pop, whoosh, boing, impacto, trilha em loop): combinam com o visual de blocos e não têm risco de direito autoral.
- Os efeitos saem **automaticamente da lista de planos**: cada corte, zoom, troca de expressão, balão ou carimbo dispara um efeito. É assim que se chega a ~200 efeitos por vídeo sem trabalho manual.
- Mixagem: a música toca o tempo todo e abaixa um pouco sob as falas, para o volume não cair mais que ~3 dB entre elas.
- Se a trilha em código ficar fraca, trocar só a música por uma de biblioteca gratuita (YouTube Audio Library, Pixabay), checando a licença.

### 9.4 Aprendizados do teste com som (`spike-remotion/`)
- Voz do Windows: gerar em **22 kHz**; em 44,1 kHz o tempo das palavras vem dobrado.
- Os planos agora começam **na palavra** da fala (`planos.ts` → `em: { fala, palavra }`), e a duração do vídeo sai da linha do tempo da voz.
- Os efeitos saem sozinhos da lista de planos: 30 efeitos num vídeo de 23 s.
- A medição automática (`ferramentas/medir-som.mjs`) pegou o "buraco" de silêncio que o vídeo descreve: queda de ~15 dB entre falas com a música baixa. Depois do ajuste: ~4 dB, sem buracos. **Isso prova que a autoverificação funciona e deve virar etapa obrigatória da skill.**
- Próximo ajuste de som: gerar a trilha mais alta (o volume do Remotion já está no máximo) para chegar a ≤3 dB. → feito em 9.5.

## 10. Pesquisa de tema (09/12/2026)

**Fontes disponíveis:** TikTok Creative Center sem login mostra só as 3 hashtags do topo (notícias e esporte, nada útil para tema); o ranking completo exige conta de anunciante. O YouTube aposentou a página "Em alta" em julho de 2025. O Instagram não tem página pública de tendências (só dentro do app, no painel profissional). **Por isso aplicamos o Passo 1 do vídeo: procurar shorts que fizeram muitas vezes o tamanho do canal.**

**Método:** 8 buscas de shorts animados no YouTube (deslogado), filtro de vídeos recentes (até 3 semanas) com 30 mil+ views, depois o número de inscritos de cada canal. Amostra pequena, de um único dia: é sinal, não estatística.

| Views | Canal (inscritos) | Múltiplo | Formato |
|---|---|---|---|
| 922 mil / 4 dias | JuninhoRoblox (7,6 mil) | ~120× | "Nessa cidade, quem fica sem abraço desliga" |
| 528 mil / 5 dias | rtr (125) | ~4.000× | "Instalei uma peça de guerra na nuca e o mundo ficou em câmera lenta" |
| 297 mil / 1 dia | sou o léo (5,7 mil) | ~52× | "Nessa cidade o mundo para" |
| 159 mil / 4 dias | cafunando (1,8 mil) | ~87× | "Na minha cidade, quem imita fica preso imitando" (EP030, série) |
| 120 mil / 4 dias | cafunando (1,8 mil) | ~66× | "Na minha cidade, mentiu a idade, vira ela" (EP033) |
| 154 mil / 3 dias | Léo (9,3 mil) | ~16× | "Na minha cidade, o chão vira lava" |
| 139 mil / 3 sem. | Spyblok (2,6 mil) | ~53× | "Nessa cidade, aos 16 anos você aperta um botão…" |
| 247 mil / 5 dias | Queijástico (90 mil) | ~3× | "Minha cidade é uma ampulheta gigante" |
| 150–560 mil / 1–5 dias | 6 canais de 1,7–3,6 mil | 70–290× | "Popcorn Overload" (família de blocos, comida), o **mesmo vídeo** repostado por vários canais |
| 469 mil / 2 dias | SparkBloop (92 mil) | ~5× | Família de blocos dublada em PT ("Só um waffle?!") |

**Leitura:**
1. **"Na minha cidade / Nessa cidade, [regra absurda]"** é o formato em português que mais estoura em canais pequenos agora. É primo direto do "E se…" do vídeo: a premissa é o título e a primeira frase, vem uma escalada e depois uma virada, e funciona em série (EP030, EP033). Encaixa 100% na nossa linha (mundo de blocos, planos ancorados em palavras).
2. **Comédia de família em blocos** (irmãos, comida, pegadinhas) puxa muito, mas está cheia de canais que repostam o mesmo vídeo: concorrência de "fazenda de cópia".
3. Fan-animações de personagens de terceiros (ex.: MAIZEN/JJ) estão fora: não são nossas.
4. "E se…" de ciência/curiosidade está lotado e com views baixas (1–47 mil).
5. Humor de "mãe brasileira" aparece com dezenas de milhares de views no 1º dia; não medimos os inscritos.

**✅ Decisão (09/12/2026): Cidade + família.** Uma família brasileira fixa de blocos vivendo numa cidade de regras absurdas. Cada episódio: "Na minha cidade, quem [faz X], [consequência absurda]", com escalada, virada, humor de família brasileira e final pedindo comentário de uma palavra. Série numerada (EP001…).

⚠️ Riscos: muitos copiam o formato "Na minha cidade", então o pico pode estar perto. O diferencial precisa vir de **personagens fixos e humor brasileiro**. Evitar "Roblox/Minecraft" no título e na arte (marcas de terceiros).

### 9.5 Ciclo de produção fechado: o boletim (decidido)
O ciclo interno é: **roteiro → lista de planos → boletim → corrigir → render → boletim com som → entregar**.

- `npm run verificar` roda o boletim só com os dados do roteiro, em menos de 1 s e sem renderizar. `npm run verificar:video` mede também o som do vídeo renderizado. Sai com erro se algum critério obrigatório falhar, e grava `out/boletim.md`.
- Critérios e alvos (em `src/verificacao/boletim.ts`):

| Critério | Alvo | Como é medido |
|---|---|---|
| Ritmo | ≥ 13 mudanças / 10 s | inícios de plano + balões/legendas novas + volta da pergunta |
| Maior trecho parado | ≤ 1,2 s 💡 | maior intervalo entre duas mudanças |
| Close no rosto | 35–60% do tempo | planos com câmera no rosto |
| Rosto no 1º quadro | ≥ 40% da altura | geometria da cabeça × zoom do 1º plano |
| Loop | último plano = primeiro | câmera, zoom e expressão iguais |
| Final | "Comenta <palavra>…" | última fala do narrador |
| Inscrição | nenhum pedido | texto das falas |
| Som | queda ≤ 3 dB entre falas | RMS em janelas de 0,25 s do vídeo renderizado |
| Duração | 45–55 s | informativo (aviso) enquanto for teste |

- Rodada real no teste: começou com **3 reprovações** (ritmo 7,7; trecho parado de 2,2 s; som 4,1 dB). Correções: +15 planos ancorados em palavras e trilha normalizada. Resultado: **ritmo 14,1, maior pausa 1,18 s, close 53%, rosto 53%, som 3,0 dB: tudo aprovado.**
- Aprendizado de som: ao misturar dezenas de faixas, o Remotion atenua cada uma (música a -17 dB no arquivo virou -30 dB no vídeo). No teste, o equilíbrio foi feito abaixando voz e efeitos, o que deixou o vídeo **baixo no geral (mediana -27 dB)**. ⚠️ Para publicar: **mixar todo o áudio numa faixa única e normalizar para ~-14 LUFS** (referência de volume das plataformas) antes de entregar ao Remotion.
- Pendentes do ciclo 1: duração real de ~50 s (história com mais dias), mixagem em faixa única com normalização, e checar o 1º quadro no próprio render (hoje é pela geometria).
