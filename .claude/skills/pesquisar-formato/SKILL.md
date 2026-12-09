---
name: pesquisar-formato
description: Pesquisa no YouTube quais Shorts estão rendendo muito mais que o tamanho do próprio canal (views ÷ inscritos) para um tema ou formato, usando o navegador embutido só para leitura, e grava o relatório em pesquisas/. Use quando pedirem "pesquisa o formato", "o que está bombando", "acha vídeos fora da curva", "pesquisa tema", "o formato ainda funciona?", ou antes de criar regras quando o dono quiser checar tendências.
---

# Pesquisar formato

Método da base de conhecimento (`docs/base-conhecimento-canal-shorts-ia.md`, seção 10, Passo 1 do vídeo): **ache Shorts que fizeram muitas vezes o tamanho do canal; quando o vídeo supera muito o canal, quem puxa é o formato, não os inscritos.** Métrica de triagem: `views do vídeo ÷ inscritos do canal` (múltiplo).

## Entradas
- Tema ou formato a investigar (ex.: "Na minha cidade", "família de blocos", "humor de mãe brasileira").

## Saída
- `pesquisas/AAAA-MM-DD-<tema>.md` (data de hoje, tema em minúsculas com hífens).

## Navegador embutido: regras
- Antes do primeiro passo, leia a skill do navegador embutido (built-in browser) se ela estiver disponível. Use as ferramentas `mcp__Claude_Browser__*` (`navigate`, `javascript_tool`, `get_page_text`).
- **Só leitura.** Nunca digite senha, nunca poste, nunca comente, nunca curta, nunca se inscreva, nunca mude configuração. Não clique em nada que envie ou altere dados.
- **Login é do dono.** Se ele quiser a busca logada, ele mesmo entra na conta pelo navegador embutido; o Claude nunca digita credenciais nem código de verificação. A sessão fica salva entre conversas.
- **Busca logada vem personalizada** pelo histórico da conta: registre no relatório se a busca foi logada ou não (o coletor informa em `logado`). Para uma visão neutra, peça ao dono para sair da conta ou compare com a última pesquisa deslogada em `pesquisas/`.
- Nunca abra `/watch` (falha nesse contexto). Use só `/results`, `/shorts/<id>` e a página do canal.

## Passos
1. Monte 6 a 10 buscas em português ligadas ao tema, variando as palavras (ex.: "na minha cidade animação", "nessa cidade quem", "família de blocos animação", "mãe brasileira animação shorts"). Não use nomes de jogos ou marcas de terceiros nas buscas de exemplo do relatório.
2. Abra a primeira busca para o dono ver: `navigate` para `https://www.youtube.com/results?search_query=<busca>&sp=EgIQCQ%253D%253D` (busca codificada para URL; o `sp` é o filtro de tipo Shorts, `FILTRO_SHORTS` no coletor). A aba precisa ficar em `www.youtube.com`, porque o coletor busca as outras páginas na mesma origem.
   **Confirme o filtro ao vivo na primeira rodada real:** os resultados da página precisam ser Shorts (miniaturas verticais, links `/shorts/`). Se não forem, rode o coletor com `filtro: __coletor.FILTRO_RESERVA` (`EgIYAQ%253D%253D`, que filtra por duração curta, não por tipo; o coletor ainda descarta o que não é Short) e anote no relatório qual filtro foi usado.
3. Leia `coletor.js` (nesta pasta) e rode, numa chamada `javascript_tool`, o conteúdo do arquivo seguido de:
   `__coletor.iniciar({ buscas: [...as buscas...], maxPorBusca: 20, minViews: 30000, maxDias: 21 })`
   Ele volta na hora e coleta em segundo plano em `window.__pesq` (o `javascript_tool` corta em 45 s, por isso não espere dentro da chamada). **Não navegue essa aba até o fim da coleta:** trocar de página apaga `window.__pesq`.
   - Para cada busca: lê `ytInitialData` da página de resultados e fica só com Shorts (vídeo longo é descartado).
   - Para cada short com 30 mil+ views: abre `/shorts/<id>` (se redirecionar para outra página, descarta como "não é Short") e lê `ownerChannelName`, `ownerProfileUrl`, as views exatas e a data; descarta os com mais de 21 dias.
   - Para cada canal: abre a página do canal e lê os inscritos. Calcula o múltiplo.
4. Consulte `__coletor.resumo()` a cada ≤ 45 s até `estado` = `"pronto"` (ou `"parado"`/`"erro"`: leia `motivoParada` e `ultimosErros`). A coleta para sozinha com HTTP 429 ou 5 erros HTTP seguidos; para interromper antes, `__coletor.parar()`. Parou por erro HTTP: avise o dono em vez de insistir.
5. Pegue `__coletor.markdown()` (tabela) e, se precisar de detalhe, `__coletor.tabela()`. Guarde a tabela e só então confira à mão 2 ou 3 linhas do topo abrindo o short no navegador (`/shorts/<id>`).
6. Escreva o relatório `pesquisas/AAAA-MM-DD-<tema>.md`:
   - data, tema, se a busca foi **logada** (e que por isso vem personalizada), as buscas usadas e os filtros (valor do `sp` usado, até 21 dias, 30 mil+ views);
   - a tabela Views | Idade | Canal (inscritos) | Múltiplo | Título | Link (a do `__coletor.markdown()`), ordenada pelo múltiplo;
   - **Leitura:** 3 a 5 padrões (formato do título, estrutura, tipo de humor, série numerada, canais repostando o mesmo vídeo) e o que se encaixa no canal "Na minha cidade";
   - riscos (formato saturado, cópia de terceiros, marcas) e a ressalva: **amostra pequena, de um dia só: é sinal, não estatística**.
7. Mostre no chat o resumo da leitura e o caminho do relatório.

## Pronto quando
O relatório existe em `pesquisas/` com a tabela views ÷ inscritos, a indicação de busca logada ou não, a leitura dos padrões e a ressalva da amostra.
