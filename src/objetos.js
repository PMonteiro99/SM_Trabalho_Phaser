// objetos.js - as duas personagens do jogo, como classes: Jogador e Virus.

const VELOCIDADE_JOGADOR = 150;
const LINHA = { baixo: 0, esquerda: 1, direita: 2, cima: 3 };   // linha de cada direção no spritesheet

// O detetive: anda na direção pedida e muda a animação conforme a direção.
class Jogador extends Phaser.Physics.Arcade.Sprite {
  constructor(cena, x, y) {
    super(cena, x, y, 'jogador', 0);
    cena.add.existing(this);
    cena.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.body.setSize(14, 14).setOffset(9, 16);     // caixa de colisão pequena, só nos "pés"
    this.direcao = 'baixo';
    this.invulneravel = false;
  }

  // dir é um vetor (x e y entre -1 e 1). Vetor a zero = parado.
  mover(dir) {
    this.setVelocity(dir.x * VELOCIDADE_JOGADOR, dir.y * VELOCIDADE_JOGADOR);
    if (dir.lengthSq() < 0.05) {
      this.anims.stop();
      this.setFrame(LINHA[this.direcao] * 4);       // parado: primeiro frame da direção
      return;
    }
    if (Math.abs(dir.x) > Math.abs(dir.y)) this.direcao = dir.x < 0 ? 'esquerda' : 'direita';
    else this.direcao = dir.y < 0 ? 'cima' : 'baixo';
    this.play('andar-' + this.direcao, true);
  }

  // Depois de levar um toque fica a piscar e sem poder ser atingido durante um tempo.
  ferir(ms = 1500) {
    this.invulneravel = true;
    const piscar = this.scene.tweens.add({ targets: this, alpha: 0.3, duration: 100, yoyo: true, repeat: -1 });
    this.scene.time.delayedCall(ms, () => { piscar.stop(); this.setAlpha(1); this.invulneravel = false; });
  }
}

// O vírus: se o jogador estiver perto persegue-o; senão anda à toa e muda de direção.
class Virus extends Phaser.Physics.Arcade.Sprite {
  constructor(cena, x, y) {
    super(cena, x, y, 'virus');
    cena.add.existing(this);
    cena.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.body.setSize(24, 24);
    this.proximaVolta = 0;
    this.play('virus-andar');
  }

  pensar(tempo, jogador) {
    const perto = Phaser.Math.Distance.Between(this.x, this.y, jogador.x, jogador.y) < 150;
    if (perto) {
      this.scene.physics.moveToObject(this, jogador, VELOCIDADE_VIRUS);       // perseguir
    } else if (tempo > this.proximaVolta || !this.body.blocked.none || !this.body.touching.none) {
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);                    // andar à toa
      this.setVelocity(Math.cos(ang) * VELOCIDADE_VIRUS * 0.7, Math.sin(ang) * VELOCIDADE_VIRUS * 0.7);
      this.proximaVolta = tempo + Phaser.Math.Between(900, 2200);
    }
  }
}
