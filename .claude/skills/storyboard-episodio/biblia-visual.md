# Bíblia visual dos Kubo (para prompts de imagem)

Copie as descrições **sem mudar uma palavra** em toda cena: é o que mantém os personagens iguais de uma imagem para a outra. Mudou o visual de alguém no estúdio (`src/personagens`)? Atualize aqui no mesmo commit.

Referência de traço para anexar ao gerador de imagem: a folha de identidade do dono (pasta fontes do projeto: identidade.jpeg e bonecos). Anexe sempre que o gerador aceitar imagem de referência.

## Estilo (igual em todas as cenas)
> Cartoon de blocos "Os Kubo": personagens com cabeça quadrada de cantos arredondados (cerca de 40% da altura do corpo), corpo e membros em blocos arredondados, contorno preto grosso (#111827), cores chapadas vibrantes com sombra em dois tons, olhos grandes e brilhantes, bochechas rosadas, orelhas visíveis; mundo de blocos de brinquedo (casas, árvores e nuvens feitas de cubos); linhas limpas, cores vibrantes, alta resolução, iluminação dramática; formato vertical 9:16.

Paleta: Amarelo Solar #FFD60A, Azul Cobalto #1D63FF, Vermelho Tomate #FF3B30, Verde Esmeralda #10B981, Roxo Mãe #8B5CF6, Preto Traço #111827.

**Evite (prompt negativo):** logotipos, marcas, personagens ou interfaces de jogos de terceiros, texto escrito na imagem, realismo fotográfico, anime, mãos com dedos demais, personagens diferentes da descrição. Nunca escreva o nome de jogos de blocos de terceiros no prompt: o gerador copia a marca. Descreva o estilo pelas formas.

## Personagens
| id | Nome na tela | Descrição para o prompt (fixa) |
|---|---|---|
| `mae` | Dona Kátia | Dona Kátia, mãe brasileira de cabeça quadrada, cabelo castanho preso em coque alto com presilha roxa, brincos redondos roxos, cílios marcados, batom rosa, vestido roxo florido de manga bufante, avental lilás com babado e bolso, chinelo roxo |
| `filho` | Caio | Caio, menino de 10 anos de cabeça quadrada, boné vermelho virado para trás com mecha castanha espetada saindo, moletom amarelo com capuz e cordões, bermuda jeans azul, tênis azul com sola branca |
| `pai` | Seu Kubo | Seu Kubo, pai de cabeça quadrada, cabelo preto curto com têmporas grisalhas, óculos retangulares pretos, bigodão preto, olhar de sono, camisa polo verde, bermuda cáqui com cinto marrom, relógio no pulso, meias brancas com sandália marrom |
| `vo` | Vó Dita | Vó Dita, avó de cabeça quadrada, cabelo branco fofo e encaracolado como nuvem, óculos redondos dourados, rugas leves, colar de pérolas, casaquinho rosa de botões sobre blusa branca, saia longa azul-marinho, sapatinho vinho |
| `leo` | Leo | Leo, bebê de cabeça quadrada, cabelo castanho bagunçado e espetado, chupeta azul-clara, camiseta listrada verde-água, shortinho branco, tênis vermelho |

Alturas relativas (todos lado a lado): Seu Kubo o mais alto; Dona Kátia e Vó Dita um pouco menores; Caio na altura do ombro do pai; Leo na altura da cintura do Caio.

Variantes da biblioteca (quando a regra transforma alguém): congelado = coberto de gelo azul-claro brilhante; gigante = duas vezes maior que a casa; miniatura = do tamanho de uma caneca; pintado = coberto de respingos de tinta colorida.

## Cenários (Bairro Bloco)
| id | Descrição para o prompt |
|---|---|
| `casa` | sala e cozinha da casa dos Kubo: parede amarela clara, janela grande com céu, quadro na parede, TV num rack de madeira, sofá azul de blocos, luminária de pé; à direita a cozinha com azulejo azul-claro, geladeira branca, balcão laranja e armários; piso de tábuas de madeira |
| `rua` | rua do Bairro Bloco: casas coloridas de telhado em degraus feito de blocos, calçada cinza de lajotas, asfalto escuro com faixa tracejada, poste de luz de bloco, nuvens de cubos brancos |
| `praca` | praça do Bairro Bloco: grama verde em blocos, muro baixo de tijolos bege, banco de madeira, canteiro de flores quadradas coloridas, árvore de copa em cubos verdes, placa da cidade, céu azul com nuvens de cubos |

Hora do dia muda a luz, não o cenário: manhã (luz dourada suave), tarde (sol forte), noite (azul-escuro com luz de abajur amarela e brilho da TV).
