---
name: decupar-planos
description: Escreve o planos.json de um episódio (planos ancorados em palavras, câmera, elenco, ações, objetos e carimbos) a partir do roteiro e da linha.json da voz, e corrige os dados até o boletim sem som passar. Use quando pedirem "decupa", "faz os planos", "lista de planos do EP00x", quando o roteiro estiver aprovado (status "roteiro-aprovado"), ou quando o boletim reprovar em ritmo, trecho parado, close, rosto, loop ou escalada.
---

# Decupar planos

## Entradas
- `episodios/EPxxx/roteiro.json` aprovado (`status: "roteiro-aprovado"`).
- `public/episodios/EPxxx/linha.json`, gerada por `npm run episodio -- voz EPxxx` (rode se não existir ou se o roteiro mudou). Os índices de palavra vêm do array `palavras` de cada fala **nesta linha**, contando de 0.
- storyboard.md do episódio (skill `storyboard-episodio`), se existir: a linha **Câmera no estúdio** de cada cena é o ponto de partida dos planos daquele momento, e a tabela de continuidade diz quem está em cena e em que estado.
- `src/biblioteca/registro.ts`: o que existe na biblioteca (a lista abaixo é cópia; o registro manda).
- Exemplo canônico: `episodios/EP000/planos.json` (52 planos, 3 objetos).

## Saída
`episodios/EPxxx/planos.json` = `{ "planos": [...], "objetos": [...] }` e `status: "planos"` em `episodio.json`.

## Contrato de um plano (`src/motor/tipos.ts`)
- `em`: `{ fala, palavra? }`: o plano começa nessa palavra (`palavra` = índice 0-based em `linha.json`; sem `palavra` = início da fala). O 1º plano sempre começa em 0. As âncoras precisam vir em ordem crescente.
- `em.depois` (opcional): segundos depois do início da palavra, para cortar dentro de um silêncio longo da voz (ex.: o fim de uma fala que a voz alonga). Precisa cair dentro da fala. Nunca use planos idênticos de 1 quadro para enganar o medidor de trecho parado: o corte tem que mudar algo na tela.
- `cenario`: um dos cenários da lista.
- `cam`: `{ alvo, z, x?, y? }`. `alvo` = `rosto:<quem>` (close), `corpo:<quem>`, `grupo` ou `fixo` (centro em `x`,`y` do mundo). Para `rosto`/`corpo`, o personagem precisa estar no `elenco` do plano.
- `elenco`: `{ <quem>: { expr, pose, posicao, variante? } }` = quem está na tela **neste plano**. `posicao` = x no mundo (0–1080; o chão fica em y 1450). O estado não passa de um plano para o outro: depois de `andar` ou `transformar`, repita a nova `posicao`/`variante` no elenco dos planos seguintes.
- `acoes`: `[{ quem, tipo, em?, duracao?, ate?, variante?, lado? }]`. Sem `em`, a ação começa com o plano; só vale dentro do plano onde foi escrita. `ate` = x final (`andar`, `pular`); `lado` = `esquerda`/`direita` (`entrar`, `sair`); `variante` é obrigatória em `transformar`; `duracao` em segundos.
- `carimbo`: texto da etapa ("DIA 1"…). Repetir o mesmo carimbo em planos seguidos conta uma vez.
- `tremor`, `semEmpurrao` (sem zoom lento), `efeitoExtra`: `{ som, volume? }` com `som` entre `pop`, `whoosh`, `boing`, `impacto`, `splash`, `puf`, `passos`, `giro`, `sopro`, `toque`, `bolha`, `deslize`, `brilho`. As transições entre planos (dissolver/deslizar) e o som delas são automáticos e baixos (spec 5.4): não use `efeitoExtra` para "som de corte".
- `objetos` (no topo do arquivo): `[{ id, tipo, posicao: { x, y }, aparece: { fala, palavra? }, some? }]`.

## Vocabulário da biblioteca
- Personagens: `mae`, `filho`, `pai`, `vo`, `leo`
- Expressões: `feliz`, `curiosa`, `determinada`, `assustada`, `confusa`, `brava`, `vidrada`, `cansada`
- Poses: `solto`, `cima`, `cruzados`, `celular`, `apontando`, `maos-na-cintura`
- Variantes: `normal`, `congelado`, `gigante`, `miniatura`, `pintado`
- Cenários: `casa`, `rua`, `praca`
- Objetos: `celular`, `controle`, `bolo`, `placa`, `relogio`
- Ações: `entrar`, `sair`, `andar`, `pular`, `cair`, `tremer`, `girar`, `transformar`

**Faltou algo** (expressão, pose, variante, objeto, cenário)? Pare a decupagem e chame a skill `ampliar-biblioteca`. Nunca edite componente dentro do episódio nem invente nome fora da lista.

## Alvos do boletim (`ALVOS` em `src/verificacao/boletim.ts`)
- **Ritmo ≥ 13 mudanças a cada 10 s** (≥ 65 num episódio de 50 s). Contam início de plano, início de ação, objeto que aparece ou some e início de fala (eventos a menos de 4 quadros um do outro contam como um). Troque câmera ou expressão nas palavras fortes.
- **Maior trecho parado ≤ 1,2 s**: quebre pausas longas com um plano numa palavra do meio.
- **Close 35–60% do tempo** (`cam.alvo` `rosto:*`).
- **Rosto no 1º quadro ≥ 40% da altura**: 1º plano em `rosto:<quem>` com zoom alto (`z` 4 para filho, pai ou vó; 3,4 para a mãe) e `semEmpurrao: true`.
- **Abertura** [em teste desde o EP002]: o 1º plano mostra o caos do Dia 5 em close no rosto de quem mais sofre (`tremor`, elenco espalhado com esse personagem por último no `elenco`, para ficar na frente); o 2º plano, numa palavra do meio da premissa, abre para o grupo; depois a história começa no Dia 1.
- **Loop**: o último plano tem `cam` e `elenco` **idênticos** ao primeiro.
- **Escalada**: exatamente 5 carimbos de etapa, em ordem ("DIA 1"…"DIA 5" ou "1ª VEZ"…"5ª VEZ"), cada um no plano da fala do narrador que anuncia a etapa.
- Use pelo menos 4 tipos de ação diferentes por episódio, com `transformar` na consequência da regra.

## Passos
1. Leia o roteiro e a `linha.json`. Para cada fala, liste as palavras e escolha onde cortar (verbos, nomes, a palavra da piada).
2. Escreva `planos.json`: abra em close no rosto, ponha os carimbos, as ações nas palavras certas, os objetos e feche com a cópia do 1º plano.
3. Rode `npm run episodio -- validar EPxxx`. Ele confere a estrutura (personagem, expressão, pose, variante, cenário, objeto e âncoras) e grava `episodios/EPxxx/boletim.md`; sai com código 1 se algo falhar.
4. Leia os erros e o boletim, **corrija os dados** (`planos.json`) seguindo a dica de cada critério e rode `validar` de novo. Repita até sair com código 0. (Duração reprovada não se corrige aqui: é com `roteirizar-episodio`.)
5. Grave `status: "planos"` em `episodio.json`.
6. Opcional para conferir: `npm run studio` e abra a composição `EPxxx`.

## Pronto quando
`npm run episodio -- validar EPxxx` sai com código 0 (todos os critérios sem som em OK; os 3 de som ficam como AVISO até o mix) e `status` é `"planos"`.
