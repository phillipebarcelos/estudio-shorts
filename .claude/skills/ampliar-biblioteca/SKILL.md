---
name: ampliar-biblioteca
description: Adiciona à biblioteca do estúdio uma expressão, pose, variante, objeto ou cenário que um episódio precisa e que ainda não existe (registro + desenho + teste + still do Catálogo + commit). Use quando a decupagem ou o validar acusarem algo inexistente ("expressão X não existe", "tipo X desconhecido", "cenário X não existe"), ou quando pedirem "cria um objeto", "novo cenário", "nova expressão", "amplia a biblioteca".
---

# Ampliar biblioteca

Episódio é só dados. Quando um episódio pede algo que não existe, **o item entra na biblioteca por esta skill, como tarefa separada**; nunca edite componente para um episódio específico nem desenhe dentro da pasta do episódio.

## Entradas
- O pedido: tipo do item (expressão, pose, variante, objeto, cenário), nome (minúsculas, sem acento, com hífen se precisar, ex.: `maos-na-cintura`) e para que episódio/cena serve.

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

Expressões, poses e variantes valem para os 4 personagens. Personagem novo muda o elenco fixo do canal: só com pedido explícito do dono (envolve `Personagem` em `src/motor/tipos.ts`, o perfil de voz em `ferramentas/voz/rascunho.ps1` e o Catálogo).

## Passos (nesta ordem)
1. **Registro:** acrescente o nome na lista certa de `src/biblioteca/registro.ts`.
2. **Componente:** desenhe no arquivo da tabela, no estilo de blocos do estúdio (formas retas, contorno `#1d1d2b`, cores chapadas). Nada de arte, marca ou personagem de terceiros.
3. **Teste:** `npm test`. O `test/biblioteca.test.tsx` renderiza toda combinação de expressão × pose × variante e todo objeto e cenário do registro; precisa passar inteiro. Rode também `npx tsc`.
4. **Catálogo:** `npx remotion still src/index.ts Catalogo saida/stills/catalogo.png` e abra a imagem (Read). Confira se o item novo aparece, legível e sem cortar. Se o Catálogo não tiver espaço para ele (ex.: 4º cenário), ajuste o layout em `src/Catalogo.tsx`.
5. **Skill de decupagem:** acrescente o nome na lista "Vocabulário da biblioteca" de `.claude/skills/decupar-planos/SKILL.md` (o `test/skills.test.ts` confere que a lista bate com o registro).
6. **Commit:** `git add` dos arquivos alterados e commit com a mensagem `feat(biblioteca): <item> <nome>`, terminando com a linha exata:
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
7. Volte para a skill que pediu (normalmente `decupar-planos`).

## Pronto quando
O item está no registro e no desenho, `npm test` e `npx tsc` passam, o still do Catálogo foi conferido, a lista da `decupar-planos` foi atualizada e o commit foi feito.
