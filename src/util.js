// util.js - pequenas funções usadas por várias cenas: texto, botões, sons e pontuações.

// Escreve texto (resolução 2x para ficar nítido quando o jogo é ampliado).
function escrever(cena, x, y, str, estilo = {}) {
  return cena.add.text(x, y, str, {
    fontFamily: 'Verdana, Tahoma, sans-serif', fontSize: '16px', color: COR.claro, resolution: 2, ...estilo,
  });
}

// Toca um efeito sonoro.
function som(cena, nome) {
  cena.sound.play(nome, { volume: 0.8 });
}

// Liga a música de fundo (só uma vez; continua a tocar ao mudar de cena).
function musica(cena) {
  let m = cena.game.registry.get('musica');
  if (!m) {
    m = cena.sound.add('music', { loop: true, volume: 0.3 });
    cena.game.registry.set('musica', m);
  }
  if (!m.isPlaying) m.play();
}

// Cria um botão (retângulo + texto). Funciona com rato e com toque.
// Devolve um contentor com o método ativar(true/false) para ligar/desligar o botão.
function botao(cena, x, y, texto, aoClicar, op = {}) {
  const { w = 260, h = 48, tam = '20px', cor = COR.azul } = op;
  const fundo = cena.add.rectangle(0, 0, w, h, 0x16254d).setStrokeStyle(2, cor).setInteractive({ useHandCursor: true });
  const rotulo = escrever(cena, 0, 0, texto, { fontSize: tam, fontStyle: 'bold' }).setOrigin(0.5);
  const b = cena.add.container(x, y, [fundo, rotulo]);
  b.ativo = true;
  b.ativar = (sim) => { b.ativo = sim; b.setAlpha(sim ? 1 : 0.4); };
  fundo.on('pointerover', () => fundo.setFillStyle(0x22407d));
  fundo.on('pointerout', () => fundo.setFillStyle(0x16254d));
  fundo.on('pointerdown', () => {
    if (!b.ativo || !b.visible) return;       // botão desligado ou escondido: ignora
    som(cena, 'click');
    aoClicar();
  });
  return b;
}

// Pontuações guardadas no navegador (localStorage): lista das 5 melhores.
function pontuacoes() {
  try { return JSON.parse(localStorage.getItem('cyberDetective.pontuacoes')) || []; } catch (e) { return []; }
}

// Guarda uma pontuação e devolve o lugar no ranking (1 = recorde).
function guardarPontuacao(pontos) {
  const lista = pontuacoes();
  const nova = { pontos, data: new Date().toISOString().slice(0, 10) };
  lista.push(nova);
  lista.sort((a, b) => b.pontos - a.pontos);
  const top = lista.slice(0, 5);
  try { localStorage.setItem('cyberDetective.pontuacoes', JSON.stringify(top)); } catch (e) { /* ignora */ }
  return top.indexOf(nova) + 1;               // 0 se ficou fora do top 5
}
