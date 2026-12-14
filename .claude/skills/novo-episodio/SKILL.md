---
name: novo-episodio
description: Conduz um episódio inteiro do canal "Na minha cidade", da regra ao pacote de publicação, chamando as skills de etapa na ordem e parando nas 3 aprovações do dono (regra, roteiro, vídeo). Use quando pedirem "novo episódio", "faz o próximo episódio", "EP00x do começo ao fim", "continua o EP00x" ou "em que pé está o episódio".
---

# Novo episódio (orquestradora)

Esta skill não escreve nada sozinha: chama as skills de etapa e para nos pontos ⏸. O dono age só em 3 momentos: **escolher a regra, aprovar o roteiro e aprovar o vídeo**.

## Entradas
- "Novo episódio", com ou sem ideia do dono; ou o número de um episódio em andamento (`EPxxx`).

## Saídas
- `episodios/EPxxx/` com `episodio.json`, `roteiro.json`, `planos.json` e `boletim.md`; `saida/EPxxx.mp4`; o pacote de publicação em `episodio.json`.

## Ordem
| # | Etapa | Skill / comando | `status` depois |
|---|---|---|---|
| 1 | Regra | `criar-regra` → ⏸ **dono escolhe a regra** | `regra` (com `regra` preenchida) |
| 2 | Roteiro e storyboard | `roteirizar-episodio`, depois `storyboard-episodio` (agente `diretor-de-arte`) → ⏸ **dono aprova o roteiro** (vendo o storyboard junto) | `roteiro` → `roteiro-aprovado` |
| 3 | Voz | `npm run episodio -- voz EPxxx` | (gera `public/episodios/EPxxx/linha.json`) |
| 4 | Planos | `decupar-planos` (chama `ampliar-biblioteca` se faltar algo) | `planos` |
| 5 | Vídeo | `produzir-video` → ⏸ **dono aprova o MP4** | `produzido` → `aprovado` |
| 6 | Pacote | `pacote-publicacao` | `aprovado` → `publicado` (quando o dono postar) |

Opcional antes da etapa 1: `pesquisar-formato`, se o dono quiser checar o que está rendendo.

## Retomar
Sempre comece com `npm run episodio -- status EPxxx` (ou, sem número, veja o maior `EPxxx` em `episodios/`). Continue pelo `status` em `episodios/EPxxx/episodio.json`:

| `status` | Próximo passo |
|---|---|
| (episódio não existe) | etapa 1 (`criar-regra`; ela roda `npm run episodio -- novo`) |
| `regra` com `regra` vazia | etapa 1 |
| `regra` com `regra` preenchida | etapa 2 |
| `roteiro` | sem storyboard.md: rode `storyboard-episodio`; depois ⏸ mostre o roteiro com o storyboard e peça a aprovação (etapa 2, passo de aprovação) |
| `roteiro-aprovado` | etapas 3 e 4 |
| `planos` | etapa 5 |
| `produzido` | ⏸ mostre o MP4 e o boletim e peça a aprovação (etapa 5, passo de aprovação) |
| `aprovado` | etapa 6 |
| `publicado` | nada a fazer; lembre a análise de 48 h |

## Regras que não mudam
- **Nunca pule uma aprovação ⏸.** Cada uma precisa de uma resposta do dono no chat nesta conversa. Uma aprovação não vale para a etapa seguinte, nem para outro episódio.
- Nunca grave `roteiro-aprovado` ou `aprovado` sem essa resposta.
- **Nunca entregue vídeo com boletim reprovado.** `produzir` precisa sair com código 0 e `episodios/EPxxx/boletim.md` precisa dizer "Todos os critérios medidos passaram." antes de mostrar o MP4.
- Mudou o texto do roteiro depois de aprovado (ex.: cortar palavras para caber na duração)? Volte para `status: "roteiro"` e peça a aprovação de novo.
- Episódio é só dados. Faltou algo na biblioteca: `ampliar-biblioteca` (tarefa separada com commit próprio), depois volte à decupagem.
- Erro de som (queda, LUFS, pico) que não se resolve com dados: pare e relate ao dono.

## Pronto quando
O episódio passou pelas 6 etapas, com as 3 aprovações do dono, `saida/EPxxx.mp4` existe, o boletim com som passou inteiro e o pacote está em `episodio.json`.
