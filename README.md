# Planeta vivo

Simulador de evolução de planetas: da química do RNA até ecossistemas, clima, continentes e civilizações.

## Como rodar no computador

O jogo é uma página web comum (HTML + JavaScript), sem instalação. Como a simulação roda num Web Worker, o navegador precisa abrir a pasta por um servidor local (abrir o `index.html` direto não funciona):

```
cd planeta-vivo
python3 -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador.

## Como publicar

- **GitHub Pages**: crie um repositório, envie estes arquivos e ative Pages nas configurações. O jogo fica num endereço público.
- **itch.io**: compacte a pasta em .zip e envie como projeto HTML.

## Estrutura

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Página, controles e textos |
| `js/app.js` | Interface, globo, gráficos, documentário editado |
| `js/sim-worker.js` | Motor da simulação (roda em segundo plano) |
| `js/rna.js` | Era 3: química do RNA e primeiros replicadores |
| `js/celulas.js` | Era 4: células, fotossíntese, mitocôndrias, catástrofes |
| `js/ecos.js` | Era 5: ecossistemas de espécies (macroevolução, fungos, nicho) |
| `js/clima.js` | Clima por latitude, CO₂, metano, oxigênio, nutrientes, placas |
| `js/rapido.js` | Modo rápido (era das células sorteada) para milhares de histórias |
| `js/codigo.js` | Código genético (da Terra ou sorteado) |
| `js/desenho.js` | Desenho de células e criaturas |
| `js/documentario.js` | Paisagem viva e planos de câmera do documentário |

## Calibração (ABC)

Na pasta `ferramentas/`:

- `abc_run.js`: roda histórias rápidas sorteando parâmetros (Node.js). Exemplo: `node ferramentas/abc_run.js 0 100 saida.jsonl - ferramentas/p_terra.json`
- `analisa.py`: computação bayesiana aproximada (ABC) com a história da Terra
- `val.py`: probabilidades e padrões dos paleontólogos

Funciona também no Google Colab (instalando Node.js na sessão).
