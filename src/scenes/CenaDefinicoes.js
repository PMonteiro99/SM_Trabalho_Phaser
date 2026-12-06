// CenaDefinicoes.js - definições: subir e descer o volume da música e dos efeitos sonoros.

class CenaDefinicoes extends Phaser.Scene {
  constructor() { super('CenaDefinicoes'); }

  create() {
    this.add.tileSprite(0, 0, LARGURA, ALTURA, 'chao').setOrigin(0).setAlpha(0.5);
    this.add.rectangle(LARGURA / 2, ALTURA / 2, 560, 400, 0x0b132b, 0.94).setStrokeStyle(2, COR.linha);
    escrever(this, LARGURA / 2, 110, 'DEFINIÇÕES', { fontSize: '32px', fontStyle: 'bold', color: COR.azulT }).setOrigin(0.5);

    this.linhaVolume(210, 'Música', 'musica');
    this.linhaVolume(290, 'Efeitos sonoros', 'efeitos');

    botao(this, LARGURA / 2, 400, 'Voltar', () => this.scene.start('CenaMenu'), { w: 200 });
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('CenaMenu'));
  }

  // Uma linha de volume: nome, botão "-", percentagem e botão "+".
  // "chave" diz qual dos volumes muda ('musica' ou 'efeitos').
  linhaVolume(y, nome, chave) {
    escrever(this, 230, y, nome, { fontSize: '20px', fontStyle: 'bold' }).setOrigin(0, 0.5);
    const valor = escrever(this, 620, y, '', { fontSize: '22px', fontStyle: 'bold', color: COR.laranjaT }).setOrigin(0.5);
    const mostrar = () => valor.setText(Math.round(volume[chave] * 100) + '%');

    // Sobe ou desce 10% (sempre entre 0% e 100%), guarda e toca um som de teste nos efeitos.
    const mudar = (passo) => {
      volume[chave] = Phaser.Math.Clamp(Math.round((volume[chave] + passo) * 10) / 10, 0, 1);
      guardarVolume(this);
      mostrar();
      if (chave === 'efeitos') som(this, 'collect');
    };
    botao(this, 540, y, '-', () => mudar(-0.1), { w: 56, h: 44, tam: '26px' });
    botao(this, 700, y, '+', () => mudar(0.1), { w: 56, h: 44, tam: '26px' });
    mostrar();
  }
}