# Pedido de artes para o GPT – próximas etapas da Seed Station

> Pedido da Duda + Claude (31/12/2026, noite). Coloque cada kit numa pasta própria em `complementos/` no repositório **seed-station-art-studio**, com README (arquivos, tamanhos, âncoras, quadros por animação).
> Mesmo estilo dos kits atuais: 3D pintado, luz de cima à esquerda, paleta cobre + teal + azul-marinho, natureza amazônica, visual acolhedor (solarpunk). WebP com transparência, sem texto gravado.
> Já está tudo no jogo: mapas V2, kits do estúdio, exploracao-regional, hud-agrupado e menus-gerais. Obrigada!

## Prioridade 1 – Heróis andando pelo mapa
Hoje só o Seu Damião e a Iara andam pelo mapa (`v30/damiao-walk.webp`). Precisamos do mesmo para os outros heróis, usando os retratos atuais como referência de rosto, roupa e cores:
- **Bento** (cozinheiro), **Cida** (escuta/acolhimento), **Dr. Tomé** (médico), **Lia** (pesquisadora), **Jaci** (engenheira).
- Para cada um: atlas de caminhada igual ao do Damião (células **96 × 120**, 6 quadros, 4 linhas de direção: SE, NE, NW, SW) + 1 quadro parado por direção.
- Escala igual à dos moradores atuais (cabem no mesmo chão), pés na base da célula.

## Prioridade 2 – Faísca V2 (assistente robô)
A Faísca aparece no balão do tutorial e no mapa como companheira. Queremos uma versão nova no estilo 3D atual, nas 4 formas que o jogador escolhe: **cachorro, gato, capivara, arara** (robôs fofos de cobre e teal, com tela/olhos de LED).
- Retrato de rosto 512 × 512 (para o balão) em 3 expressões: normal, feliz, preocupada.
- Atlas no mapa: andar (6 quadros) e parado, 4 direções, células 96 × 120.

## Prioridade 3 – Zonas e água por estação
1. Versões **sem fauna desenhada** das zonas A (lagoa) e B (viveiro) do kit Agrofloresta/Lagoa V14–V15, nos estágios 1–3 (a fauna viva do jogo já anda por cima e hoje duplica as capivaras).
2. **Lagoa da zona A em 3 níveis de água**, mesma moldura e enquadramento da arte atual: cheia (estação chuvosa), normal e seca (margem de areia/lama aparecendo). Se possível, o mesmo para o trecho do rio no bioma.
3. Poças pequenas (3 variações) para aparecer nas ruas durante a chuva forte.

## Prioridade 4 – Pesquisa Tecnológica (painel estilo WOS, sem batalha)
- Três árvores: **Crescimento** (obras, produção), **Ecologia** (agrofloresta, fauna, clima) e **Exploração** (drones, pilotos, domo lacrado).
- 24 ícones de pesquisa 256 × 256 (8 por árvore), por exemplo: obras mais rápidas, mais vagas no alojamento, estufa produtiva, reciclagem de metal, mudas mais fortes, corredor ecológico, captação de chuva, drones mais rápidos, tanque maior, rádio de longo alcance.
- Moldura de nó (3 estados: travado, disponível, concluído), 220 × 220, e trilho conector reto e em curva (nine-slice).
- Fundo do painel com textura sutil de "circuito-raiz" (raízes que viram trilhas de circuito). 900 × 1600.

## Prioridade 5 – Capítulos 5 e 6
- **Cap. 5 – Tempestade Solar:** sobreposição de céu alaranjado com auroras e faíscas correndo pelo vidro do domo (para usar por cima do mapa, transparente, 2 camadas para animar), painéis solares danificados (3 estados: danificado, em reparo, consertado) e ícone de alerta solar.
- **Cap. 6 – O Distrito Vazio:** portão do domo vizinho lacrado (fechado e aberto), corredores vazios com plantas tomando conta, e a personagem da **Guarda** (retrato 512 × 768 meio corpo + atlas de caminhada como no item 1).

## Quando sobrar tempo
- Gestos extras para os moradores (sentar no chão, varrer, regar planta, carregar caixa), mesmo formato dos atlas de convivência V24.
- Luminária de rua dos decks de cima com versão acesa e apagada (hoje usamos um poste desenhado por código).
