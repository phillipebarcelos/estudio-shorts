# Adaptador ElevenLabs (contrato)

Este documento descreve o adaptador que troca a voz de rascunho (`../rascunho.ps1`) pela voz de publicação.
Só o contrato está definido aqui; o adaptador ainda não está implementado.

## Entrada
- `episodios/EPxxx/roteiro.json` (`Roteiro`: `falas` com `id`, `quem`, `texto`).
- Mapa personagem → `voice_id`, em arquivo de configuração do estúdio: `narrador`, `mae`, `filho`, `pai`, `vo`, `leo`.

## Chave
A chave vem **somente** da variável de ambiente `ELEVENLABS_API_KEY`. Nunca no código, em arquivo versionado ou em argumento de linha de comando.
Sem a variável, o adaptador falha com mensagem clara antes de qualquer chamada.

## Chamada
Endpoint "text-to-speech with timestamps": `POST /v1/text-to-speech/{voice_id}/with-timestamps`, uma chamada por fala.
A resposta traz o áudio em base64 e o `alignment` por caractere (`characters`, `character_start_times_seconds`, `character_end_times_seconds`).

## Conversão do alinhamento em palavras
- Dividir `characters` em palavras separando por espaço.
- `inicio` da palavra = `character_start_times_seconds` da primeira letra da palavra, em segundos relativos ao início da fala.
- `texto` da palavra = os caracteres da palavra (pontuação colada incluída), como no rascunho.
- `duracao` da fala = duração real do áudio gerado.

## Saída (idêntica ao rascunho)
- `public/episodios/EPxxx/voz/<id>.wav`: áudio de cada fala, convertido para WAV mono 16 bits.
- `public/episodios/EPxxx/linha.json` no contrato `Linha` (`src/motor/tipos.ts`): `falas[]` com `id`, `quem`, `texto`, `arquivo`, `inicio`, `duracao`, `palavras[{texto, inicio}]`, e `total`.
- Mesmas regras de montagem da linha do tempo: início 0,15 s, intervalo 0,12 s entre falas, `total` = fim da última fala + 0,6 s.
- `meta.voz` do episódio passa a `"elevenlabs"`.

`test/linha.test.ts` valida o resultado, seja qual for a origem.
