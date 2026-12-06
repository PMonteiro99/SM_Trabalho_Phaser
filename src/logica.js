// logica.js - OS DOIS CONCEITOS TÉCNICOS DO JOGO (tema: engenharia social, phishing e desinformação).
//
//  Conceito 1 (nível 1) - deteção de phishing: os emails falsos são gerados por "typosquatting"
//    (domínios parecidos com o verdadeiro) e o botão Verificar analisa-os com a distância de
//    Levenshtein e uma pontuação de risco, como faz um filtro anti-phishing.
//  Conceito 2 (nível 2) - credibilidade de fontes: pontuação de 0 a 100 com a reputação da fonte,
//    a confirmação por outras fontes e o sensacionalismo do texto.
//
// Cada desafio é um objeto { tipo, falso, ... }. "falso" é a verdade: true = fraude/desinformação.

// ======================= CONCEITO 1: PHISHING =======================

// Marcas fictícias (para não imitar empresas reais).
const MARCAS = [
  { nome: 'Banco Aurora', dominio: 'bancoaurora.pt', assunto: 'conta' },
  { nome: 'LojaMax', dominio: 'lojamax.pt', assunto: 'encomenda' },
  { nome: 'Posta Rápida', dominio: 'postarapida.pt', assunto: 'entrega' },
  { nome: 'StreamPlus', dominio: 'streamplus.com', assunto: 'subscrição' },
  { nome: 'Seguros Atlas', dominio: 'segurosatlas.pt', assunto: 'apólice' },
  { nome: 'CloudBox', dominio: 'cloudbox.com', assunto: 'área de armazenamento' },
];

// Mensagens calmas (verdadeiras): [assunto, corpo].
const CALMAS = [
  ['A sua fatura já está disponível', 'A sua fatura do mês já pode ser consultada na área de cliente. Não precisa de fazer mais nada.'],
  ['Atualização das condições', 'Atualizámos as condições do serviço. Pode ler as novidades quando lhe der jeito, no nosso site.'],
  ['Obrigado pela sua preferência', 'Agradecemos a sua confiança na {marca}. Se tiver dúvidas sobre a sua {assunto}, estamos disponíveis no site oficial.'],
];
const URGENCIA = 'URGENTE: a sua {assunto} será bloqueada em 24 horas se não agir imediatamente!';
const PEDIDO_DADOS = 'Confirme a sua palavra-passe e o PIN do cartão através do link abaixo.';
const ASSUNTOS_FALSOS = ['Conta suspensa', 'Último aviso', 'Problema com a sua {assunto}', 'Ação necessária'];

// Palavras que a análise procura no texto.
const RE_URGENCIA = /urgente|imediat|24 horas|último aviso|bloquead|suspens|expira/i;
const RE_DADOS = /palavra-passe|password|\bpin\b|iban|cartão|credenciais|dados bancários/i;

// Distância de Levenshtein: nº mínimo de alterações (trocar, inserir, apagar letras)
// para transformar o texto a no texto b. "banc0aurora.pt" está a 1 de "bancoaurora.pt".
function levenshtein(a, b) {
  let linha = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nova = [i];
    for (let j = 1; j <= b.length; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + custo);
    }
    linha = nova;
  }
  return linha[b.length];
}

// Typosquatting: cria um domínio falso parecido com o verdadeiro.
function dominioFalso(dominio, rnd) {
  const [nome, fim] = dominio.split('.');
  const truques = [
    () => nome.replace(/[oli]/, (c) => ({ o: '0', l: '1', i: '1' }[c])) + '.' + fim,   // banc0aurora.pt
    () => nome.slice(0, 2) + nome[3] + nome[2] + nome.slice(4) + '.' + fim,             // letras trocadas
    () => nome + '-seguro.' + fim,                                                       // palavra extra
    () => nome + '.' + rnd.pick(['xyz', 'top', 'online']),                               // final diferente
  ];
  const falso = rnd.pick(truques)();
  return falso === dominio ? nome + '-apoio.' + fim : falso;     // garante que é mesmo diferente
}

// Se o domínio imita uma marca devolve { marca, dist }; se é o oficial (ou nada parecido) devolve null.
function imitaMarca(dominio) {
  for (const m of MARCAS) {
    if (dominio === m.dominio) return null;
    const dist = levenshtein(dominio, m.dominio);
    if (dist <= 3 || dominio.includes(m.dominio.split('.')[0])) return { marca: m.dominio, dist };
  }
  return null;
}

const dominioDe = (url) => url.split('/')[2];

// Gera uma mensagem de phishing. tipo: 'email' ou 'link' (SMS). Os falsos levam 2 a 3 sinais de alerta.
function gerarPhishing(rnd, tipo, falso) {
  const marca = rnd.pick(MARCAS);
  const sinais = falso ? rnd.shuffle(['remetente', 'urgencia', 'dados', 'link']).slice(0, rnd.between(2, 3)) : [];
  if (falso && tipo === 'link' && !sinais.includes('link')) sinais[0] = 'link';     // no SMS o link é a prova
  if (falso && tipo === 'email' && sinais.length === 1) sinais.push('link');
  const preencher = (s) => s.replace('{marca}', marca.nome).replace('{assunto}', marca.assunto);

  const dominio = sinais.includes('remetente') ? dominioFalso(marca.dominio, rnd) : marca.dominio;
  const de = tipo === 'email' ? 'suporte@' + dominio : marca.nome + ' (SMS)';

  const [assuntoCalmo, corpoCalmo] = rnd.pick(CALMAS);
  let corpo = preencher(corpoCalmo);
  if (sinais.includes('urgencia')) corpo = preencher(URGENCIA);
  if (sinais.includes('dados')) corpo += ' ' + PEDIDO_DADOS;
  const manipula = sinais.includes('urgencia') || sinais.includes('dados');
  const assunto = preencher(manipula ? rnd.pick(ASSUNTOS_FALSOS) : assuntoCalmo);

  const url = sinais.includes('link')
    ? rnd.pick(['http', 'https']) + '://' + dominioFalso(marca.dominio, rnd) + '/login'
    : 'https://' + marca.dominio + '/area-cliente';

  return { tipo: 'phishing', formato: tipo, imagem: tipo === 'email' ? 0 : 1, falso, de, assunto, corpo, url };
}

// Analisa uma mensagem. Devolve { falso, linhas: [{ ok, texto }] } - uma linha por verificação.
// Cada alerta soma pontos de risco; com 3 ou mais pontos é considerada fraude.
function analisarPhishing(m) {
  const linhas = [];
  let risco = 0;
  const verificar = (alerta, pontos, textoMau, textoBom) => {
    if (alerta) risco += pontos;
    linhas.push({ ok: !alerta, texto: alerta ? textoMau : textoBom });
  };

  if (m.de.includes('@')) {                                     // só os emails têm endereço
    const dom = m.de.split('@')[1];
    const r = imitaMarca(dom);
    verificar(!!r, 3, `Remetente "${dom}" imita "${r && r.marca}" (diferença de ${r && r.dist}).`, 'O domínio do remetente é o oficial.');
  }
  const link = imitaMarca(dominioDe(m.url));
  verificar(!!link, 3, `O link vai para "${dominioDe(m.url)}", que não é o site oficial.`, 'O link aponta para o site oficial.');
  verificar(m.url.startsWith('http://'), 1, 'O link não usa HTTPS (ligação não segura).', 'O link usa HTTPS.');
  verificar(RE_URGENCIA.test(m.corpo), 2, 'Cria urgência para te fazer agir sem pensar.', 'O tom é calmo, sem pressão.');
  verificar(RE_DADOS.test(m.corpo), 3, 'Pede dados sensíveis (palavra-passe, PIN ou cartão).', 'Não pede dados sensíveis.');
  return { falso: risco >= 3, linhas };
}

// ======================= CONCEITO 2: CREDIBILIDADE DE NOTÍCIAS =======================

// Fontes fictícias: [nome, reputação de 0 a 100].
const FONTES_BOAS = [['Jornal Horizonte', 85], ['Rede Atlântico', 80], ['Observatório Digital', 75], ['Gazeta do Minho', 82]];
const FONTES_MAS = [['Portal Verdade Já', 20], ['Notícias24h.blog', 25], ['O Boato Diário', 10], ['Mundo Secreto', 15]];

const TITULOS_VERDADEIROS = [
  'Câmara aprova obras de reabilitação da ponte pedonal',
  'Estudo conclui que dormir bem ajuda a memória dos estudantes',
  'Biblioteca municipal alarga o horário na época de exames',
  'Empresa local vai contratar cinquenta técnicos de informática',
  'Autoridades recomendam atualizar o telemóvel para corrigir falha de segurança',
  'Escola secundária vence torneio nacional de robótica',
  'Município inaugura nova ciclovia junto ao rio',
  'Universidade abre candidaturas para o próximo ano letivo',
];
const TITULOS_FALSOS = [
  'CHOCANTE: cientistas escondem que o Wi-Fi apaga a memória!!!',
  'URGENTE!!! Partilha antes que apaguem: vão proibir os telemóveis em casa!',
  'Segredo INACREDITÁVEL que os professores odeiam: passa a tudo sem estudar!',
  'ÚLTIMA HORA!!! Aplicação gratuita dá 500 euros a quem partilhar com dez amigos',
  'Mudança de hora vai APAGAR os dados do teu telemóvel, partilha já!!',
  'Revelado o truque secreto que as lojas escondem para tudo ficar de graça!!',
];
const RE_ISCA = /partilha|segredo|chocante|inacredit|urgente|odeiam|escondem|última hora/gi;

// Mede o sensacionalismo do texto (0 a 4): palavras GRITADAS, "!" e expressões de isco (clickbait).
function sensacionalismo(texto) {
  const gritadas = (texto.match(/\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{4,}\b/g) || []).length;
  const exclamacoes = (texto.match(/!/g) || []).length;
  const iscos = (texto.match(RE_ISCA) || []).length;
  return Math.min(4, gritadas + Math.min(exclamacoes, 2) + iscos);
}

// Gera uma notícia. formato: 'post' (publicação) ou 'noticia' (artigo).
function gerarNoticia(rnd, formato, falso) {
  const [fonte, reputacao] = rnd.pick(falso ? FONTES_MAS : FONTES_BOAS);
  return {
    tipo: 'noticia', formato, imagem: formato === 'post' ? 2 : 3, falso, fonte, reputacao,
    titulo: rnd.pick(falso ? TITULOS_FALSOS : TITULOS_VERDADEIROS),
    confirmacoes: falso ? rnd.between(0, 1) : rnd.between(2, 3),        // outras fontes que confirmam
    partilhas: falso ? rnd.between(8, 40) * 1000 : rnd.between(40, 900), // as falsas "viralizam"
  };
}

// Credibilidade = reputação (até 50) + confirmações (até 30) + linguagem calma (até 20). Abaixo de 55 é duvidosa.
function analisarNoticia(n) {
  const sens = sensacionalismo(n.titulo);
  const pontos = Math.round(n.reputacao * 0.5 + n.confirmacoes * 10 + Math.max(0, 20 - sens * 5));
  const linhas = [
    { ok: n.reputacao >= 60, texto: `Reputação da fonte "${n.fonte}": ${n.reputacao}/100.` },
    { ok: n.confirmacoes >= 2, texto: n.confirmacoes >= 2 ? `Confirmada por ${n.confirmacoes} outras fontes fiáveis.` : `Só ${n.confirmacoes} outra(s) fonte(s) a confirmar.` },
    { ok: sens <= 1, texto: sens <= 1 ? 'Linguagem calma e factual.' : 'Linguagem sensacionalista (maiúsculas, "!" ou isco).' },
    { ok: pontos >= 55, texto: `Credibilidade total: ${pontos}/100 (mínimo 55).` },
  ];
  return { falso: pontos < 55, linhas };
}

// ======================= DESAFIOS DE CADA NÍVEL =======================

// Cria "quantos" desafios: 3 a 5 são falsos, os outros verdadeiros, por ordem aleatória.
// Nível 1 = phishing, nível 2 = notícias.
function gerarDesafios(nivel, quantos, rnd) {
  const falsos = rnd.between(3, 5);
  const lista = [];
  for (let i = 0; i < quantos; i++) {
    const falso = i < falsos;
    lista.push(nivel === 1
      ? gerarPhishing(rnd, rnd.pick(['email', 'link']), falso)
      : gerarNoticia(rnd, rnd.pick(['post', 'noticia']), falso));
  }
  return rnd.shuffle(lista);
}

// Analisa um desafio com o analisador certo.
function analisar(desafio) {
  return desafio.tipo === 'phishing' ? analisarPhishing(desafio) : analisarNoticia(desafio);
}
