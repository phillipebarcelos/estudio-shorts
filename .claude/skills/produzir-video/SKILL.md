---
name: produzir-video
description: Produz o vídeo final de um episódio (voz, validação, mixagem normalizada, boletim com som e render do MP4), corrige os dados até o boletim passar e mostra o MP4 para o dono aprovar. Use quando pedirem "produz o EP00x", "renderiza", "gera o vídeo", "roda o boletim com som", ou quando um episodio.json estiver com status "planos".
---

# Produzir vídeo

## Entradas
- Episódio com `roteiro.json` aprovado e `planos.json` passando em `npm run episodio -- validar EPxxx` (`status: "planos"`).

## Saídas
- `public/episodios/EPxxx/voz/*.wav`, `public/episodios/EPxxx/linha.json`, `public/episodios/EPxxx/mix.wav`.
- `episodios/EPxxx/boletim.md` (com os critérios de som medidos).
- `saida/EPxxx.mp4` (1080×1920, 60 fps).
- `status: "produzido"` em `episodio.json` (o próprio comando grava, só quando tudo passa); `"aprovado"` depois do dono aprovar.

## Passos
1. `npm run episodio -- produzir EPxxx`. Ele roda, nesta ordem, parando no primeiro erro: voz → indexar → validar → mix → `verificar --video` → checar mix → indexar → render → marcar produzido. Código 0 = tudo passou; 1 = algum passo falhou (boletim reprovado inclusive); 2 = uso incorreto.
2. Falhou? Leia a saída e `episodios/EPxxx/boletim.md`, coluna **Dica**, e corrija **só dados**:
   - ritmo, trecho parado, close, rosto, loop, escalada → `planos.json` (regras da skill `decupar-planos`);
   - duração → `roteiro.json` (skill `roteirizar-episodio`, que pede nova aprovação do dono se o texto mudar);
   - premissa, final, inscrição → `roteiro.json` (idem);
   - queda de volume, LUFS, pico → não se corrige no episódio: são da mixagem (`ferramentas/audio/mixar.ts`). Pare e relate ao dono com os números do boletim.
   - erro de estrutura (expressão, objeto ou cenário inexistente) → skill `ampliar-biblioteca`.
   Depois rode `produzir` de novo. Repita até sair com código 0.
3. Para conferir só o som sem renderizar: `npm run episodio -- mix EPxxx` e `npm run verificar -- EPxxx --video`. Para renderizar de novo: `npm run episodio -- render EPxxx`; ele recusa um mix.wav mais antigo que linha.json, planos.json ou os wav da voz, então depois de mexer em planos ou voz rode antes `npm run episodio -- mix EPxxx` (o `verificar --video` também recusa mix desatualizado). Situação geral: `npm run episodio -- status EPxxx`.
4. Confira `status: "produzido"` em `episodio.json` e que `boletim.md` diz "Todos os critérios medidos passaram." **Nunca mostre como pronto um vídeo com boletim reprovado.**
5. ⏸ **Aprovação do dono.** Diga onde está o MP4 (`saida/EPxxx.mp4`, caminho absoluto), o tempo de render e o resumo do boletim. Se der, mostre alguns quadros (`npx remotion still src/index.ts EPxxx saida/stills/EPxxx-0.png --frame=0`). O dono assiste e responde. Só grave `status: "aprovado"` quando ele aprovar no chat. Pedido de ajuste: corrija os dados, rode `produzir` de novo e peça a aprovação outra vez.

## Pronto quando
`produzir` saiu com código 0, o boletim com som passou inteiro e o dono aprovou o MP4 (`status: "aprovado"`).
