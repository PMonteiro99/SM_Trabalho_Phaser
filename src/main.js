// main.js - configura o Phaser e arranca o jogo. Escala "FIT": serve para desktop e telemóvel.

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: LARGURA,
  height: ALTURA,
  backgroundColor: '#0b132b',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [CenaLoad, CenaMenu, CenaInstrucoes, CenaDefinicoes, CenaJogo, CenaFim],
};

const game = new Phaser.Game(config);
