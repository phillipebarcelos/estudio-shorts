# Modelo de episodio

`npm run episodio -- novo` copia esta pasta para o proximo numero livre (EP001, EP002...).

- `episodio.json`: numero, regra do episodio, status (`regra` ao nascer) e voz (`rascunho` ou `elevenlabs`).
- `roteiro.json`: premissa ("Na minha cidade..." ou "Nessa cidade..."), 5 etapas, virada, final e falas
  (`{ id, quem, texto, emocao }`; quem = narrador, mae, filho, pai, vo ou leo).
- `planos.json`: `{ "planos": [...] }` com cenario, camera, elenco e ancoras em falas/palavras.

Vazios de proposito: as skills de roteiro e de decupagem preenchem. A pasta e ignorada pelo indexador (prefixo `_`).
