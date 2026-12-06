// CenaLoad.js - carrega todos os recursos (com barra de progresso) e cria as animações.

class CenaLoad extends Phaser.Scene {
  constructor() { super('CenaLoad'); }

  preload() {
    // Ecrã de carregamento: título, barra e percentagem.
    const cx = LARGURA / 2, cy = ALTURA / 2;
    escrever(this, cx, cy - 60, 'CYBER DETECTIVE', { fontSize: '36px', fontStyle: 'bold', color: COR.azulT }).setOrigin(0.5);
    this.add.rectangle(cx, cy + 20, 404, 24).setStrokeStyle(2, COR.azul);
    const barra = this.add.rectangle(cx - 200, cy + 20, 0, 16, COR.azul).setOrigin(0, 0.5);
    const texto = escrever(this, cx, cy + 56, '0%', { fontSize: '14px', color: COR.cinza }).setOrigin(0.5);
    this.load.on('progress', (v) => { barra.width = 400 * v; texto.setText(Math.round(v * 100) + '%'); });

    // Imagens (spritesheets: cada frame tem 32x32 pixéis).
    this.load.setPath('assets/imagens/');
    this.load.spritesheet('jogador', 'jogador.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('itens', 'itens.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('virus', 'virus.png', { frameWidth: 32, frameHeight: 32 });
    ['chao', 'parede', 'rack', 'faisca', 'logo'].forEach((nome) => this.load.image(nome, nome + '.png'));

    // Sons.
    this.load.setPath('assets/audio/');
    ['click', 'collect', 'scan', 'correct', 'wrong', 'hit', 'shield', 'levelup', 'gameover', 'music']
      .forEach((nome) => this.load.audio(nome, nome + '.mp3'));
  }

  create() {
    // Pixel art sem desfocar: filtro "NEAREST" nas imagens dos sprites.
    ['jogador', 'itens', 'virus', 'chao', 'parede', 'rack', 'faisca', 'logo']
      .forEach((nome) => this.textures.get(nome).setFilter(Phaser.Textures.FilterMode.NEAREST));

    // Animações do detetive: uma linha do spritesheet por direção, 4 frames cada.
    ['baixo', 'esquerda', 'direita', 'cima'].forEach((dir, linha) => {
      this.anims.create({
        key: 'andar-' + dir,
        frames: this.anims.generateFrameNumbers('jogador', { start: linha * 4, end: linha * 4 + 3 }),
        frameRate: 9, repeat: -1,
      });
    });
    this.anims.create({
      key: 'virus-andar', frames: this.anims.generateFrameNumbers('virus', { start: 0, end: 1 }), frameRate: 5, repeat: -1,
    });

    this.time.delayedCall(350, () => this.scene.start('CenaMenu'));
  }
}
