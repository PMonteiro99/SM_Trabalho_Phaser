// CenaFim.js - ecrã final: Game Over ou Missão cumprida, com pontuação, melhores resultados e "Jogar novamente".

class CenaFim extends Phaser.Scene {
  constructor() { super('CenaFim'); }

  // Recebe { pontos, ganhou, nivel, semente } da CenaJogo.
  init(dados) { this.dados = dados; }

  create() {
    const { pontos, ganhou, nivel, semente } = this.dados;
    const lugar = guardarPontuacao(pontos);       // grava no localStorage e diz o lugar no ranking

    this.add.tileSprite(0, 0, LARGURA, ALTURA, 'chao').setOrigin(0).setAlpha(0.5);
    this.add.rectangle(LARGURA / 2, ALTURA / 2, 620, 470, 0x0b132b, 0.94).setStrokeStyle(2, COR.linha);

    escrever(this, LARGURA / 2, 80, ganhou ? 'MISSÃO CUMPRIDA!' : 'GAME OVER', {
      fontSize: '40px', fontStyle: 'bold', color: ganhou ? COR.verdeT : COR.vermelhoT,
    }).setOrigin(0.5);
    escrever(this, LARGURA / 2, 124, ganhou ? 'Completaste os dois níveis.' : 'Ficaste sem vidas no nível ' + nivel + '.', { fontSize: '16px', color: COR.cinza }).setOrigin(0.5);
    escrever(this, LARGURA / 2, 170, 'Pontuação final: ' + pontos, { fontSize: '28px', fontStyle: 'bold', color: COR.laranjaT }).setOrigin(0.5);
    if (lugar === 1) escrever(this, LARGURA / 2, 204, 'Novo recorde!', { color: COR.verdeT }).setOrigin(0.5);

    // As 5 melhores pontuações.
    const linhas = pontuacoes().map((p, i) => `${i + 1}.  ${String(p.pontos).padStart(5, ' ')}   ${p.data}`);
    escrever(this, LARGURA / 2, 238, 'Melhores pontuações', { fontStyle: 'bold', color: COR.azulT }).setOrigin(0.5);
    escrever(this, LARGURA / 2, 262, linhas.join('\n'), { fontFamily: 'monospace', fontSize: '15px', lineSpacing: 5, align: 'center' }).setOrigin(0.5, 0);
    escrever(this, LARGURA / 2, 400, 'Semente do jogo: ' + semente, { fontSize: '12px', color: '#566685' }).setOrigin(0.5);

    const jogarOutraVez = () => this.scene.start('CenaJogo', { nivel: 1 });
    botao(this, LARGURA / 2 - 150, 450, 'Jogar novamente', jogarOutraVez, { w: 270 });
    botao(this, LARGURA / 2 + 150, 450, 'Menu', () => this.scene.start('CenaMenu'), { w: 270 });
    this.input.keyboard.on('keydown-ENTER', jogarOutraVez);
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('CenaMenu'));
  }
}
