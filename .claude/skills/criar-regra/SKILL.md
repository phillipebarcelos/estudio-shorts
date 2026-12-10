---
name: criar-regra
description: Propõe 3 a 5 regras de episódio no formato "Na minha cidade, quem X, Y", sem repetir episódios já feitos, e deixa o dono escolher uma. Use quando pedirem "ideias de episódio", "cria uma regra", "qual o próximo episódio", quando o dono trouxer uma ideia solta para virar regra, ou quando um episodio.json estiver com status "regra" e a regra vazia.
---

# Criar regra

## Entradas
- Nada, ou uma ideia do dono.
- `episodios/*/episodio.json` (campo `regra`) e `episodios/*/roteiro.json` (campo `premissa`) de todos os episódios existentes, para não repetir.
- Opcional: o relatório mais recente em `pesquisas/` (skill `pesquisar-formato`), para puxar temas que estão rendendo.

## Saídas
- No chat: 3 a 5 regras candidatas.
- Depois da escolha: `episodios/EPxxx/episodio.json` com `regra` = a regra escolhida e `status: "regra"`.

## Passos
1. Leia `regra` e `premissa` de todos os episódios em `episodios/` (ignore `_modelo`). Anote temas, consequências e protagonistas já usados.
2. Escreva 3 a 5 regras. Cada uma:
   - frase "Na minha cidade, quem [faz X], [consequência absurda]" (ou "Nessa cidade, …"), curta o bastante para ser título;
   - X é algo do dia a dia de uma família brasileira; a consequência é visual e cabe no vocabulário do estúdio (ações `entrar`, `sair`, `andar`, `pular`, `cair`, `tremer`, `girar`, `transformar`; variantes como `congelado`, `gigante`, `miniatura`, `pintado`);
   - **protagonista** (mãe, filho, pai ou vó; varie em relação aos últimos episódios);
   - **ideia das 5 etapas** em uma linha cada, escalando, e a virada;
   - aviso se precisar de algo que não está em `src/biblioteca/registro.ts` (objeto, cenário, variante): isso vira tarefa da skill `ampliar-biblioteca` antes da decupagem.
3. **Cheque repetição:** descarte candidata com a mesma ação ou a mesma consequência de um episódio existente, e diga no chat com qual episódio ela foi comparada.
4. Nada de marcas, jogos ou personagens de terceiros; humor para a família inteira.
5. ⏸ **O dono escolhe uma** (ou pede outra rodada). Não escolha por ele.
6. Com a escolha:
   - episódio novo: `npm run episodio -- novo` (cria o próximo `EPxxx` a partir de `episodios/_modelo`, com `status: "regra"`);
   - grave a regra escolhida em `regra` no `episodio.json`.

## Pronto quando
O dono escolheu uma regra e ela está gravada em `episodios/EPxxx/episodio.json` (`status: "regra"`). Próxima etapa: `roteirizar-episodio`.
