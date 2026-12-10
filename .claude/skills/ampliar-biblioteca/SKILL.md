---
name: ampliar-biblioteca
description: Adiciona à biblioteca do estúdio uma expressão, pose, variante, objeto, cenário ou personagem coadjuvante que um episódio precisa e que ainda não existe (registro + desenho + teste + still do Catálogo + commit). Use quando a decupagem ou o validar acusarem algo inexistente ("expressão X não existe", "tipo X desconhecido", "cenário X não existe"), quando o roteiro pedir alguém fora da família (vizinho, professora, entregador…), ou quando pedirem "cria um objeto", "novo cenário", "nova expressão", "novo personagem", "amplia a biblioteca".
---

# Ampliar biblioteca

Episódio é só dados. Quando um episódio pede algo que não existe, **o item entra na biblioteca por esta skill, como tarefa separada**; nunca edite componente para um episódio específico nem desenhe dentro da pasta do episódio.

## Entradas
- O pedido: tipo do item (expressão, pose, variante, objeto, cenário, personagem), nome (minúsculas, sem acento, com hífen se precisar, ex.: `maos-na-cintura`) e para que episódio/cena serve.

## Saídas
- O nome novo no registro, o desenho no componente, `saida/stills/catalogo.png` conferido, a lista da `decupar-planos` atualizada e um commit.

## Onde cada item mora
| Item | Registro (`src/biblioteca/registro.ts`) | Desenho |
|---|---|---|
| Expressão | `EXPRESSOES` | `src/personagens/Rosto.tsx` (`EXPRESSOES`: olhos, sobrancelhas, boca) |
| Pose | `POSES` | `src/personagens/Personagem.tsx` (`POSES`: ângulos dos dois braços) |
| Variante | `VARIANTES` | cor em `paleta()` de `src/personagens/Personagem.tsx`; tamanho em `ESCALA` de `src/motor/elenco.ts` |
| Objeto | `objetos` | `src/cenarios/Objeto.tsx` (`OBJETOS`) |
| Cenário | `cenarios` | novo `src/cenarios/<Nome>.tsx` + mapa `CENARIOS` em `src/cenarios/Cenario.tsx` (dia e `noite`) |

Expressões, poses e variantes valem para todos os personagens.

## Personagem novo (coadjuvante pedido pela história)
O elenco fixo é a família Kubo (`mae` Dona Kátia, `filho` Caio, `pai` Seu Kubo, `vo` Vó Dita, `leo`). Os desenhos de `fontes/` são o **modelo de estilo**: quando a história pede alguém novo, monte-o com as mesmas peças.
1. **Ficha:** crie `src/personagens/<id>.ts` (`FichaVisual` de `src/personagens/ficha.ts`) combinando as peças que já existem: `cabelo` (`Penteado` em `Cabelo.tsx`), `roupa`, `manga`, `baixo`, `pes`, `extras` (em `Corpo.tsx`), traços do `rosto` (óculos, bigode, cílios, rugas…) e cores. Só desenhe peça nova (em `Cabelo.tsx` ou `Corpo.tsx`) se nenhuma combinação servir; peça nova fica disponível para todos.
2. **Silhueta própria:** o coadjuvante precisa ser reconhecível ao lado da família: cor de roupa que ninguém da família usa e um traço marcante (chapéu, avental de trabalho, uniforme).
3. **Medidas:** deixe `alturaCabeca`/`alturaCorpo` em 0, rode o teste de medidas para ler os valores reais e copie-os para a ficha e para o registro.
4. **Ligações:** `Personagem` em `src/motor/tipos.ts`, `FICHAS` em `Personagem.tsx`, `personagens` no registro, `NOMES`/`FUNDO`/`COR_NOME` em `src/texto/Balao.tsx`, `NOME` em `src/verificacao/boletim.ts`, perfil de voz em `ferramentas/voz/rascunho.ps1`, a lista de elenco em `.claude/skills/roteirizar-episodio/regras-de-escrita.md` e o teste de fichas em `test/biblioteca.test.tsx`.
5. **Catálogo:** se a linha de expressões ou os grupos de poses não couberem mais, ajuste o layout de `src/Catalogo.tsx`.

## Passos (nesta ordem)
1. **Registro:** acrescente o nome na lista certa de `src/biblioteca/registro.ts`.
2. **Componente:** desenhe no arquivo da tabela, no estilo "Os Kubo" (`fontes/identidade.jpeg`): cabeças quadradas de cantos arredondados, contorno grosso `#111827` (`TRACO`/`T` de `src/personagens/estilo.ts`), sombra de dois tons à direita (`Forma`), olhos grandes com brilho e as cores da paleta (Amarelo Solar `#FFD60A`, Azul Cobalto `#1D63FF`, Vermelho Tomate `#FF3B30`, Verde Esmeralda `#10B981`, Roxo `#8B5CF6`). Nada de arte, marca ou personagem de terceiros.
3. **Teste:** `npm test`. O `test/biblioteca.test.tsx` renderiza toda combinação de expressão × pose × variante e todo objeto e cenário do registro; precisa passar inteiro. Rode também `npx tsc`.
4. **Catálogo:** `npx remotion still src/index.ts Catalogo saida/stills/catalogo.png` e abra a imagem (Read). Confira se o item novo aparece, legível e sem cortar. Se o Catálogo não tiver espaço para ele (ex.: 4º cenário), ajuste o layout em `src/Catalogo.tsx`.
5. **Skill de decupagem:** acrescente o nome na lista "Vocabulário da biblioteca" de `.claude/skills/decupar-planos/SKILL.md` (o `test/skills.test.ts` confere que a lista bate com o registro).
6. **Commit:** `git add` dos arquivos alterados e commit com a mensagem `feat(biblioteca): <item> <nome>`, terminando com a linha exata:
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
7. Volte para a skill que pediu (normalmente `decupar-planos`).

## Pronto quando
O item está no registro e no desenho, `npm test` e `npx tsc` passam, o still do Catálogo foi conferido, a lista da `decupar-planos` foi atualizada e o commit foi feito.
