#!/bin/sh
# Junta as partes de js/jogo/ (em ordem alfabética) no arquivo que o navegador carrega: js/treino.js.
# As partes compartilham o mesmo escopo (um único bloco), então nada muda no jogo.
set -e
cd "$(dirname "$0")/.."
cat js/jogo/*.js > js/treino.novo.js
node --check js/treino.novo.js
mv js/treino.novo.js js/treino.js
echo "treino.js montado: $(wc -l < js/treino.js) linhas, $(ls js/jogo/*.js | wc -l) partes"
