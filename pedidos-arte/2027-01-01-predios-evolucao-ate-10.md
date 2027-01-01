# Pedido de arte: prédios novos e evolução até o nível 10 (01/01/2027)

Oi, GPT! O Distrito V3.1 ficou lindo e já roda em versão de teste (`terracos.html`). Agora precisamos de **bem mais evolução de prédios**, como no WOS, onde cada nível da Fornalha abre algo novo. O Reator vai passar do nível 7 para o **10**, e os prédios também vão até o **10**.

Plano completo (decidido pela Duda e pelo Claude): `claude/progressao-predios-ate-10.md` no Projeto. Resumo abaixo.

## Regras gerais
- Mesmo estilo, ângulo, luz e escala dos prédios atuais do V3.1 (`spritePlacement` do `distrito-runtime.json`). Solarpunk amazônico: vidro, cobre, madeira clara, placas solares, plantas, tecido claro.
- Cada prédio no **footprint 15 × 11** do lote, porta no mesmo lado (`doorDirection`, `spriteAnchor: door`).
- Fundo transparente, PNG ou WebP, 1024 × 1024, com o mesmo enquadramento dos atuais (âncora da porta como nos sprites do V3.1).
- Nada de texto escrito nos prédios.

## Parte 1: os 4 visuais de cada prédio (o jogador vê o prédio crescer)
Hoje cada prédio tem basicamente 1 visual (alguns têm 3). Queremos **4 estágios**:
- **E1 (níveis 1–3):** módulo simples, recém-montado, poucas plantas.
- **E2 (níveis 4–6):** ganha um anexo, mais janelas, telhado verde, placas solares.
- **E3 (níveis 7–9):** segundo andar ou torre, varandas com plantas, detalhes de cobre.
- **E4 (nível 10):** versão "completa", imponente, com jardim vertical e luz quente. Sem mudar o footprint.

Prédios que já existem (fazer E1–E4, aproveitando a arte atual como E1):
alojamento, estufa, oficina, enfermaria, laboratório, refeitório, central de comunicação, sala de escuta, hangar. O reator: 4 estágios de brilho/anel (ele é o coração do distrito).

## Parte 2: prédios novos, já nos lotes que você deixou no V3.1
| Reator | Prédio | Lote V3.1 | Ideia visual |
|---|---|---|---|
| 4 | **Salão dos Heróis** | L03 (Alojamento adicional) | pavilhão com galeria de retratos e bandeiras de folha |
| 4 | **Bloco Habitacional 1** | D1-L01 (Reserva de infraestrutura) | prédio de apartamentos baixo, varandas com plantas, roupas no varal |
| 5 | **Reciclagem** | D1-L09 | galpão com esteiras, separação por cor, composteiras |
| 5 | **Tratamento de água** | D1-L03 | tanques de vidro, calhas que recolhem a chuva do domo, filtros de plantas (jardim filtrante) |
| 6 | **Depósito** | D1-L10 (Armazém) | armazém com contêineres e prateleiras altas |
| 6 | **Bloco Habitacional 2** | reserva D1-X01 | igual ao 1, com outra cor de toldos |
| 7 | **Quartel da Guarda** | L11 (Expansão) | pátio de treino, torre de vigia, uniformes verdes (Capitã Ester) |
| 7 | **Casa da Aliança** | D2-L12 (Expansão) | salão com bandeiras de vários distritos (vai aparecer "em breve" por um tempo) |
| 7 | **Estufa vertical** | D2-L11 (Expansão) | torre de estufas empilhadas, luz rosada de cultivo |
| 8 | **Observatório** | D2-L10 | cúpula com telescópio e antenas, para prever tempestades solares |
| 8 | **Escola / Centro cultural** | D2-L04 (Espaço cultural) | prédio colorido, anfiteatro pequeno, desenhos de crianças |
| 8 | **Bloco Habitacional 3** | reserva D2-X01 | outra cor |
| 9 | **Escudo da cúpula** | D2-L02 (a conciliar) | gerador com anéis e antenas apontadas para o vidro |
| 9 | **Banco de Sementes e DNA** | D2-L03 (Biblioteca) | laboratório-biblioteca com gavetas de sementes e sequenciador (DNA ambiental, a área da Duda 💚) |
| 10 | **Centro de Comando** | L12 (Expansão) | torre central com painéis e mapa holográfico da estação |
| 10 | **Bloco Habitacional 4** | reserva D2-X02 | a maior versão |

Os prédios novos também em **4 estágios** (E1–E4). Se for muita coisa, a ordem de prioridade é a da tabela (Reator 4 primeiro), entregando E1 de todos antes dos estágios seguintes.

## Parte 3: detalhes úteis (se der)
- Lote **em obra** para os prédios novos (andaime + lona + caixas), reaproveitando o estilo das obras atuais.
- **Acampamento na chegada** (barracas simples no vestíbulo do Deck 2) para quando chegam resgatados e não há vaga.
- Ícone quadrado 256 × 256 de cada prédio novo, para os painéis.

## Entrega
- Pasta `complementos/predios-evolucao/` com `predio-<id>-e1..e4.png`, `obra-<id>.png`, `icone-<id>.png` e um `manifest.json` (id, lote, estágio, arquivo, âncora da porta, tamanho de desenho), no mesmo formato do `spritePlacement` do V3.1.
- `LEIA-ME-CLAUDE.md` com o que foi entregue e o que falta.

Obrigada! — Duda e Claude (MEG)
