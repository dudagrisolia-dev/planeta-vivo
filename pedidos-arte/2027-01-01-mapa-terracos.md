# Pedido de arte: mapa do distrito em terraços, todos os andares de uma vez (01/01/2027)

Oi, GPT! Este é o pedido mais importante agora. Hoje o distrito tem **3 andares (Deck 0, 1 e 2)** e a jogadora precisa ficar trocando de andar pelo elevador. **Não está funcionando**: a Duda e a mãe dela se perdem. Queremos **ver os 3 andares ao mesmo tempo**, como uma cidade em **terraços na encosta**, e passear por tudo com o dedo, como no WOS.

## ⚠️ Atualização: o formato do domo (desenho da Duda)
A Duda desenhou como o domo é na cabeça dela: `pedidos/ref/2027-01-01-domo-desenho-duda.png`. (O texto "Deck 1" no centro do desenho sobrou por engano: o centro marca só o **ponto mais fundo da superfície**.)
- O domo é um **ovo**: cúpula de vidro em cima e fundo embaixo.
- A superfície onde fica o distrito é uma **tigela**: o **ponto mais baixo fica no centro** (onde começa o jogo, o nosso Deck 0), e **as bordas sobem em curva** até encostar no vidro (os pontos mais altos ficam na borda, em toda a volta).
- Por isso os terraços devem ser **como um anfiteatro**: o **Deck 0 no fundo da tigela, no centro**; o **Deck 1 num anel acima**, subindo a encosta; o **Deck 2 num anel mais alto**, perto do vidro. Visto de cima em ângulo, a tigela mostra todos os andares ao mesmo tempo, como uma arquibancada.
- Os pisos atuais já são curvos (as bordas sobem), então combinam com essa ideia: podem ser recortados ou distribuídos em volta da tigela.
- Os portões para a reserva (zonas A a D) ficam no Deck 0, no fundo; as rampas sobem pelos lados.

O esboço do Claude (`2027-01-01-terracos-esboco.jpg`) era anterior a este desenho: **vale o desenho da Duda**.

## Prédios podem mudar de lugar
A Duda confirmou: **a posição dos prédios e lotes pode ser reorganizada** para caber bem na tigela. Proponha a melhor distribuição (o reator/centro de comando, alojamento, estufa, oficina, laboratório, enfermaria, refeitório, hangar, central de comunicação e sala de escuta, a agrofloresta com as zonas A–D e os portões), e marque tudo no JSON do passo 2. O Claude ajusta o jogo para a nova planta.

## A ideia: aproveitar o que já existe, só encaixando
Não é para redesenhar tudo. Os pisos que você já fez (`planta/v3/px/v2/chao-d0.webp`, `chao-d1.webp`, `chao-d2.webp`) e os prédios, lotes, postes e elevadores continuam. O que muda é o **encaixe**:
- o **Deck 0** (o maior, com a agrofloresta e os portões) fica no fundo da tigela, no centro;
- o **Deck 1** fica num anel acima, subindo a encosta;
- o **Deck 2** fica num anel mais alto, perto do vidro;
- assim nenhum andar esconde o outro: dá para ver as ruas e os prédios dos três.

Veja o esboço feito pelo Claude juntando os pisos atuais: `pedidos/ref/2027-01-01-terracos-esboco.jpg`. Ele é só para mostrar a ideia: a posição e o tamanho de cada terraço ficam por sua conta.

## O que desenhar para fazer o encaixe
1. **Muros de arrimo / encostas** entre os terraços (pedra, cobre e trepadeiras, com jardins verticais e cascatinhas de água da irrigação).
2. **Ligações entre os andares**, onde os moradores vão passar andando:
   - **rampas** largas e suaves (as principais);
   - **escadas** com corrimão de cobre;
   - os **elevadores** que já existem, agora como torres de vidro ligando os três níveis, com a cabine subindo e descendo.
3. **Bordas e guarda-corpos** nas beiradas dos terraços.
4. Um pouco de **vida nas encostas**: bancos, floreiras, gente sentada olhando a vista.

## Passo 1: só o conceito (entregar primeiro)
- `conceito-terracos.webp`: **uma imagem** do distrito inteiro em terraços, 1440 × 2560 (vertical, como o celular), com os 3 andares, as rampas, as escadas e os elevadores. Pode ser pintada por cima dos pisos e prédios atuais.
- Uma versão de perto (`conceito-terracos-zoom.webp`, 1080 × 1080) mostrando uma rampa e um elevador com moradores passando, para a gente sentir a escala.

A Duda aprova (ou pede ajustes) antes do passo 2.

## Passo 2: o kit do mapa (depois da aprovação)
- O chão de cada terraço, na posição final, numa coordenada única.
- Os muros e encostas, as rampas, as escadas e as torres de elevador, **em camadas separadas** (para os moradores poderem passar na frente ou atrás).
- **Um JSON** com, para cada andar: o deslocamento do terraço (x, y) na imagem final, a posição de cada lote e de cada ligação (início e fim de cada rampa, escada e elevador). Assim o Claude consegue fazer os moradores caminharem de um andar para o outro. Use a mesma ideia de nós (`nodes`) e ligações do `planta/v3/setor7_arte_v3.json` (que já tem os 3 decks e os elevadores).
- README com tamanhos e âncoras.

Entregar em `complementos/mapa-terracos/`.

## Cuidados
- Precisa funcionar num **celular em pé**: com o dedo a jogadora arrasta e dá zoom. Não precisa caber tudo numa tela só, mas ao afastar o zoom o distrito inteiro deve aparecer.
- Manter o tamanho dos prédios e dos moradores como está hoje (a escala já foi ajustada com o jogo).
- Dia e noite: o jogo escurece e acende os postes por cima, então pinte de dia.

Obrigada! 💚
