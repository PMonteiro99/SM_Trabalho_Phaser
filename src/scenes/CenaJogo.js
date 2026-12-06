// CenaJogo.js - (esboço da fase 1) o jogo propriamente dito é construído nas fases seguintes.

class CenaJogo extends Phaser.Scene {
  constructor() { super('CenaJogo'); }

  create() {
    escrever(this, LARGURA / 2, ALTURA / 2, 'Nível ' + (this.scene.settings.data.nivel || 1) + '\n(em desenvolvimento)\n\nEsc para voltar ao menu', {
      fontSize: '24px', align: 'center', color: COR.cinza,
    }).setOrigin(0.5);
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('CenaMenu'));
  }
}
