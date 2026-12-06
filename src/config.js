// config.js - constantes do jogo (tamanhos, cores, pontos). Ficam todas aqui para ser fácil mudar.

const LARGURA = 960;          // resolução lógica do jogo (o Phaser ajusta ao ecrã)
const ALTURA = 540;
const TOPO = 60;              // altura da barra superior (nível, pontos, vidas)
const T = 32;                 // tamanho de um tile (quadrado do chão)

const ZONA = { x: 0, y: TOPO, w: 640, h: 480 };            // área de jogo (esquerda)
const PAINEL = { x: 640, y: TOPO, w: 320, h: 480 };        // painel da mensagem (direita)
const AREA = { x: T, y: TOPO + T, w: 576, h: 416 };        // onde o jogador anda (sem as paredes)

const VIDAS = 3;
const ITENS_POR_NIVEL = 8;
const VELOCIDADE_VIRUS = 80;
const PONTOS = { certo: 100, verificado: 60, errado: -50, porVida: 25 };

const COR = {
  painel: 0x111c3d, linha: 0x2c4a8a, azul: 0x4cc9f0, verde: 0x50dc8c, vermelho: 0xff4d6d, laranja: 0xff9f1c,
  claro: '#e8f1ff', cinza: '#8d99ae',                      // versões em texto
  azulT: '#4cc9f0', verdeT: '#50dc8c', vermelhoT: '#ff4d6d', laranjaT: '#ff9f1c',
};
