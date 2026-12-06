// CenaMenu.js - ecrã inicial: Jogar | Instruções | Sair.

class CenaMenu extends Phaser.Scene {
  constructor() { super('CenaMenu'); }

  create() {
    musica(this);

    // Fundo: o tile do chão repetido a deslizar devagar, com uma camada escura por cima.
    this.fundo = this.add.tileSprite(0, 0, LARGURA, ALTURA, 'chao').setOrigin(0);
    this.add.rectangle(0, 0, LARGURA, ALTURA, 0x060b1a, 0.55).setOrigin(0);

    // Itens a flutuar ao fundo.
    for (let i = 0; i < 9; i++) {
      const item = this.add.image(Phaser.Math.Between(40, LARGURA - 40), Phaser.Math.Between(40, ALTURA - 40), 'itens', i % 5)
        .setScale(2).setAlpha(0.25);
      this.tweens.add({ targets: item, y: item.y + Phaser.Math.Between(-30, 30), duration: Phaser.Math.Between(1800, 3200), yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }

    // Título.
    this.add.image(LARGURA / 2, 92, 'logo').setScale(1.3);
    escrever(this, LARGURA / 2, 160, 'CYBER DETECTIVE', {
      fontFamily: '"Courier New", monospace', fontSize: '52px', fontStyle: 'bold', color: COR.azulT, stroke: '#05102a', strokeThickness: 6,
    }).setOrigin(0.5);
    escrever(this, LARGURA / 2, 206, 'Engenharia social, phishing e desinformação', { fontSize: '17px', color: COR.cinza }).setOrigin(0.5);

    // Botões (Enter também inicia o jogo).
    const jogar = () => this.scene.start('CenaJogo', { nivel: 1 });
    botao(this, LARGURA / 2, 262, 'Jogar', jogar);
    botao(this, LARGURA / 2, 316, 'Instruções', () => this.scene.start('CenaInstrucoes'));
    botao(this, LARGURA / 2, 370, 'Definições', () => this.scene.start('CenaDefinicoes'));
    botao(this, LARGURA / 2, 424, 'Sair', () => this.sair());
    this.input.keyboard.on('keydown-ENTER', jogar);

    const melhor = pontuacoes()[0];
    escrever(this, LARGURA / 2, 470, melhor ? 'Melhor pontuação: ' + melhor.pontos : 'Ainda sem pontuações. Sê o primeiro a resolver o caso!', {
      fontSize: '15px', color: COR.laranjaT,
    }).setOrigin(0.5);
    escrever(this, LARGURA / 2, 496, 'Controlos: teclado (WASD / setas) ou rato / toque', { fontSize: '14px', color: COR.cinza }).setOrigin(0.5);
    escrever(this, LARGURA / 2, 522, 'Paulo Monteiro · ESTG-IPVC · Sistemas Multimédia 2026/27 · Phaser 4', { fontSize: '12px', color: '#566685' }).setOrigin(0.5);

    // O detetive atravessa o ecrã em loop (animação "andar-direita").
    const detetive = this.add.sprite(-30, ALTURA - 44, 'jogador').setScale(2);
    detetive.play('andar-direita');
    this.tweens.add({ targets: detetive, x: LARGURA + 30, duration: 9000, repeat: -1, delay: 500 });
  }

  update(tempo, dt) {
    this.fundo.tilePositionX += dt * 0.012;
    this.fundo.tilePositionY += dt * 0.006;
  }

  // Um navegador não deixa fechar a página à força: tenta e, se não der, despede-se.
  sair() {
    window.close();
    const veu = this.add.rectangle(0, 0, LARGURA, ALTURA, 0x060b1a, 0.92).setOrigin(0).setDepth(10);
    const msg = escrever(this, LARGURA / 2, ALTURA / 2, 'Obrigado por jogar!\nFica atento aos links suspeitos.', {
      fontSize: '26px', align: 'center', color: COR.azulT,
    }).setOrigin(0.5).setDepth(11);
    this.time.delayedCall(1800, () => { veu.destroy(); msg.destroy(); });
  }
}
