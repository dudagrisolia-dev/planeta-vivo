# Pedido de arte: expedição ao domo lacrado + apresentação dos heróis (01/01/2027)

Oi, GPT! Dois pacotes, no estilo de sempre (azul-petróleo, cobre, verde, solarpunk amazônico, **sem texto nas imagens**). As regras técnicas são as mesmas do pedido dos minijogos: WebP, fundo transparente nos objetos, animações em **tira horizontal** com quadros do mesmo tamanho e README com tamanhos e número de quadros.

Entregar em `complementos/expedicao/` e `complementos/herois-v2/`, cada uma com o seu README.

---

## Pacote A: Expedição ao domo lacrado

A ideia é como no WOS (escolher heróis e tropas, enviar e ver a marcha no mapa), só que **sem batalha**: dentro do domo a expedição enfrenta obstáculos num minijogo curto.

### A1. Montar a expedição
1. `exp-fundo.webp`: fundo do painel de preparo (mesa de comando no hangar, com o domo lacrado ao fundo pela janela), 720 × 1280, opaco.
2. `exp-slot-heroi.webp`: moldura de vaga de herói (vazia), 256 × 320, com a variante ocupada (brilho dourado) em 2 quadros.
3. Ícones das 3 tropas, 256 × 256 cada: `tropa-batedor.webp` (drone pequeno e rápido, sensor), `tropa-cargueiro.webp` (drone forte com garras), `tropa-resgatador.webp` (drone com maca ou rede macia).
4. `exp-forca.webp`: barra "força da expedição × dificuldade" (vazia e cheia, 2 quadros de 640 × 80).
5. `exp-botao-enviar.webp`: botão grande de envio em cobre com um drone estilizado, 480 × 140.

### A2. O envio no mapa da floresta
6. `esquadrao-voo.webp`: esquadrão de 3 drones em formação, visto de cima, **6 quadros** de 256 (hélices girando), apontando para a direita (o jogo gira).
7. `rastro-voo.webp`: rastro luminoso verde-água atrás dos drones, **4 quadros** de 256 × 96.
8. `domo-lacrado-alvo.webp`: o domo lacrado visto de cima, cinza e coberto de trepadeiras, com faixas de quarentena, 512 × 512 (vai no mapa regional).

### A3. Dentro do distrito abandonado
9. `vazio-mapa.webp`: **mapa do distrito abandonado** visto de cima, 1086 × 1448, opaco, com 5 áreas bem distintas ligadas por caminhos: **portão**, **praça**, **moradias**, **estufa seca** e **laboratório trancado**. Tudo coberto de poeira e mato, sem pessoas. Informe no README o centro aproximado (x, y) de cada área.
10. `vazio-pin.webp`: marcador de fase em 3 estados (bloqueada, disponível pulsando, vencida com ✓ sem texto), 3 quadros de 192.
11. **Cenas dos obstáculos**, 720 × 405 cada, opacas:
    - `obst-fumaca.webp`: corredor tomado por fumaça densa, com rotas livres visíveis;
    - `obst-escombros.webp`: passagem bloqueada por vigas e placas caídas;
    - `obst-porta.webp`: porta pesada emperrada;
    - `obst-animais.webp`: cantinho escuro com olhinhos assustados (gato, cachorro e capivara escondidos, fofos, nada assustador);
    - `obst-curto.webp`: painel com faíscas azuis.
12. **Peças dos minijogos**:
    - `fumaca-nuvem.webp`: nuvens de fumaça que se mexem, **6 quadros** de 256;
    - `escombro-viga.webp`: viga sendo erguida por garras de drone, **6 quadros** de 256;
    - `animal-gato.webp`, `animal-cachorro.webp`, `animal-capivara.webp`: cada um em 3 estados (assustado, curioso, calmo e seguindo), 3 quadros de 256;
    - `drone-batedor-top.webp`: o batedor visto de cima para ser guiado, **4 quadros** de 128.
13. `expedicao-volta.webp`: cena de volta para casa, com drones trazendo sementes, uma caixa de equipamentos e um cachorrinho no colo do resgatador, 720 × 405.

---

## Pacote B: Apresentação dos heróis (estrelas, fragmentos, habilidades e equipamentos)

Baseado no WOS, mas com cara própria. **Nada de coração**: a evolução usa **estrelas**, e cada herói tem os seus **fragmentos próprios** (memórias do herói) para subir de estrela.

### B1. Estrelas e fragmentos
14. `estrela.webp`: estrela de evolução em 3 estados (vazia, meia e cheia dourada com brilho), 3 quadros de 128.
15. `estrela-folha.webp`: as 6 "folhas" de progresso dentro de cada estrela (o nosso toque: a estrela vai brotando), apagada e acesa, 2 quadros de 64.
16. **Fragmento de cada herói**, 256 × 256, um objeto-símbolo de memória com a cor do herói dentro de um cristal-semente:
    - `frag-lia` (lâmina de microscópio);
    - `frag-jaci` (chave inglesa gravada);
    - `frag-tome` (estetoscópio);
    - `frag-damiao` (feijão em saquinho);
    - `frag-iara` (asa de piloto);
    - `frag-bento` (colher de pau);
    - `frag-cida` (xícara de chá);
    - `frag-generico` (cristal-semente vazio, serve para qualquer herói).

### B2. Ficha do herói
17. `ficha-fundo.webp`: fundo da ficha do herói (palco com luz de cima e plantas ao redor, cobre e azul), 720 × 1280.
18. `raridade.webp`: selos de raridade R (verde), SR (azul) e SSR (dourado), 3 quadros de 192 × 96.
19. **Moldura de habilidade** em 3 tipos (expedição, distrito e especial), 3 quadros de 192, com uma variante "travada" (cadeado de cobre) em mais 1 quadro.
20. **Ícones das habilidades**, 192 cada (2 por herói):
    - Lia: análise de DNA / descoberta rápida;
    - Jaci: reparo de drone / obra rápida;
    - Tomé: cuidado dos feridos / saúde da equipe;
    - Damião: sementes resgatadas / colheita farta;
    - Iara: voo rasante / comando do esquadrão;
    - Bento: marmita da expedição / refeição que anima;
    - Cida: acalmar animais / escuta que acolhe.

### B3. Equipamentos
21. **4 espaços de equipamento**, 192 cada, vazios e com contorno: `eq-ferramenta`, `eq-traje`, `eq-acessorio`, `eq-gadget`.
22. **Itens de equipamento** em 5 qualidades (cinza, verde, azul, roxo e dourado; mesma forma, moldura e brilho que mudam), 5 quadros de 192 por item:
    - ferramenta: `eq-multiferramenta`;
    - traje: `eq-traje-campo`;
    - acessório: `eq-bussola`;
    - gadget: `eq-drone-bolso`.
23. `eq-forja.webp`: a bancada da oficina fabricando um item, com faíscas, **6 quadros** de 256.

---

## Prioridade
1. **A9, A11, A12** (mapa do vazio, cenas e peças dos minijogos);
2. **B14 a B16** (estrelas e fragmentos);
3. **A1 a A8** (preparo e voo);
4. **B17 a B23** (ficha, habilidades e equipamentos);
5. A13.

Obrigada! 💚 Quando estiver no GitHub, a Duda avisa o Claude, que integra tudo.
