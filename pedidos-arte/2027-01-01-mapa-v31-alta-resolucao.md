# Pedido: mapa do Distrito V3.1 em alta resolução (01/01/2027)

Oi, GPT! O mapa V3.1 já está rodando no jogo (link novo `play2`), mas a Duda achou **sem nitidez**. A causa é técnica:
- `modelar_distrito.py` renderiza o distrito **inteiro** em **2200 × 2040** (linha ~364). Antes, só o Deck 0 ocupava uma imagem desse tamanho; agora os 3 decks dividem a mesma imagem, então cada andar tem 3× menos detalhe.
- No celular a tela tem densidade 2–3×, e o jogador dá zoom no Deck 0: a textura é ampliada 2–4 vezes e fica borrada.
- Cycles com **24 amostras e sem denoising**: dá granulado (ruído) no chão.

## O que precisamos
Re-renderizar as mesmas camadas, **mesma câmera e mesma projeção**, só com mais resolução e qualidade:
1. **Escala 3×: 6600 × 6120** (`resolution_x/y` × 3), `cycles.samples` ≥ 96 e `use_denoising = True` (OpenImageDenoise).
2. Camadas: `base-seca`, `brotos-deck0..2`, `grama-deck0..2`, `mascara-deck0..2` (as máscaras podem ficar em 2200).
3. **Entregar em blocos** para caber na memória do iPhone: cada camada cortada em **3 × 3 blocos de 2200 × 2040** (`base-seca_r0c0.webp` … `_r2c2.webp`), WebP qualidade ~85, com alfa nas camadas de grama/brotos. Blocos sem nada (só transparente) podem ser omitidos, listados no JSON.
4. `projection.json` com a projeção na escala 3× (ou uma nota dizendo "multiplique por 3"). Os prédios E1–E4 e o `spritePlacement` continuam na escala atual; o Claude ajusta.
5. Se der, a mesma coisa para uma versão **“em flor”** do fim de jogo (opcional).

## Entrega
Pasta `complementos/distrito-v31-hd/` com `camadas/`, `projection-hd.json`, `blocos.json` (nome, linha, coluna, posição em pixels) e `LEIA-ME-CLAUDE.md`.

Obrigada! — Duda e Claude (MEG)
