// CenaInstrucoes.js - explica o objetivo, os controlos, as decisões e a pontuação.

class CenaInstrucoes extends Phaser.Scene {
  constructor() { super('CenaInstrucoes'); }

  create() {
    this.add.tileSprite(0, 0, LARGURA, ALTURA, 'chao').setOrigin(0).setAlpha(0.5);
    this.add.rectangle(LARGURA / 2, ALTURA / 2, 880, 480, 0x0b132b, 0.92).setStrokeStyle(2, COR.linha);
    escrever(this, LARGURA / 2, 52, 'INSTRUÇÕES', { fontSize: '32px', fontStyle: 'bold', color: COR.azulT }).setOrigin(0.5);

    // Pequena função para escrever um bloco: título a laranja e texto por baixo.
    const bloco = (x, y, titulo, texto) => {
      escrever(this, x, y, titulo, { fontSize: '18px', fontStyle: 'bold', color: COR.laranjaT });
      escrever(this, x, y + 30, texto, { fontSize: '14px', lineSpacing: 6, wordWrap: { width: 410 } });
    };
    bloco(50, 92, 'Objetivo',
      'És um investigador num ambiente digital. Percorre o mapa, recolhe emails, links e publicações e decide o que fazer com cada um.\n\n' +
      'Nível 1 - Phishing e engenharia social.\nNível 2 - Notícias e desinformação.');
    bloco(50, 262, 'Movimento',
      'WASD ou setas - mover o detetive\nRato / toque - clicar ou tocar na área de jogo para andar até lá\nTeclas 1, 2, 3 - escolher a decisão\nEsc - voltar ao menu');
    bloco(500, 92, 'Decisões',
      'DENUNCIAR (1) - é fraude ou desinformação.\nVERIFICAR (2) - mostra pistas antes de decidir (dá menos pontos).\nCONFIAR (3) - é legítimo.');
    bloco(500, 232, 'Pontuação e vidas',
      `Decisão certa: +${PONTOS.certo}\nVerificar e acertar: +${PONTOS.verificado}\nDecisão errada: ${PONTOS.errado} e perdes uma vida\n` +
      'Vírus roxos: tocam-te e perdes uma vida\nEscudos verdes: ganham uma vida extra\nFim de nível: bónus por cada vida que sobra\nSem vidas, é Game Over.');

    botao(this, LARGURA / 2, 470, 'Voltar', () => this.scene.start('CenaMenu'), { w: 200 });
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('CenaMenu'));
    this.input.keyboard.on('keydown-ENTER', () => this.scene.start('CenaMenu'));
  }
}
