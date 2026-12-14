---
name: pacote-publicacao
description: Prepara o pacote de publicação de um episódio aprovado (título = premissa, descrição, 3 a 5 hashtags, texto do Instagram) em episodio.json e imprime o checklist de postagem. Use quando pedirem "pacote", "metadados", "título e descrição", "texto do Instagram", "vamos postar o EP00x", ou quando um episodio.json estiver com status "aprovado".
---

# Pacote de publicação

## Entradas
- Episódio com `status: "aprovado"` (o dono aprovou o MP4) e `saida/EPxxx.mp4`.
- `episodios/EPxxx/roteiro.json` (`premissa`, `etapas`, `final`, última fala com a PALAVRA do comentário).

Status diferente de `"aprovado"`? Pare: o vídeo ainda não foi aprovado pelo dono (volte para `produzir-video`).

## Saídas (em `episodios/EPxxx/episodio.json`)
- `titulo`: **exatamente a `premissa`** (o YouTube aceita até 100 caracteres; a premissa sempre cabe).
- `descricao`: 2 a 3 frases que puxam a curiosidade sem contar a virada, a pergunta do comentário ("Comenta <PALAVRA>…") e o número do episódio.
- `hashtags`: 3 a 5, em minúsculas, sem acento, começando por `#shorts` (ex.: `#shorts`, `#naminhacidade`, `#animacao`, `#humor`, `#familia`).
- `textoInstagram`: legenda curta do Reels (premissa + pergunta do comentário + as mesmas hashtags).
- Nada de marcas, jogos ou personagens de terceiros em nenhum campo.

## Passos
1. Leia o roteiro e escreva os quatro campos em `episodio.json`, mantendo os outros (`numero`, `regra`, `status`, `voz`).
2. Mostre os campos no chat, prontos para copiar.
3. Imprima o checklist de postagem (o dono posta à mão; o Claude não posta, não comenta e não muda configuração de canal):
   - [ ] Enviar `saida/EPxxx.mp4` como Short no YouTube com o `titulo` e a `descricao`.
   - [ ] Público: marcar **"Não, não é conteúdo para crianças"**.
   - [ ] Depois de publicar, conferir no YouTube Studio se o YouTube não **reclassificou** o vídeo como infantil.
   - [ ] Postar o **mesmo arquivo** nos Reels do Instagram com o `textoInstagram`.
   - [ ] Anotar a data e a hora da postagem: a análise dos 3 números é **48 h depois** (engajamento > 80%, duração média ~97%, ação do público).
4. Quando o dono confirmar que postou, grave `status: "publicado"` e `publicacao`: `{ youtube, instagram, em, analiseEm }` (links que o dono mandar, data e hora da confirmação e a mesma hora 48 h depois). Diga a data da análise no chat.

## Pronto quando
`titulo` = `premissa`, `descricao`, `hashtags` (3–5) e `textoInstagram` estão em `episodio.json`, o checklist foi mostrado e, depois da confirmação do dono, `status` é `"publicado"`.
