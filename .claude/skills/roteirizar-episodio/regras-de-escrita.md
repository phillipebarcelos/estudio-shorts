# Regras de escrita do canal "Na minha cidade"

Leia inteiro antes de escrever um `roteiro.json`. Exemplo canônico: `episodios/EP000/roteiro.json`.

## Formato

- **Premissa = título = 1ª fala.** `premissa` começa com "Na minha cidade, quem …" (ou "Nessa cidade, …") e traz a regra e a consequência absurda numa frase só. A fala 1 é do `narrador` e tem **exatamente o mesmo texto** da `premissa`. O pacote de publicação usa a mesma frase como título.
- **5 etapas escalando.** `etapas` tem 5 itens; cada um mais absurdo que o anterior. Cada etapa abre com uma fala do narrador que anuncia o marcador ("Dia um: …", "Dia dois: …" ou "Na primeira vez…"). Os carimbos na tela ("DIA 1"…"DIA 5" ou "1ª VEZ"…"5ª VEZ") são postos depois, nos planos.
- **Virada** (`virada`): na 5ª etapa ou logo depois, a regra se volta contra quem menos esperava (ex.: no EP000 a mãe repete a frase do filho).
- **Final** (`final`): resume o fecho em uma frase (pedido de inscrição em forma de piada + pergunta do comentário).
- **Última fala:** começa com `Comenta` seguido de **uma PALAVRA em maiúsculas** ligada à piada: "Comenta CONTROLE se na sua casa também é assim!". O boletim confere que a fala começa com "Comenta" e logo depois vem uma palavra toda em maiúsculas.

## Elenco e falas

- `quem`: `narrador`, `mae` (Dona Kátia), `filho` (Caio, 10 anos), `pai` (Seu Kubo), `vo` (Vó Dita), `leo` (o irmãozinho, de chupeta: fala pouco, uma ou duas palavras). A família é "Os Kubo". O narrador fala em 1ª pessoa ("Na minha cidade…") e fica fora da tela.
- Se a história precisar de alguém de fora da família (vizinho, professora, entregador…), anote no roteiro e peça o personagem pela skill `ampliar-biblioteca` antes da decupagem.
- **Pelo menos 1 fala de mãe brasileira** (frase que toda família reconhece, do tipo "em casa a gente conversa", "na volta a gente compra"). Escreva frases novas nesse espírito; não copie de outros canais.
- **Humor em duas camadas:** cada etapa tem uma graça visual/absurda para a criança e uma piada de adulto (conta de luz, trabalho no dia seguinte, cansaço de pai e mãe). Linguagem para a família inteira; não escreva para criança pequena (o canal não é marcado como infantil).
- `id` único e curto por fala, com a inicial de quem fala e um número: `n1`, `m1`, `f1`, `p1`, `v1`… Os planos se ancoram nesses ids.
- `emocao`: uma palavra que guia a expressão nos planos (curiosa, indignada, eufórica, cansado…).
- Frases curtas (até ~12 palavras). Números **por extenso** nas falas ("Dia um", "três da manhã"): a voz lê melhor e o tempo das palavras fica certo.

## Pedido de inscrição (se houver)

- É opcional. Se houver: **no máximo 1**, falado por um **personagem** (nunca pelo narrador), como piada dentro da história e no **último quarto** do vídeo (o boletim mede `inicio / total ≥ 0,75`). Na prática: penúltima ou antepenúltima fala.
- As palavras "inscreve", "inscreva", "inscrever" e "inscrito(s)" só podem aparecer na fala do pedido (e em nenhuma, se não houver pedido): o boletim conta qualquer uma delas como pedido.

## Sem terceiros

- Nenhuma marca, jogo, personagem ou canal de terceiros em fala, título, etapa ou desenho. O mundo é o Bairro Bloco, de blocos próprios.

## Orçamento de palavras (duração 45–55 s)

Como o número foi obtido: o roteiro do EP000 tem **122 palavras** somando as 18 falas (contadas separando por espaço). Com a voz de rascunho real (`npm run episodio -- voz EP000`) a `linha.json` deu **total = 50,07 s** (inclui as pausas de 0,12 s entre falas, 0,15 s no início e 0,6 s no fim). Taxa: 122 ÷ 50,07 = **2,44 palavras/s** (a 1ª versão, com 147 palavras, deu 59,57 s = 2,47/s: estourou os 55 s).

| Duração | Palavras (× 2,44) |
|---|---|
| 45 s (mínimo) | 110 |
| **50 s (alvo)** | **122** |
| 55 s (máximo) | 134 |

**Regra: escreva 115–128 palavras, mirando 122. Nunca passe de 130** (≈ 53,3 s, margem para as falas mais lentas do pai).

**Pausas dentro da fala:** os planos só se ancoram no começo das palavras, então uma pausa longa entre duas palavras da mesma fala não tem como ser quebrada e reprova o boletim (trecho parado > 1,2 s). Evite vírgula no meio de fala de personagem com voz mais lenta (pai, vó) e vocativo no fim ("…, meu bem"); prefira frases curtas, sem pausa interna.

Contar as palavras (Git Bash, na raiz do estúdio):

```bash
node -e 'const r=require("./episodios/EPxxx/roteiro.json");console.log(r.falas.reduce((s,f)=>s+f.texto.trim().split(/\s+/).length,0))'
```

Conferir a duração real depois da voz:

```bash
npm run episodio -- voz EPxxx
node -e 'console.log(require("./public/episodios/EPxxx/linha.json").total)'
```

- `total` fora de 45–55 s (ou o boletim reprovando em **Duração**): corte (ou acrescente) palavras no `roteiro.json` e rode `voz` de novo, até passar. Corte primeiro repetições e falas do narrador que só descrevem o que a imagem mostra; nunca corte a premissa, os 5 marcadores de etapa, a fala de mãe, o pedido de inscrição nem o "Comenta".
- A taxa vale para a voz de rascunho. Ao trocar de voz (ElevenLabs), recalcule: palavras ÷ `total` do primeiro episódio com a voz nova, e atualize esta tabela.
