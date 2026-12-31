# Pedido de artes para o GPT – menus gerais da Seed Station

> Pedido da Duda + Claude (31/12/2026).
> ✅ O **bloco 6** (HUD agrupado) já foi entregue em `complementos/hud-agrupado/` e já está no jogo. Obrigada!
> 👉 Agora faltam os **blocos 1 a 5** abaixo.

Oi! Preciso de mais um kit de interface para a Seed Station, no mesmo estilo dos kits `complementos/exploracao-regional` e `complementos/hud-agrupado` (cobre polido + teal + azul-marinho escuro, cantos arredondados, brilho suave, visual acolhedor e tecnológico, estilo mobile game tipo Whiteout Survival). Coloque tudo em `complementos/menus-gerais/` no repositório **seed-station-art-studio**, com um README listando os arquivos e tamanhos.

Regras gerais:
- WebP com fundo transparente, **sem nenhum texto** gravado (os textos são do jogo, em português).
- Molduras pensadas para **nine-slice**: bordas e cantos uniformes, miolo liso que pode esticar. Anote no README a margem de corte (em px) de cada moldura.
- Ícones: 256 × 256, objeto centralizado, sem moldura nem fundo, com sombra leve embaixo, legíveis em 32 px.
- Manter a mesma luz (de cima à esquerda) e a mesma paleta dos kits anteriores.

## 1. Painel de prédio (estilo WOS)
1. `painel-fundo.webp` – painel vertical grande (arredondado em cima), azul-marinho com borda cobre. ~900 × 1600.
2. `painel-cabecalho.webp` – faixa do título, cobre/azul. ~1000 × 140.
3. `botao-fechar.webp` – botão quadrado arredondado vermelho com borda dourada, **sem o X** (o jogo desenha o X). 160 × 160.
4. `palco-predio.webp` – fundo do "palco" onde fica a arte do prédio: clareira verde-teal com luz dourada no centro e vinheta escura nas bordas. 1000 × 560.
5. `medalha-nivel.webp` – medalhão dourado redondo vazio (para o número do nível). 200 × 200.
6. `aba-ativa.webp` e `aba-inativa.webp` – abas de seleção (dourada / azul apagada). 500 × 120.
7. `linha-ok.webp` e `linha-falta.webp` – faixa de requisito (neutra / com brilho vermelho suave). 1000 × 120.
8. `selo-ok.webp` (círculo verde com check) e `selo-falta.webp` (círculo vermelho com X). 96 × 96.
9. `botao-ir.webp` – botão pequeno azul claro com borda creme. 220 × 100.
10. `botao-verde.webp` – botão grande verde de "Melhorar". 800 × 200.
11. `botao-dourado.webp` – botão grande dourado de "Acelerar". 800 × 200.
12. `barra-progresso-fundo.webp` e `barra-progresso-cheia.webp` – barra de tempo de obra (fundo escuro com borda cobre / preenchimento azul brilhante). 900 × 90.
13. `card-item.webp` – cartinha de item de mobília (azul com borda cobre) e `card-item-completo.webp` (borda dourada). 300 × 380.

## 2. Ícones de recursos (todos no mesmo estilo)
Oxigênio, comida, saúde (kit médico), metal, madeira, créditos (moeda), cristal, pólen estelar, XP, combustível, kit de reparo, acelerador 5 min, acelerador 15 min, acelerador 1 h, estrela de melhoria (cheia e vazia).
(Força, moradores e oxigênio do HUD já vieram no bloco 6: não precisa refazer.)

## 3. Telas de recompensa e avisos
1. `bau-fechado.webp` e `bau-aberto.webp` – o mesmo baú do kit de exploração (`icones/recompensa.webp`), nas duas versões (aberto com brilho saindo). 512 × 512.
2. `raios-fundo.webp` – raios dourados radiais para comemoração (giram atrás do baú). 1024 × 1024.
3. `faixa-dourada.webp` – fita fina dourada horizontal para avisos rápidos no topo. 1200 × 80.
4. `selo-forca.webp` – fundo/brilho para o aviso "⚡ Força +N". 700 × 200.
5. `moldura-dialogo.webp` – caixa de fala para personagens (balão com borda cobre). 1000 × 360.
6. `moldura-confirmacao.webp` – popup pequeno de confirmação. 900 × 600.

## 4. HUD e menus do distrito
1. `barra-hud.webp` – fundo da barra superior do distrito (avatar + recursos). 1218 × 220.
2. `pilula-recurso.webp` – pílula escura arredondada para cada recurso do topo. 300 × 90.
3. `moldura-avatar.webp` – moldura dourada arredondada para a foto do líder. 220 × 220.
4. `barra-missao.webp` – barrinha de missão do canto inferior esquerdo (com espaço para um pergaminho à esquerda). 900 × 160.
5. `botao-lateral-direito.webp` – moldura dos botões Eventos/Mercador/Correio (normal e com alerta). 260 × 260.
6. `seletor-deck.webp` – fundo vertical dos botões 0/1/2 dos andares + `deck-ativo.webp` e `deck-inativo.webp`.
7. `barra-menu-inferior.webp` – fundo da barra de menu de baixo (Explorar, Heróis, Mochila…). 1218 × 200.

## 5. Perfil do líder e configurações
Ícones pequenos (256 × 256): música (nota), efeitos sonoros (sino), vibração (celular vibrando), conta/nuvem, editar visual (lápis), idioma (balão), recomeçar.
(Conquistas e configuração já existem nos kits anteriores.)

Obrigada! 💚
