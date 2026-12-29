# Partes do jogo (treino.js)

O jogo principal fica dividido aqui, por assunto. O navegador continua carregando um arquivo só, `js/treino.js`,
que é montado juntando estas partes em ordem (00, 01, 02…). Todas ficam dentro do mesmo bloco, então
funcionam exatamente como antes.

Para mudar algo: edite a parte certa e rode `tools/monta.sh` (confere a sintaxe antes de gravar).
Depois rode `python3 tools/testa-rapido.py` (com o servidor local na porta 8765) para ver se nenhuma tela quebrou.
Nunca edite `js/treino.js` direto: ele é sobrescrito na próxima montagem.

| Parte | O que tem |
|---|---|
| 00 | moedas (ícones) e abertura do bloco |
| 01 | estilos (CSS) das telas |
| 02 | Faísca, Comandante, avatar, prêmios |
| 03 | abertura, narrador, carta, prólogo, gravidade zero, conversa |
| 04 | heróis e pistas |
| 05 | menu inferior, mapa do distrito, barra superior, resgates, alarmes |
| 06 | missão do nível 1, postos de trabalho, microscópio, momentos |
| 07 | botões, início e tempo real (as barras caindo) |
| 08 | níveis dos prédios, mobília, agrofloresta |
| 09 | loja dos cristais, aceleradores, eventos (novato 7 dias e diárias), freezer |
| 10 | hangar, drones e sinais |
| 11 | capítulos da campanha |
| 115 | Caixa de Sugestões: satisfação, cartas, SOS e transferências |
| 12 | pólen estelar, Mercador do Porto, correio, botões laterais, barra de missão (fecha o bloco) |
