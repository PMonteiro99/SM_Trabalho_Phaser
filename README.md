# Cyber Detective

Jogo 2D em HTML5 com **Phaser 4** para a UC de **Sistemas Multimédia**
(Engenharia da Computação Gráfica e Multimédia, ESTG-IPVC, 2026/27) · Autor: Paulo Monteiro.

**Tema:** engenharia social, phishing e desinformação.
O jogador é um detetive digital que recolhe emails, links e publicações e decide se deve
**Denunciar**, **Verificar** ou **Confiar**, enquanto foge de vírus.

## Como executar

Abrir a pasta no VS Code e usar a extensão **Live Server** (botão direito em `index.html` > *Open with Live Server*).
Em alternativa: `python3 -m http.server 8080` na pasta do projeto e abrir `http://localhost:8080`.
(Tem de ser por servidor: abrir o `index.html` com duplo clique não carrega as imagens e os sons.)

## Controlos

| Ação | Desktop | Telemóvel / tablet |
|---|---|---|
| Mover | WASD / setas, ou clicar na área de jogo | tocar na área de jogo |
| Decidir | teclas 1 / 2 / 3 ou rato | tocar nos botões |
| Continuar | Enter / Espaço ou rato | tocar |
| Menu | Esc ou botão "Menu" | botão "Menu" |

## Como se joga

- **Nível 1 (phishing):** emails e SMS. **Nível 2 (desinformação):** notícias e publicações.
- Decisão certa: +100. Verificar primeiro e acertar: +60. Errar: -50 e perde uma vida.
- Vírus roxos tiram uma vida; escudos verdes dão uma vida extra; no fim de cada nível há bónus por vida.
- As 5 melhores pontuações ficam guardadas no `localStorage`.

## Os dois conceitos técnicos (requisito 4)

Estão em `src/logica.js`:

1. **Deteção de phishing:** os falsos são gerados por *typosquatting* (`banc0aurora.pt`, `lojamax-seguro.pt`...).
   O botão **Verificar** analisa a mensagem com a **distância de Levenshtein** (domínio vs. marca oficial)
   e uma **pontuação de risco** (urgência, pedido de dados, link falso, falta de HTTPS).
2. **Credibilidade de fontes:** pontuação de 0 a 100 = reputação da fonte (50) + confirmação por outras fontes (30)
   + linguagem calma (20). O sensacionalismo é medido no texto (maiúsculas, "!" e expressões de isco).
   Abaixo de 55 a notícia é duvidosa.

Testei os dois analisadores com 80 000 desafios gerados: a análise concorda sempre com a "verdade" do desafio.

## Aleatoriedade controlada (requisito 6)

Cada jogo tem uma **semente** (aparece no ecrã final). Com a mesma semente o mapa, os itens, os vírus e a ordem dos
desafios repetem-se. É aleatório: posição dos racks, itens, vírus e escudo; 3 a 5 mensagens falsas em cada 8;
o truque de typosquatting; a fonte e o título das notícias.

## Otimização

- Chão e paredes são **um tile de 32 px repetido com `TileSprite`**: não há imagem de mapa grande.
- Todos os sprites juntos pesam ~3 KB; o áudio todo ~110 KB (MP3 mono).

## Estrutura

```
index.html              página (carrega o Phaser e os scripts)
phaser.min.js           Phaser 4.2.1
src/main.js             configuração do Phaser e lista de cenas
src/config.js           constantes (tamanhos, cores, pontos)
src/util.js             texto, botões, sons e pontuações
src/objetos.js          classes Jogador e Virus
src/logica.js           os dois conceitos técnicos e a geração dos desafios
src/scenes/             CenaLoad · CenaMenu · CenaInstrucoes · CenaJogo · CenaFim
assets/imagens/         spritesheets e tiles (pixel art)
assets/audio/           efeitos sonoros e música
tools/                  gen_sprites.py e gen_audio.py (geram o conteúdo de assets/)
```

## Créditos e utilização de IA

- **Phaser 4** (MIT) - https://phaser.io
- **Sprites e sons:** originais, gerados por scripts Python (`tools/`), sem recursos de terceiros.
- Utilizei IA (Claude, da Anthropic) como apoio para escrever o código do jogo e dos geradores de sprites e sons.
  Isto está também declarado no Diário de Desenvolvimento e no relatório, como pede o enunciado.
