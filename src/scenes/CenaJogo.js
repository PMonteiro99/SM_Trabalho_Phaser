// CenaJogo.js - o jogo. Cada nível é um mapa gerado à sorte (com semente), onde o detetive
// recolhe itens, foge dos vírus e decide o que fazer com cada mensagem.

const TITULOS = { 1: 'Nível 1: Phishing', 2: 'Nível 2: Desinformação' };

class CenaJogo extends Phaser.Scene {
  constructor() { super('CenaJogo'); }

  // Recebe os dados do nível anterior (pontos, vidas, semente).
  init(dados) {
    this.nivel = dados.nivel || 1;
    this.pontos = dados.pontos || 0;
    this.vidas = dados.vidas ?? VIDAS;
    this.semente = dados.semente ?? Date.now();   // a mesma semente repete exatamente o mesmo jogo
    this.feitos = 0;                              // itens já resolvidos neste nível
    this.aDecidir = false;                        // true enquanto o jogador está a decidir
  }

  create() {
    // Gerador aleatório controlado: mesma semente + mesmo nível = mesmo mapa e mesmos desafios.
    this.rnd = new Phaser.Math.RandomDataGenerator([this.semente + '-' + this.nivel]);
    this.physics.world.setBounds(AREA.x, AREA.y, AREA.w, AREA.h);

    this.criarMapa();
    this.criarObjetos();
    this.criarEfeitos();
    this.criarBarra();
    this.criarPainel();
    this.mostrarTituloNivel();

    this.teclas = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('CenaMenu'));
  }

  // ---------- mapa ----------

  // Chão e paredes são tiles repetidos (TileSprite): uma imagem de 32 pixéis cobre o mapa todo.
  criarMapa() {
    this.add.tileSprite(ZONA.x, ZONA.y, ZONA.w, ZONA.h, 'chao').setOrigin(0);
    const parede = (x, y, w, h) => this.add.tileSprite(x, y, w, h, 'parede').setOrigin(0).setDepth(5);
    parede(ZONA.x, ZONA.y, ZONA.w, T);                       // topo
    parede(ZONA.x, ZONA.y + ZONA.h - T, ZONA.w, T);          // baixo
    parede(ZONA.x, ZONA.y, T, ZONA.h);                       // esquerda
    parede(ZONA.x + ZONA.w - T, ZONA.y, T, ZONA.h);          // direita

    // Células ocupadas, guardadas como "coluna,linha". O jogador nasce na célula 2,6.
    this.ocupadas = new Set(['2,6']);
    this.racks = this.physics.add.staticGroup();
    const quantos = this.rnd.between(6, 9);
    for (let i = 0, tentativas = 0; i < quantos && tentativas < 200; tentativas++) {
      const c = this.celulaLivre();
      if (!c || this.temVizinho(c)) continue;                // não encostar racks uns aos outros
      this.racks.create(c.x, c.y, 'rack').setDepth(2);
      this.ocupadas.add(c.col + ',' + c.lin);
      i++;
    }
  }

  // Devolve uma célula livre à sorte (com o centro em pixéis) ou null. Fica pelo menos "dist" células do jogador.
  celulaLivre(dist = 3) {
    for (let t = 0; t < 100; t++) {
      const col = this.rnd.between(0, 17), lin = this.rnd.between(0, 12);       // a área tem 18 x 13 células
      if (this.ocupadas.has(col + ',' + lin) || Math.hypot(col - 2, lin - 6) < dist) continue;
      return { col, lin, x: AREA.x + col * T + T / 2, y: AREA.y + lin * T + T / 2 };
    }
    return null;
  }

  // Há alguma coisa nas 8 células à volta?
  temVizinho(c) {
    for (let dc = -1; dc <= 1; dc++) {
      for (let dl = -1; dl <= 1; dl++) if (this.ocupadas.has((c.col + dc) + ',' + (c.lin + dl))) return true;
    }
    return false;
  }

  // ---------- personagens e objetos ----------

  criarObjetos() {
    this.jogador = new Jogador(this, AREA.x + 2 * T + 16, AREA.y + 6 * T + 16).setDepth(10);

    // Vírus: 2 ou 3, longe do jogador.
    this.virus = this.physics.add.group();
    const nVirus = this.rnd.between(2, 3);
    for (let i = 0; i < nVirus; i++) {
      const c = this.celulaLivre(7);
      if (!c) continue;
      const v = new Virus(this, c.x, c.y).setDepth(8);
      this.virus.add(v);
      v.setCollideWorldBounds(true);              // o grupo desliga isto ao adicionar, por isso liga-se depois
    }

    // Itens a recolher.
    this.itens = this.physics.add.group({ allowGravity: false });
    // Cada item leva um desafio (email/link no nível 1, publicação/notícia no nível 2).
    this.desafios = gerarDesafios(this.nivel, ITENS_POR_NIVEL, this.rnd);
    for (const desafio of this.desafios) {
      const c = this.celulaLivre();
      if (!c) break;
      this.ocupadas.add(c.col + ',' + c.lin);
      this.novoItem(c, desafio.imagem).setData('desafio', desafio);
    }

    // Um escudo (vida extra) escondido num sítio aleatório.
    this.escudos = this.physics.add.group({ allowGravity: false });
    const ce = this.celulaLivre(5);
    if (ce) this.novoItem(ce, 4, this.escudos);

    // Colisões e sobreposições (Arcade Physics).
    this.physics.add.collider(this.jogador, this.racks);
    this.physics.add.collider(this.virus, this.racks);
    this.physics.add.collider(this.virus, this.virus);
    this.physics.add.overlap(this.jogador, this.itens, (j, item) => this.apanharItem(item));
    this.physics.add.overlap(this.jogador, this.escudos, (j, escudo) => this.apanharEscudo(escudo));
    this.physics.add.overlap(this.jogador, this.virus, () => this.tocarVirus());
  }

  // Cria um item na célula dada, a flutuar devagar.
  novoItem(c, imagem, grupo = this.itens) {
    const item = grupo.create(c.x, c.y, 'itens', imagem).setDepth(3);
    this.tweens.add({ targets: item, y: c.y - 4, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return item;
  }

  // Dois emissores de partículas: um verde (bom) e um vermelho (mau).
  criarEfeitos() {
    const emissor = (tint) => this.add.particles(0, 0, 'faisca', {
      speed: { min: 40, max: 130 }, lifespan: 450, scale: { start: 1.2, end: 0 }, tint, emitting: false,
    }).setDepth(15);
    this.fxBom = emissor(COR.verde);
    this.fxMau = emissor(COR.vermelho);
  }

  // ---------- barra superior ----------

  criarBarra() {
    this.add.rectangle(0, 0, LARGURA, TOPO, 0x070d22).setOrigin(0).setDepth(30);
    this.add.rectangle(0, TOPO - 1, LARGURA, 2, COR.linha).setOrigin(0).setDepth(30);
    escrever(this, 16, 18, TITULOS[this.nivel], { fontSize: '20px', fontStyle: 'bold', color: COR.azulT }).setDepth(31);
    this.txtProgresso = escrever(this, 290, 20, '', { color: COR.cinza }).setDepth(31);
    this.txtPontos = escrever(this, 470, 18, '', { fontSize: '20px', fontStyle: 'bold', color: COR.laranjaT }).setDepth(31);
    botao(this, 700, 30, 'Menu', () => this.scene.start('CenaMenu'), { w: 70, h: 30, tam: '14px' }).setDepth(31);
    escrever(this, 770, 20, 'Vidas:').setDepth(31);
    this.icones = [];                                         // um escudo por vida
    for (let i = 0; i < VIDAS; i++) this.icones.push(this.add.image(840 + i * 22, 30, 'itens', 4).setScale(0.8).setDepth(31));
    this.atualizarBarra();
  }

  // Põe na barra os valores atuais de progresso, pontos e vidas.
  atualizarBarra() {
    this.txtProgresso.setText(`Mensagens: ${this.feitos}/${ITENS_POR_NIVEL}`);
    this.txtPontos.setText('Pontuação: ' + this.pontos);
    this.icones.forEach((icone, i) => icone.setVisible(i < this.vidas));
  }

  // Mostra o título do nível durante um instante.
  mostrarTituloNivel() {
    const t = escrever(this, ZONA.w / 2, ALTURA / 2, TITULOS[this.nivel], {
      fontSize: '28px', fontStyle: 'bold', color: COR.azulT, stroke: '#05102a', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: t, alpha: 0, y: t.y - 30, delay: 1200, duration: 600, onComplete: () => t.destroy() });
  }

  // ---------- painel da mensagem (lado direito) ----------
  // Estados: 'espera' (sem mensagem) -> 'decidir' (botões) -> 'resultado' (explicação + Continuar).

    criarPainel() {
    this.add.rectangle(PAINEL.x, TOPO, PAINEL.w, PAINEL.h, COR.painel).setOrigin(0);
    this.add.rectangle(PAINEL.x, TOPO, 2, PAINEL.h, COR.linha).setOrigin(0);
    this.pTitulo = escrever(this, PAINEL.x + 16, TOPO + 12, '', { fontSize: '17px', fontStyle: 'bold', color: COR.azulT });
    this.pTexto = escrever(this, PAINEL.x + 16, TOPO + 40, '', { fontSize: '12px', lineSpacing: 2, wordWrap: { width: PAINEL.w - 32 } });
    this.pLinhas = [];                                        // textos da análise / do resultado

    const cx = PAINEL.x + PAINEL.w / 2;
    const op = { w: PAINEL.w - 32, h: 30, tam: '14px' };
    this.btn = {
      denunciar: botao(this, cx, 438, '1  Denunciar', () => this.escolher('denunciar'), { ...op, cor: COR.vermelho }),
      verificar: botao(this, cx, 472, '2  Verificar', () => this.escolher('verificar'), { ...op, cor: COR.laranja }),
      confiar: botao(this, cx, 506, '3  Confiar', () => this.escolher('confiar'), { ...op, cor: COR.verde }),
      continuar: botao(this, cx, 506, 'Continuar (Enter)', () => this.continuar(), op),
    };
    // Atalhos de teclado.
    this.input.keyboard.on('keydown-ONE', () => this.escolher('denunciar'));
    this.input.keyboard.on('keydown-TWO', () => this.escolher('verificar'));
    this.input.keyboard.on('keydown-THREE', () => this.escolher('confiar'));
    this.input.keyboard.on('keydown-ENTER', () => this.continuar());
    this.input.keyboard.on('keydown-SPACE', () => this.continuar());
    this.mostrarEspera();
  }

  // Painel sem mensagem.
  mostrarEspera() {
    this.estado = 'espera';
    this.limparLinhas();
    this.pTitulo.setText('Área de análise');
    this.pTexto.setText('Recolhe um email, link ou publicação no mapa para o analisar.\n\nCuidado com os vírus roxos!').setColor(COR.cinza);
    Object.values(this.btn).forEach((b) => b.setVisible(false));
  }

  // Mostra a mensagem do desafio e os 3 botões de decisão.
  abrir(d) {
    this.estado = 'decidir';
    this.limparLinhas();
    this.pTitulo.setText(d.tipo === 'phishing' ? 'Mensagem encontrada' : 'Publicação encontrada');
    this.pTexto.setText(d.tipo === 'phishing'
      ? `De: ${d.de}\nAssunto: ${d.assunto}\n\n${d.corpo}\n\nLink: ${d.url}`
      : `Fonte: ${d.fonte}\n${d.formato === 'post' ? 'Publicação' : 'Artigo'} partilhado ${d.partilhas.toLocaleString('pt-PT')} vezes\n\n${d.titulo}`).setColor(COR.claro);
    [this.btn.denunciar, this.btn.verificar, this.btn.confiar].forEach((b) => { b.setVisible(true); b.ativar(true); });
    this.btn.continuar.setVisible(false);
  }

  // O jogador escolheu Denunciar, Verificar ou Confiar (botão ou tecla 1, 2, 3).
  escolher(escolha) {
    if (this.estado !== 'decidir') return;
    const d = this.desafio;
    const analise = analisar(d);

    if (escolha === 'verificar') {                            // só mostra as pistas; ainda falta decidir
      if (this.verificou) return;
      this.verificou = true;
      this.btn.verificar.ativar(false);
      som(this, 'scan');
      this.mostrarLinhas('Análise:', analise.linhas, true);
      return;
    }

    // Decisão final: certa se denunciou um falso ou confiou num verdadeiro.
    const certo = (escolha === 'denunciar') === d.falso;
    const pts = certo ? (this.verificou ? PONTOS.verificado : PONTOS.certo) : PONTOS.errado;
    this.pontos = Math.max(0, this.pontos + pts);
    som(this, certo ? 'correct' : 'wrong');
    (certo ? this.fxBom : this.fxMau).emitParticleAt(this.jogador.x, this.jogador.y, 16);

    const era = d.tipo === 'phishing' ? (d.falso ? 'phishing' : 'legítimo') : (d.falso ? 'desinformação' : 'fiável');
    this.estado = 'resultado';
    [this.btn.denunciar, this.btn.verificar, this.btn.confiar].forEach((b) => b.setVisible(false));
    this.btn.continuar.setVisible(true);
    this.mostrarLinhas((certo ? `Correto! +${pts}` : `Errado! ${pts} e perdes uma vida`) + `\nEra: ${era}`, analise.linhas, certo);
    if (!certo) this.perderVida();
    this.atualizarBarra();
  }

  // Escreve um cabeçalho e uma linha por verificação (verde = ok, vermelho = alerta) por baixo da mensagem.
    mostrarLinhas(cabecalho, linhas, ok) {
    this.limparLinhas();
    let y = this.pTexto.y + this.pTexto.height + 10;
    const escreve = (str, cor, negrito) => {
      const t = escrever(this, PAINEL.x + 16, y, str, { fontSize: '12px', color: cor, fontStyle: negrito ? 'bold' : 'normal', wordWrap: { width: PAINEL.w - 32 } });
      y += t.height + 3;
      this.pLinhas.push(t);
    };
    escreve(cabecalho, ok ? COR.verdeT : COR.vermelhoT, true);
    linhas.forEach((l) => escreve((l.ok ? '+ ' : '! ') + l.texto, l.ok ? COR.verdeT : COR.vermelhoT, false));
  }

  limparLinhas() {
    this.pLinhas.forEach((t) => t.destroy());
    this.pLinhas = [];
  }

  // Carregou em "Continuar": volta ao jogo (ou acaba o nível).
  continuar() {
    if (this.estado !== 'resultado') return;
    this.mostrarEspera();
    if (this.vidas === 0) return;                             // o Game Over já está agendado
    this.feitos++;
    this.atualizarBarra();
    this.aDecidir = false;
    this.physics.resume();
    if (this.feitos >= ITENS_POR_NIVEL) this.fimNivel();
  }

  // ---------- eventos do jogo ----------

  // O jogador tocou num item: pára o jogo e mostra a mensagem no painel.
  apanharItem(item) {
    if (this.aDecidir) return;
    this.aDecidir = true;
    this.desafio = item.getData('desafio');
    this.verificou = false;
    som(this, 'collect');
    this.fxBom.emitParticleAt(item.x, item.y, 12);
    this.tweens.killTweensOf(item);
    item.destroy();
    this.physics.pause();                                     // vírus e detetive ficam parados
    this.jogador.mover(new Phaser.Math.Vector2(0, 0));
    this.abrir(this.desafio);
  }

  // Escudo = uma vida extra (até ao máximo).
  apanharEscudo(escudo) {
    som(this, 'shield');
    this.fxBom.emitParticleAt(escudo.x, escudo.y, 12);
    escudo.destroy();
    this.vidas = Math.min(this.vidas + 1, VIDAS);
    this.atualizarBarra();
  }

  // Um vírus tocou no jogador: perde uma vida (e fica um bocado invulnerável).
  tocarVirus() {
    if (this.jogador.invulneravel) return;
    this.perderVida();
    this.fxMau.emitParticleAt(this.jogador.x, this.jogador.y, 14);
    this.cameras.main.shake(180, 0.01);
    som(this, 'hit');
    this.jogador.ferir();
  }

  // Tira uma vida; sem vidas, agenda o Game Over (com atraso para dar tempo de ler o resultado).
  perderVida() {
    this.vidas = Math.max(0, this.vidas - 1);
    this.atualizarBarra();
    if (this.vidas === 0) this.time.delayedCall(this.aDecidir ? 2200 : 300, () => this.fimDeJogo());
  }

  // Fim do nível: bónus por cada vida que sobra e depois nível 2 ou ecrã final.
  fimNivel() {
    som(this, 'levelup');
    this.pontos += this.vidas * PONTOS.porVida;
    if (this.nivel < 2) this.scene.start('CenaJogo', { nivel: 2, pontos: this.pontos, vidas: this.vidas, semente: this.semente });
    else this.scene.start('CenaFim', { pontos: this.pontos, ganhou: true, nivel: this.nivel, semente: this.semente });
  }

  // Sem vidas: ecrã de Game Over.
  fimDeJogo() {
    som(this, 'gameover');
    this.scene.start('CenaFim', { pontos: this.pontos, ganhou: false, nivel: this.nivel, semente: this.semente });
  }

  // ---------- ciclo de jogo ----------

  // Em cada frame: lê o teclado (ou o rato/toque), move o detetive e atualiza os vírus.
  update(tempo) {
    if (this.aDecidir) return;                                // enquanto decide, nada se mexe
    const k = this.teclas;
    const dir = new Phaser.Math.Vector2(
      (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0),
      (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0),
    );
    // Sem teclas: se o rato/dedo estiver carregado na área de jogo, anda até lá.
    const p = this.input.activePointer;
    if (dir.lengthSq() === 0 && p.isDown && p.x < PAINEL.x && p.y > TOPO) {
      dir.set(p.x - this.jogador.x, p.y - this.jogador.y);
      if (dir.length() > 8) dir.normalize(); else dir.set(0, 0);
    }
    this.jogador.mover(dir.limit(1));                         // limit(1): na diagonal não anda mais depressa
    this.virus.getChildren().forEach((v) => v.pensar(tempo, this.jogador));
  }
}
