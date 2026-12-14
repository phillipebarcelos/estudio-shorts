---
name: roteirizar-episodio
description: Escreve o roteiro.json de um episódio do canal "Na minha cidade" a partir da regra escolhida, dentro do orçamento de palavras, e para para o dono aprovar. Use quando pedirem "escreve o roteiro", "roteiriza o EP00x", "reescreve o roteiro", quando um episodio.json estiver com status "regra" e a regra preenchida, ou quando o boletim reprovar em Duração e for preciso cortar palavras.
---

# Roteirizar episódio

## Entradas
- `episodios/EPxxx/episodio.json` com `regra` preenchida (escolhida pelo dono na skill `criar-regra`).
- `regras-de-escrita.md` (nesta pasta): **leia inteiro antes de escrever**.
- `episodios/EP000/roteiro.json`: exemplo canônico do formato.

## Saídas
- `episodios/EPxxx/roteiro.json` com `premissa`, `etapas` (5), `virada`, `final` e `falas` (`id`, `quem`, `texto`, `emocao`).
- `episodios/EPxxx/episodio.json`: `status` = `"roteiro"` ao terminar de escrever; `"roteiro-aprovado"` só depois do dono aprovar.

## Passos
1. Leia a `regra` em `episodio.json` e escreva o `roteiro.json` seguindo `regras-de-escrita.md`: premissa = 1ª fala do `narrador`, 5 etapas que escalam, ≥ 1 fala de mãe brasileira, humor em duas camadas, pedido de inscrição se houver (no máximo 1, falado por personagem, no último quarto), última fala "Comenta <PALAVRA>…", nada de marcas de terceiros.
2. Conte as palavras (comando em `regras-de-escrita.md`). Meta: **115–128, alvo 123, nunca mais de 130**. Ajuste antes de gerar a voz.
3. Gere a voz e meça:
   - `npm run episodio -- voz EPxxx`
   - leia `total` em `public/episodios/EPxxx/linha.json`. Precisa ficar entre 45 e 55 s (ideal ~50 s).
   - Fora da faixa: corte ou acrescente palavras e rode `voz` de novo. Repita até caber.
4. Grave `status: "roteiro"` em `episodio.json`.
5. Rode a skill `storyboard-episodio` (agente `diretor-de-arte`). Se as notas do diretor de arte apontarem furo de história ou continuidade, corrija o roteiro e volte ao passo 2 antes de mostrar ao dono.
6. ⏸ **Aprovação do dono.** Mostre no chat a premissa, as 5 etapas, a virada e as falas numa tabela (`id`, quem, texto), mais a contagem de palavras e o `total` medido. Pergunte se aprova. Só grave `status: "roteiro-aprovado"` quando o dono disser que aprova, com as palavras dele no chat. Pedido de mudança: reescreva, volte ao passo 2 e pergunte de novo.

## Boletim reprovou em Duração depois
Se mais adiante `npm run episodio -- validar EPxxx` ou `produzir` reprovar em **Duração**: corte palavras no `roteiro.json` (ver ordem de corte em `regras-de-escrita.md`), rode `npm run episodio -- voz EPxxx`, confira `total` e rode `validar` de novo. Texto mudou: volte `status` para `"roteiro"` e peça a aprovação do dono outra vez, mostrando só o que foi cortado. Se ids ou palavras mudaram, os planos ancorados nelas precisam ser revistos (`decupar-planos`).

## Pronto quando
`roteiro.json` segue as regras, o `total` da voz está entre 45 e 55 s e o dono aprovou (`status: "roteiro-aprovado"`). Nunca marque aprovado sem a resposta do dono.
