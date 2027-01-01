# Pedido de arte: minijogos das mini-missões e dos eventos (01/01/2027)

Oi, GPT! Os balões que você fez já estão no jogo e ficaram lindos. Agora precisamos que os **minijogos** que abrem ao tocar nesses balões fiquem emocionantes. Hoje eles são só um painel com texto e um emoji. Queremos **cenas ilustradas e pequenas animações** (folhas de sprites), no mesmo estilo dos balões e dos menus: azul-petróleo, cobre, verde, traço suave, solarpunk amazônico, **sem texto nas imagens**.

Entregar em `complementos/minijogos/`, com um `README.md` listando cada arquivo.

## Regras técnicas (valem para tudo)
- WebP com fundo transparente (cenas de fundo podem ser opacas).
- Animações em **tira horizontal**: N quadros lado a lado, todos do mesmo tamanho, sem espaço entre eles. Informe no README o tamanho do quadro e o número de quadros.
- Tamanhos: cenas **720 × 405** (16:9, aparecem no topo do painel do minijogo); objetos **256 × 256** por quadro; efeitos **192 × 192** por quadro.
- O objeto principal deve ficar centralizado no quadro, com a base no mesmo ponto em todos os quadros (para não "pular").
- Nada de luz piscando forte. Movimentos curtos e satisfatórios.

## 1. Kit comum (usado em todos os minijogos)
1. `moldura-minijogo.webp`: moldura do painel (cobre + azul-petróleo, cantos arredondados), 900 × 700, com o centro vazio, pensada para recorte em 9 partes (nine-slice). Diga no README a espessura da borda.
2. `acerto-brilho.webp`: estrelinhas douradas explodindo, **8 quadros** de 192.
3. `erro-suave.webp`: um "ops" gentil (círculo vermelho-coral que encolhe), **6 quadros** de 192. Nada agressivo.
4. `botao-resposta.webp`: botão de resposta em 3 estados lado a lado (normal, certo verde, errado coral), 3 quadros de 480 × 120.
5. `barra-segurar.webp`: barra de "segure para…" vazia e cheia, 2 quadros de 640 × 96 (cobre com preenchimento verde-água).

## 2. Mini-missões dos moradores
6. **Retratos de moradores**: `morador-01.webp` … `morador-08.webp`, bustos 256 × 256, pessoas diversas (idades, tons de pele, cabelos, uma pessoa com deficiência visível). Roupas de trabalho solarpunk. Vão aparecer no cabeçalho do minijogo, no lugar do ícone.
7. **Levar material** (segurar o botão): `material-cena.webp` (cena: pilha de placas de madeira reciclada e chapas de metal perto de uma obra com andaimes) + `material-levanta.webp`, **6 quadros** de 256: duas mãos erguendo a caixa até o alto.
8. **Consertar luminária** (4 toques): `luminaria-estados.webp`, **4 quadros** de 256: apagada → piscando fraco → quase → acesa com halo quente. Mais `faisca-reparo.webp`, **5 quadros** de 192: faíscas pequenas no toque.
9. **Limpar um cantinho** (4 toques): `limpeza-estados.webp`, **5 quadros** de 256: monte de sucata e folhas secas diminuindo até o chão limpo com uma florzinha. Mais `poeira.webp`, **5 quadros** de 192.
10. **Identificar um bicho** (quiz): 8 ilustrações 256 × 256, fofas mas corretas cientificamente: `bicho-borboleta`, `bicho-perereca`, `bicho-bem-te-vi`, `bicho-cogumelo`, `bicho-aranha`, `bicho-caramujo`, `bicho-calango`, `bicho-abelha-sem-ferrao`. Mais `lupa-cena.webp` (cena: jardim visto de perto com uma lupa de cobre).
11. **Ideia para o distrito**: `ideia-cena.webp` (cena: moradora mostrando um caderno com um desenho do distrito florido, com uma lâmpada suave).
12. **Sementes para o Seu Damião** (segurar): `sementes-saquinho.webp` (saquinho de pano com feijões, 256) + `sementes-cena.webp` (cena: bancada da estufa com vasinhos).
13. **Conversar**: `conversa-cena.webp` (cena: banco de praça sob árvore, fim de tarde no domo).

## 3. Eventos do distrito
14. **Vazamento na irrigação** (girar o registro com 3 toques): `vazamento-cena.webp` (cena: cano de irrigação rachado no canteiro), `vazamento-jato.webp` com **6 quadros** de 256 (jato de água em loop) e `registro.webp` (válvula de cobre vista de frente, 256; o jogo gira a imagem). Mais `vazamento-consertado.webp` (cano com abraçadeira, sem jato).
15. **Muda murchando** (diagnóstico): 3 problemas + 3 recuperadas, 256 cada:
    - `muda-seca` / `muda-seca-ok`: terra rachada, folhas amareladas;
    - `muda-oidio` / `muda-oidio-ok`: pó branco nas folhas;
    - `muda-encharcada` / `muda-encharcada-ok`: poça e raízes escuras.
16. **Organismo desconhecido** (segurar para coletar): `organismo-cena.webp` (cena: mancha verde-azulada no solo úmido, tipo tapete de cianobactérias, com gotinhas) + `coleta-tubo.webp`, **6 quadros** de 256: tubo de ensaio enchendo e tampando.
17. **Sinal da Terra**: `sinal-cena.webp` (cena: painel da torre de comunicação com a Terra ao fundo) + `sinal-onda.webp`, **6 quadros** de 256: ondas de rádio pulsando.

## 4. Painel auxiliar (capítulo 1: "Estabilizar o distrito")
Quebra-cabeça de girar cabos numa grade 4 × 4: a energia sai do reator (esquerda) e precisa chegar a 3 luzes (direita).
18. `aux-fundo.webp`: fundo do painel elétrico aberto (metal cobre/azul-petróleo, parafusos, etiquetas sem texto), 720 × 720.
19. `aux-pecas.webp`: as peças de cabo, cada uma em 2 estados (apagada cobre-escuro / energizada dourada brilhando), 192 × 192 por quadro, nesta ordem: reto apagado, reto aceso, curva apagada, curva acesa, T apagado, T aceso (**6 quadros**). Desenhadas na orientação: reto = vertical; curva = liga em cima e à direita; T = liga em cima, à direita e à esquerda.
20. `aux-fonte.webp`: mini-reator pulsando verde-água, **6 quadros** de 192.
21. `aux-luz.webp`: lâmpada de rua apagada e acesa, 2 quadros de 192.
22. `aux-vitoria.webp`: faísca dourada percorrendo o painel, **8 quadros** de 256.

## Prioridade
Se for muito de uma vez, entregue nesta ordem: **1 (kit comum) → 18–22 (painel auxiliar) → 14, 15, 10 → 7, 8, 9 → o resto**.

Obrigada! 💚 Quando estiver no GitHub, a Duda avisa o Claude, que integra tudo no jogo.
