---
name: storyboard-episodio
description: Atua como diretor de arte e ilustrador dos Kubo e transforma um roteiro em storyboard visual numerado (uma cena por momento-chave), com prompts detalhados de imagem no estilo de blocos, plano de câmera para a decupagem e revisão de história e continuidade. Use quando pedirem "storyboard", "prompts de imagem", "diretor de arte", "ilustra as cenas", "revisa a continuidade", ou quando um roteiro.json acabou de ser escrito e ainda vai para a aprovação do dono.
---

# Storyboard do episódio (diretor de arte)

Quem faz: o agente `diretor-de-arte` (definido em `.claude/agents/diretor-de-arte.md`). Esta skill é o processo e o formato que ele segue; sem o agente, siga-a você mesmo.

## Entradas
- `roteiro.json` do episódio (premissa, etapas, virada, final, falas) e a `regra` em `episodio.json`.
- `biblia-visual.md` (nesta pasta): descrição fixa de cada personagem, cenário, estilo e prompt negativo. **Leia inteira antes de escrever.**
- Se já existir, a `linha.json` da voz (para dar o tempo de cada cena).

## Saídas
- storyboard.md na pasta do episódio, com:
  1. **Cenas numeradas** (8 a 12: abertura, uma ou mais por etapa, virada, final/loop), no formato abaixo.
  2. **Tabela de continuidade**: por cena, lugar, hora do dia, quem está, estado de cada um (variante, girando, segurando o quê) e objetos.
  3. **Notas do diretor de arte**: problemas de história e de continuidade encontrados e sugestões concretas (troca de fala, gag visual, ordem das cenas).
- Opcional: as imagens geradas, salvas como cena-01.png, cena-02.png… numa pasta storyboard dentro da pasta do episódio.

## Formato de cada cena
```
### Cena N — <Título da cena: resumo curto do que acontece>
Momento: falas <ids> ("<trecho da fala>") · etapa <n> ou abertura/virada/final

**Descrição da cena (prompt):**
- **Personagens:** <nome + descrição fixa da bíblia> com <expressão> (ex.: "Vó Dita, …, com um sorriso maroto")
- **Ação:** <o que acontece, com verbos de ação>
- **Cenário:** <descrição fixa do cenário + hora do dia + detalhes da cena>
- **Emoção:** <o sentimento que a imagem passa>
- **Estilo:** <bloco "Estilo" da bíblia, igual em toda cena>
- **Ângulo:** <instrução de câmera: plano detalhe, close, plano médio, plano geral, contra-plongée…>

**Prompt completo:** <um parágrafo só, juntando os seis itens, pronto para colar no gerador>
**Negativo:** <prompt negativo da bíblia>
**Câmera no estúdio:** <alvo e zoom para a decupagem, ex.: close no rosto da vó (z 4), grupo, corpo do pai (z 2)>
```

## Passos
1. Leia o roteiro e marque os **momentos-chave**: o gancho (premissa), cada etapa da escalada, a virada, o final e a volta do loop. Cada um vira uma cena; uma etapa com gag forte pode ter duas.
2. Para cada cena, escreva os seis itens copiando as descrições da bíblia **palavra por palavra** (personagens e cenário); varie só expressão, ação, ângulo, luz e detalhes.
3. Varie os ângulos como na decupagem: abra com close no rosto de quem puxa a história, alterne close, plano médio e plano geral, e repita na última cena o ângulo da primeira (loop).
4. Preencha a tabela de continuidade e confira cena a cena as 7 regras de "História e continuidade" de `.claude/skills/roteirizar-episodio/regras-de-escrita.md` (regra vale sempre, piada aparece na imagem, escalada sobe até o fim, sem fórmula repetida, gag visual por etapa, continuidade, loop na fala). Perguntas práticas: alguém aparece sem ter entrado? Objeto some ou troca de mão? A hora do dia volta para trás? O estado da regra (quem já gira, quem já foi transformado) regride sem motivo? Uma fala cita algo que nenhuma imagem mostra?
5. Escreva as notas do diretor de arte: cada problema com a cena, a regra quebrada (número), o porquê e uma correção concreta. Sugira pelo menos uma gag visual por etapa que ainda não esteja no roteiro.
6. Gerar as imagens: este estúdio não tem gerador de imagem ligado. Entregue os prompts para o dono colar no gerador dele (com a folha de identidade anexada como referência). Se o dono salvar as imagens como cena-NN.png na pasta storyboard, cite-as no storyboard.md.
7. Nada de nomes, marcas ou personagens de terceiros, nem nos prompts.

## Como entra no fluxo
- Roda logo depois de `roteirizar-episodio` escrever o roteiro e **antes** da aprovação do roteiro: o dono aprova roteiro e storyboard juntos. Se as notas pedirem mudança de texto, o roteiro é reescrito antes de ir para o dono.
- `decupar-planos` usa a linha **Câmera no estúdio** de cada cena como ponto de partida para os planos daquele momento.
- O storyboard não muda o status do episódio.

## Pronto quando
storyboard.md existe com 8 a 12 cenas no formato acima (os seis itens, o prompt completo, o negativo e a câmera), a tabela de continuidade e as notas do diretor de arte; e o dono viu o storyboard junto com o roteiro.
