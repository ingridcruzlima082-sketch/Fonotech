/* FonoTech · Cartões para imprimir e plastificar
   Um só motor para 3 kits: window.KIT = 'sequencia' | 'vocabulario' | 'pragmatica'.
   Cada folha é um A4 de 794 × 1123 px (96 dpi). */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const embaralhar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const CORES = ['#E8D5F5', '#F8D7E3', '#CFE0F7', '#FDF1C3', '#CDEFE0', '#FBD3C1', '#DCEBC9'];
  const BORDAS = ['#B79AD6', '#E59BB8', '#8FB2E3', '#E6CB6A', '#7FCBA6', '#EDA283', '#9DC47E'];
  const W = 794, H = 1123, M = 30;

  // ---------------- dados ----------------
  const SEQ = [
    { t: 'A banana', n: 'f', c: [['🍌', 'Tem uma banana'], ['🍌👐', 'Descasca a banana'], ['😋🍌', 'Come a banana'], ['🗑️', 'Joga a casca no lixo']] },
    { t: 'A pipoca', n: 'f', c: [['🌽', 'Pega o milho'], ['🍳', 'Coloca na panela'], ['💥', 'O milho estoura'], ['🍿', 'A pipoca está pronta']] },
    { t: 'O bolo', n: 'f', c: [['🎂', 'Tem um bolo inteiro'], ['🔪', 'Corta o bolo'], ['🍰', 'Põe uma fatia no prato'], ['😋', 'Come o bolo']] },
    { t: 'O ovo', n: 'f', c: [['🥚', 'Tem um ovo'], ['🐣', 'O pintinho sai do ovo'], ['🐥', 'O pintinho cresce'], ['🐔', 'Vira uma galinha']] },
    { t: 'A flor', n: 'f', c: [['🌰', 'Planta a semente'], ['🌱', 'Nasce um brotinho'], ['🌿', 'A planta cresce'], ['🌻', 'Abre uma flor']] },
    { t: 'O suco', n: 'f', c: [['🍊', 'Pega as laranjas'], ['🔪🍊', 'Corta as laranjas'], ['🧃', 'Faz o suco'], ['🥤😋', 'Bebe o suco']] },
    { t: 'A chuva', n: 'f', c: [['☁️', 'O céu fica nublado'], ['🌧️', 'Começa a chover'], ['🌦️', 'A chuva para'], ['🌈', 'Aparece o arco-íris']] },
    { t: 'A carta', n: 'f', c: [['✍️', 'Escreve a carta'], ['✉️', 'Fecha o envelope'], ['📮', 'Põe no correio'], ['📬', 'Chega na casa do amigo']] },
    { t: 'A pescaria', n: 'f', c: [['🎣', 'Joga o anzol no rio'], ['🐟', 'O peixe chega perto'], ['🎣🐟', 'Puxa o peixe'], ['🪣🐟', 'Põe o peixe no balde']] },
    { t: 'O boneco de neve', n: 'f', c: [['❄️', 'Cai neve'], ['⚪', 'Faz uma bola de neve'], ['⛄', 'Monta o boneco'], ['☀️💧', 'O sol derrete o boneco']] },
    { t: 'Escovar os dentes', n: 'a', c: [['🪥', 'Pega a escova'], ['🧴🪥', 'Põe a pasta'], ['😁🪥', 'Escova os dentes'], ['🚰', 'Enxágua a boca']] },
    { t: 'Lavar as mãos', n: 'a', c: [['🚰', 'Abre a torneira'], ['🧼', 'Passa sabão'], ['💦👐', 'Enxágua as mãos'], ['🧻', 'Seca as mãos']] },
    { t: 'Hora de dormir', n: 'a', c: [['🌙', 'Fica de noite'], ['🛁', 'Toma banho'], ['🛏️', 'Deita na cama'], ['😴', 'Dorme']] },
    { t: 'Vestir-se', n: 'a', c: [['👕', 'Veste a camiseta'], ['👖', 'Veste a calça'], ['🧦', 'Põe as meias'], ['👟', 'Calça o tênis']] },
    { t: 'Indo para a escola', n: 'a', c: [['⏰', 'O despertador toca'], ['🥣', 'Toma café da manhã'], ['🎒', 'Pega a mochila'], ['🏫', 'Chega na escola']] },
    { t: 'A festa de aniversário', n: 'a', c: [['🎈', 'Enfeitam a sala'], ['🎁', 'Os convidados chegam'], ['🎂', 'Cantam parabéns'], ['👋', 'Todos se despedem']] },
    { t: 'Fazer um sanduíche', n: 'a', c: [['🍞', 'Pega o pão'], ['🧀', 'Põe o queijo'], ['🥪', 'Fecha o sanduíche'], ['😋', 'Come o sanduíche']] },
    { t: 'Tomar banho', n: 'a', c: [['🚿', 'Liga o chuveiro'], ['🧴', 'Passa xampu'], ['🧼', 'Passa sabonete'], ['🧺', 'Se enxuga com a toalha']] },
    { t: 'O sorvete', n: 'b', c: [['🍦😋', 'A menina compra um sorvete'], ['🤸', 'Ela tropeça na calçada'], ['🍦💥', 'O sorvete cai e ela chora'], ['👨🍦😊', 'O pai compra outro']] },
    { t: 'A pipa presa', n: 'b', c: [['🪁', 'Os amigos soltam pipa'], ['🌳🪁', 'A pipa fica presa na árvore'], ['🪜', 'O vizinho traz uma escada'], ['🪁😄', 'Eles pegam a pipa de volta']] },
    { t: 'O piquenique', n: 'b', c: [['🧺☀️', 'A família faz um piquenique'], ['☁️', 'O céu fica escuro'], ['🌧️🏃', 'Chove e eles correm'], ['🏠☕', 'Em casa, tomam chocolate quente']] },
    { t: 'O dente mole', n: 'b', c: [['🦷😬', 'O dente está mole'], ['🍎', 'Ela morde uma maçã'], ['🦷✋', 'O dente cai'], ['🛏️🧚', 'Põe o dente embaixo do travesseiro']] },
    { t: 'O gato sumiu', n: 'b', c: [['🐈🏠', 'O gato some de casa'], ['🔎😟', 'O menino procura pelo bairro'], ['📄', 'Ele cola cartazes'], ['👵🐈', 'A vizinha devolve o gato']] },
    { t: 'O pneu furado', n: 'b', c: [['🚲😄', 'O menino anda de bicicleta'], ['📌', 'Passa por cima de um prego'], ['🛞💨', 'O pneu fura'], ['👨🔧', 'O pai conserta o pneu']] },
    { t: 'O castelo de areia', n: 'b', c: [['🏖️🪣', 'Fazem um castelo de areia'], ['🏰', 'O castelo fica lindo'], ['🌊', 'A onda derruba o castelo'], ['🏰💪', 'Constroem outro, longe do mar']] },
    { t: 'A bola na janela', n: 'b', c: [['⚽', 'Jogam bola na rua'], ['🪟💥', 'A bola quebra a janela'], ['🙇', 'Eles pedem desculpas'], ['🧹🤝', 'Ajudam a limpar']] }
  ];
  const NIVEL_SEQ = { f: '🍌 Objetos e natureza (mais fácil)', a: '🪥 Rotinas do dia a dia', b: '📖 Histórias com problema e solução' };

  const CAT = {
    animais: ['🐾 Animais', [['🐶', 'cachorro'], ['🐱', 'gato'], ['🐮', 'vaca'], ['🐴', 'cavalo'], ['🐷', 'porco'], ['🐔', 'galinha'], ['🦆', 'pato'], ['🐰', 'coelho'], ['🦁', 'leão'], ['🐘', 'elefante'], ['🐵', 'macaco'], ['🦒', 'girafa'], ['🐟', 'peixe'], ['🐢', 'tartaruga'], ['🐸', 'sapo'], ['🦋', 'borboleta']]],
    frutas: ['🍎 Frutas', [['🍎', 'maçã'], ['🍌', 'banana'], ['🍇', 'uva'], ['🍊', 'laranja'], ['🍓', 'morango'], ['🍍', 'abacaxi'], ['🍉', 'melancia'], ['🍐', 'pera'], ['🍋', 'limão'], ['🥭', 'manga'], ['🍒', 'cereja'], ['🍑', 'pêssego'], ['🥝', 'kiwi'], ['🥥', 'coco'], ['🥑', 'abacate']]],
    alimentos: ['🍞 Alimentos', [['🍞', 'pão'], ['🧀', 'queijo'], ['🥚', 'ovo'], ['🥛', 'leite'], ['🍚', 'arroz'], ['🎂', 'bolo'], ['🍕', 'pizza'], ['🍦', 'sorvete'], ['🍪', 'biscoito'], ['🍿', 'pipoca'], ['🥪', 'sanduíche'], ['🍟', 'batata frita'], ['🍝', 'macarrão'], ['🧃', 'suco'], ['🍫', 'chocolate'], ['🌽', 'milho']]],
    transportes: ['🚗 Transportes', [['🚗', 'carro'], ['🚌', 'ônibus'], ['✈️', 'avião'], ['🚲', 'bicicleta'], ['⛵', 'barco'], ['🚂', 'trem'], ['🏍️', 'moto'], ['🚚', 'caminhão'], ['🚁', 'helicóptero'], ['🚀', 'foguete'], ['🚑', 'ambulância'], ['🚕', 'táxi'], ['🚜', 'trator'], ['🚢', 'navio'], ['🛴', 'patinete'], ['🚒', 'caminhão de bombeiro']]],
    roupas: ['👕 Roupas e acessórios', [['👕', 'camiseta'], ['👖', 'calça'], ['👗', 'vestido'], ['🧦', 'meia'], ['👟', 'tênis'], ['🧢', 'boné'], ['🧥', 'casaco'], ['🧤', 'luva'], ['🧣', 'cachecol'], ['👞', 'sapato'], ['🩴', 'chinelo'], ['👓', 'óculos'], ['👜', 'bolsa'], ['👒', 'chapéu'], ['🩳', 'short'], ['🩱', 'maiô']]],
    casa: ['🏠 Objetos da casa', [['🛏️', 'cama'], ['🛋️', 'sofá'], ['🪑', 'cadeira'], ['🚪', 'porta'], ['🪟', 'janela'], ['🚿', 'chuveiro'], ['🚽', 'vaso sanitário'], ['🛁', 'banheira'], ['📺', 'televisão'], ['💡', 'lâmpada'], ['⏰', 'relógio'], ['🔑', 'chave'], ['🧹', 'vassoura'], ['☎️', 'telefone'], ['🪞', 'espelho'], ['🧸', 'ursinho']]],
    corpo: ['✋ Partes do corpo', [['👁️', 'olho'], ['👃', 'nariz'], ['👄', 'boca'], ['👂', 'orelha'], ['✋', 'mão'], ['🦶', 'pé'], ['🦵', 'perna'], ['💪', 'braço'], ['🦷', 'dente'], ['👅', 'língua'], ['🧠', 'cérebro'], ['🫀', 'coração']]],
    brinquedos: ['🧸 Brinquedos', [['⚽', 'bola'], ['🧸', 'ursinho'], ['🪁', 'pipa'], ['🎈', 'balão'], ['🪀', 'ioiô'], ['🧩', 'quebra-cabeça'], ['🎲', 'dado'], ['🥁', 'tambor'], ['🎸', 'violão'], ['🛹', 'skate'], ['🤖', 'robô'], ['🪆', 'boneca'], ['🪃', 'bumerangue'], ['🎯', 'alvo']]],
    natureza: ['🌳 Natureza', [['☀️', 'sol'], ['🌙', 'lua'], ['⭐', 'estrela'], ['☁️', 'nuvem'], ['🌧️', 'chuva'], ['🌈', 'arco-íris'], ['🌳', 'árvore'], ['🌸', 'flor'], ['🍃', 'folha'], ['⛰️', 'montanha'], ['🌊', 'mar'], ['🔥', 'fogo'], ['❄️', 'neve'], ['🌋', 'vulcão'], ['🌵', 'cacto'], ['🍄', 'cogumelo']]],
    profissoes: ['👩‍⚕️ Profissões', [['👨‍⚕️', 'médico'], ['👩‍🏫', 'professora'], ['👨‍🚒', 'bombeiro'], ['👮', 'policial'], ['👨‍🍳', 'cozinheiro'], ['👨‍🚀', 'astronauta'], ['👩‍🔬', 'cientista'], ['👨‍🌾', 'agricultor'], ['👨‍🔧', 'mecânico'], ['👩‍🎨', 'pintora'], ['👨‍🎤', 'cantor'], ['👩‍✈️', 'pilota de avião']]],
    escola: ['✏️ Escola', [['✏️', 'lápis'], ['📓', 'caderno'], ['📖', 'livro'], ['✂️', 'tesoura'], ['📏', 'régua'], ['🎒', 'mochila'], ['🖍️', 'giz de cera'], ['💻', 'computador'], ['🌎', 'globo'], ['🖌️', 'pincel'], ['📎', 'clipe'], ['🧮', 'ábaco']]]
  };

  const SITUACOES = [
    ['🎁', 'Você ganhou um presente de que não gostou muito. A pessoa está olhando para você.', 'O que você diria?', 'Agradecer'],
    ['🍕', 'Você está com muita fome na casa da vovó, e ainda não é hora do almoço.', 'Como você pediria?', 'Pedir'],
    ['⚽', 'Um colega pegou a sua bola sem pedir.', 'O que você falaria?', 'Resolver conflito'],
    ['🤕', 'Seu amigo caiu no recreio e está chorando.', 'O que você faria e diria?', 'Empatia'],
    ['🙋', 'Você não entendeu o que a professora explicou.', 'O que você faria?', 'Pedir ajuda'],
    ['🚪', 'Você chegou atrasado e a aula já começou.', 'O que você diria ao entrar?', 'Cumprimentar e se desculpar'],
    ['📞', 'O telefone tocou. É para a sua mãe, mas ela está no banho.', 'O que você diria?', 'Telefone'],
    ['🧃', 'Você derrubou suco no tapete da casa do seu amigo.', 'O que você faria e diria?', 'Pedir desculpas'],
    ['👋', 'Chegou uma visita que você não conhece na sua casa.', 'O que você diria?', 'Cumprimentar'],
    ['🎮', 'Você quer jogar o videogame, mas o seu irmão está jogando.', 'Como você pediria?', 'Pedir a vez'],
    ['🍰', 'Ofereceram um doce de que você não gosta.', 'Como você recusaria?', 'Recusar com educação'],
    ['🛝', 'Tem uma fila para o escorregador e você quer muito ir.', 'O que você faria?', 'Esperar a vez'],
    ['🎂', 'Hoje é o aniversário do seu colega de sala.', 'O que você diria para ele?', 'Felicitar'],
    ['🧸', 'Seu primo quer brincar com o seu brinquedo preferido.', 'O que você diria?', 'Compartilhar'],
    ['🥱', 'Seu amigo está contando uma história que você achou chata.', 'O que você faria?', 'Escutar o outro'],
    ['🏬', 'Você está no shopping e precisa achar o banheiro.', 'Para quem você perguntaria? O que diria?', 'Pedir informação'],
    ['💥', 'Você esbarrou em alguém sem querer no corredor.', 'O que você diria?', 'Pedir desculpas'],
    ['✏️', 'Você esqueceu o seu lápis e precisa fazer a tarefa.', 'Como você pediria emprestado?', 'Pedir'],
    ['👂', 'Seu amigo falou uma coisa e você não ouviu direito.', 'O que você diria?', 'Pedir para repetir'],
    ['🧒', 'Tem um colega novo sozinho no recreio.', 'Como você puxaria conversa?', 'Iniciar conversa'],
    ['🍽️', 'Você terminou de comer e quer sair da mesa.', 'O que você diria?', 'Pedir licença'],
    ['🏆', 'Você ganhou o jogo e o seu amigo perdeu.', 'O que você diria para ele?', 'Ganhar com respeito'],
    ['😤', 'Você perdeu o jogo e ficou muito chateado.', 'O que você faria? O que diria?', 'Lidar com a frustração'],
    ['🎨', 'Sua amiga te mostrou um desenho e pediu a sua opinião.', 'O que você diria?', 'Elogiar'],
    ['🚌', 'No ônibus, entrou uma senhora e não tem lugar para ela sentar.', 'O que você faria e diria?', 'Gentileza'],
    ['🙊', 'Seu amigo te contou um segredo e outro colega quer saber.', 'O que você diria?', 'Guardar segredo'],
    ['🧑‍🏫', 'Você quer falar, mas a professora está conversando com outra pessoa.', 'O que você faria?', 'Esperar a vez de falar'],
    ['🎁', 'Você recebeu um presente que adorou!', 'O que você diria?', 'Agradecer']
  ];
  const EMOCOES = [['😄', 'feliz'], ['😢', 'triste'], ['😠', 'bravo'], ['😨', 'com medo'], ['😲', 'surpreso'], ['🤢', 'com nojo'], ['😴', 'cansado'], ['😳', 'envergonhado'], ['😟', 'preocupado'], ['🥰', 'amado'], ['😑', 'entediado'], ['😕', 'confuso'], ['🤒', 'doente'], ['😌', 'calmo'], ['🤩', 'animado'], ['🥹', 'orgulhoso'], ['😤', 'frustrado'], ['🥺', 'com saudade']];
  const CONVERSA = [
    ['🍕', 'Qual é a sua comida preferida?'], ['🐶', 'Você tem algum bicho de estimação? Como ele é?'], ['🎮', 'Do que você mais gosta de brincar?'], ['🏖️', 'Qual foi o lugar mais legal em que você já foi?'],
    ['🦸', 'Se você tivesse um superpoder, qual seria?'], ['🎂', 'Como foi o seu último aniversário?'], ['📺', 'Qual desenho ou filme você mais gosta? Por quê?'], ['🏫', 'O que você mais gosta na escola? E o que menos gosta?'],
    ['😂', 'Me conta uma coisa engraçada que aconteceu com você.'], ['🌙', 'O que você fez no fim de semana?'], ['👨‍👩‍👧', 'Quem mora na sua casa com você?'], ['🎁', 'Que presente você gostaria de ganhar?'],
    ['😨', 'Do que você tem medo?'], ['👩‍🚀', 'O que você quer ser quando crescer?'], ['🍦', 'Sorvete ou chocolate? Por quê?'], ['🌧️', 'O que você gosta de fazer em dia de chuva?'],
    ['🎵', 'Qual música você gosta de cantar?'], ['🧑‍🤝‍🧑', 'Quem é o seu melhor amigo? O que vocês fazem juntos?'], ['🐉', 'Se você pudesse ter qualquer animal, qual seria?'], ['🏆', 'Uma coisa que você faz muito bem.'],
    ['😡', 'O que te deixa bravo?'], ['🗺️', 'Se você pudesse viajar para qualquer lugar, para onde iria?'], ['🍳', 'O que você comeu hoje no café da manhã?'], ['💭', 'Faça uma pergunta para mim!']
  ];

  // ---------------- utilidades ----------------
  function nGraf(s) {
    try { return [...new Intl.Segmenter('pt', { granularity: 'grapheme' }).segment(s)].length; }
    catch (e) { return Array.from(s).filter(c => !/[\u200d\ufe0f]/.test(c)).length; }
  }
  const emo = (s, base) => `<span class="emo" style="font-size:${Math.round(base / Math.max(1, nGraf(s) * .72))}px">${s}</span>`;
  const txt = (s, cfg) => esc(cfg.maiusc ? s.toUpperCase() : s);
  let folhas = [];
  function folha(titulo, html, cls) { folhas.push({ titulo, html, cls: cls || '' }); }
  function rodape(nome, aviso) { return `<div class="rodape"><span>${aviso || '✂️ Recorte na linha pontilhada e plastifique.'}</span><span>FonoTech · ${esc(nome)}</span></div>`; }
  function grade(itens, cols, rows, cw, ch, gx, gy, fn, top) {
    const pgs = [];
    for (let i = 0; i < itens.length; i += cols * rows) {
      const pg = itens.slice(i, i + cols * rows);
      pgs.push(`<div class="grade" style="top:${top || M}px;grid-template-columns:repeat(${cols},${cw}px);grid-auto-rows:${ch}px;column-gap:${gx}px;row-gap:${gy}px">${pg.map(fn).join('')}</div>`);
    }
    return pgs;
  }
  const cartao = (inner, cor, borda, extra) => `<div class="corte"><div class="cartao" style="background:${cor};border-color:${borda};${extra || ''}">${inner}</div></div>`;

  // ---------------- configuração (preferências) ----------------
  const CHAVE = 'fonotech_imprimir_' + window.KIT;
  const PADRAO = {
    sequencia: { eco: true, niveis: ['f', 'a', 'b'], tam: 'padrao', legenda: true, numero: false, maiusc: false, base: true, casas: 4, titulo: true },
    vocabulario: { eco: true, cats: ['animais', 'frutas', 'transportes'], tam: 'medio', nome: true, maiusc: false, partes: ['cartoes', 'classificar', 'intruso'] },
    pragmatica: { eco: true, partes: ['situacoes', 'emocoes', 'conversa'], maiusc: false }
  }[window.KIT];
  let cfg = Object.assign({}, PADRAO);
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch (e) { }
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch (e) { } };

  function chips(rotulo, chave, lista, multi) {
    const v = cfg[chave];
    return `<div class="op-linha"><b>${rotulo}</b>${lista.map(([k, n]) => {
      const on = multi ? v.includes(k) : v === k;
      return `<button type="button" class="chip${on ? ' on' : ''}" data-c="${chave}" data-k="${esc(String(k))}" data-m="${multi ? 1 : 0}">${n}</button>`;
    }).join('')}</div>`;
  }
  function liga(rotulo, chave) { return `<button type="button" class="chip${cfg[chave] ? ' on' : ''}" data-c="${chave}" data-t="1">${rotulo}</button>`; }

  function painel() {
    let h = `<div class="op-linha"><b>Folhas:</b><button type="button" class="chip${cfg.eco ? ' on' : ''}" data-c="eco" data-k="1" data-e="1">📄 Econômica (até 2 folhas)</button><button type="button" class="chip${cfg.eco ? '' : ' on'}" data-c="eco" data-k="0" data-e="1">📚 Completa (todas as figuras)</button></div>`;
    if (window.KIT === 'sequencia') {
      h += chips('Histórias:', 'niveis', Object.entries(NIVEL_SEQ), true);
      if (!cfg.eco) h += chips('Tamanho:', 'tam', [['padrao', '4 histórias por folha'], ['grande', '1 história por folha (cartões grandes)']]);
      h += `<div class="op-linha"><b>Nos cartões:</b>${liga('📝 Frase embaixo', 'legenda')}${liga('🔢 Número no canto (autocorreção)', 'numero')}${liga('🏷️ Título da história', 'titulo')}${liga('🔠 LETRA MAIÚSCULA', 'maiusc')}</div>`;
      h += cfg.eco ? `<div class="op-linha"><b>Base:</b>${liga('🧩 Incluir a base "Primeiro → Depois → No fim" (fica com 4 histórias)', 'ecoBase')}</div>` : `<div class="op-linha"><b>Base:</b>${liga('🧩 Incluir a base "Primeiro → Depois → No fim"', 'base')}</div>`;
    } else if (window.KIT === 'vocabulario') {
      h += chips('Categorias:', 'cats', Object.entries(CAT).map(([k, c]) => [k, c[0]]), true);
      if (!cfg.eco) h += chips('Incluir:', 'partes', [['cartoes', '🃏 Cartões de figuras'], ['classificar', '🗂️ Prancha de classificar'], ['intruso', '🔍 Qual não combina?']], true);
      if (!cfg.eco) h += chips('Tamanho dos cartões:', 'tam', [['grande', 'Grande (6 por folha)'], ['medio', 'Médio (12)'], ['pequeno', 'Pequeno (20)']]);
      h += `<div class="op-linha"><b>Nos cartões:</b>${liga('📝 Nome da figura', 'nome')}${liga('🔠 LETRA MAIÚSCULA', 'maiusc')}</div>`;
    } else {
      if (!cfg.eco) h += chips('Incluir:', 'partes', [['situacoes', '💬 O que você diria? (situações)'], ['emocoes', '😊 Cartões de emoções'], ['conversa', '🗨️ Cartões de conversa + "minha vez / sua vez"']], true);
      h += `<div class="op-linha"><b>Texto:</b>${liga('🔠 LETRA MAIÚSCULA', 'maiusc')}</div>`;
    }
    h += `<div class="op-linha"><button type="button" class="chip" id="btnSortear">🔀 Sortear de novo</button></div>`;
    $('opcoes').innerHTML = h;
    $('opcoes').querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const c = b.dataset.c;
      if (b.dataset.e) cfg.eco = b.dataset.k === '1';
      else if (b.dataset.t) cfg[c] = !cfg[c];
      else if (b.dataset.m === '1') { const k = b.dataset.k; cfg[c] = cfg[c].includes(k) ? cfg[c].filter(x => x !== k) : cfg[c].concat(k); }
      else cfg[c] = b.dataset.k;
      salvar(); painel(); montar();
    });
    $('btnSortear').onclick = montar;
  }

  // ---------------- kits ----------------
  function kitSequencia() {
    const lista = SEQ.filter(s => cfg.niveis.includes(s.n));
    const nome = 'Sequência lógica';
    const numero = i => cfg.numero ? `<span class="num">${i + 1}</span>` : '';
    if (cfg.tam === 'padrao') {
      const cw = 170, chh = cfg.legenda ? 205 : 170;
      for (let i = 0; i < lista.length; i += 4) {
        const bloco = lista.slice(i, i + 4).map((s, k) => {
          const cor = CORES[(i + k) % CORES.length], bd = BORDAS[(i + k) % BORDAS.length];
          const cards = s.c.map((c, j) => cartao(`${numero(j)}${emo(c[0], 92)}${cfg.legenda ? `<span class="leg">${txt(c[1], cfg)}</span>` : ''}`, cor, bd)).join('');
          return `<div class="seq-bloco">${cfg.titulo ? `<div class="seq-tit">${txt(s.t, cfg)}</div>` : ''}<div class="seq-linha" style="grid-template-columns:repeat(4,${cw}px);grid-auto-rows:${chh}px">${cards}</div></div>`;
        }).join('');
        folha(`Cartões de sequência ${Math.floor(i / 4) + 1}`, `<div class="pilha">${bloco}</div>${rodape(nome)}`);
      }
    } else {
      lista.forEach((s, i) => {
        const cor = CORES[i % CORES.length], bd = BORDAS[i % BORDAS.length];
        const cards = s.c.map((c, j) => cartao(`${numero(j)}${emo(c[0], 190)}${cfg.legenda ? `<span class="leg grande">${txt(c[1], cfg)}</span>` : ''}`, cor, bd)).join('');
        folha(`${s.t}`, `${cfg.titulo ? `<div class="seq-tit grande" style="position:absolute;top:${M}px;left:0;right:0">${txt(s.t, cfg)}</div>` : ''}<div class="grade" style="top:${M + 56}px;grid-template-columns:repeat(2,352px);grid-auto-rows:465px;column-gap:30px;row-gap:24px">${cards}</div>${rodape(nome)}`);
      });
    }
    if (cfg.base) {
      const R = ['Primeiro', 'Depois', 'Depois', 'No fim'];
      if (cfg.tam === 'padrao') {
        const base = `<div class="base"><div class="base-tit">${txt('Primeiro… depois… no fim!', cfg)}</div><div class="base-linha">${R.map((r, i) => `<div class="casa-b"><div class="casa-r" style="background:${CORES[i]}">${i + 1}. ${txt(r, cfg)}</div><div class="casa-v"></div></div>`).join('')}</div></div>`;
        folha('Base para montar a sequência', `<div class="pilha" style="gap:60px;padding-top:30px">${base}${base}</div>${rodape(nome + ' · base', '📌 Plastifique e cole velcro nas casas pontilhadas.')}`);
      } else {
        folha('Base para montar a sequência (grande)', `<div class="base-tit" style="position:absolute;top:${M}px;left:0;right:0;font-size:30px">${txt('Primeiro… depois… no fim!', cfg)}</div><div class="grade" style="top:${M + 56}px;grid-template-columns:repeat(2,352px);grid-auto-rows:465px;column-gap:30px;row-gap:24px">${R.map((r, i) => `<div class="casa-b g"><div class="casa-r" style="background:${CORES[i]}">${i + 1}. ${txt(r, cfg)}</div><div class="casa-v"></div></div>`).join('')}</div>${rodape(nome + ' · base', '📌 Plastifique e cole velcro nas casas pontilhadas.')}`);
      }
    }
  }

  function kitVocabulario() {
    const cats = cfg.cats.filter(c => CAT[c]);
    const nome = 'Vocabulário';
    if (cfg.partes.includes('cartoes')) {
      const T = { grande: [2, 3, 352, 330, 30, 22, 190, 30], medio: [3, 4, 230, 245, 22, 18, 128, 22], pequeno: [4, 5, 170, 196, 18, 14, 96, 17] }[cfg.tam];
      cats.forEach((k, ci) => {
        const [tit, itens] = CAT[k], cor = CORES[ci % CORES.length], bd = BORDAS[ci % BORDAS.length];
        const pgs = grade(itens, T[0], T[1], T[2], T[3], T[4], T[5], it => cartao(`${emo(it[0], T[6])}${cfg.nome ? `<span class="leg" style="font-size:${T[7]}px">${txt(it[1], cfg)}</span>` : ''}`, cor, bd));
        pgs.forEach((p, i) => folha(`${tit}${pgs.length > 1 ? ` (${i + 1})` : ''}`, p + rodape(`${nome} · ${tit.replace(/^\S+\s/, '')}`)));
      });
    }
    if (cfg.partes.includes('classificar')) {
      let sel = cats.slice(0, 3);
      if (sel.length < 2) sel = ['animais', 'frutas', 'transportes'].filter(c => !sel.includes(c)).slice(0, 3 - sel.length).concat(sel);
      const n = sel.length, colW = n === 2 ? 352 : 230;
      const cols = sel.map((k, i) => `<div class="col-cls" style="width:${colW}px;border-color:${BORDAS[i]}"><div class="col-cab" style="background:${CORES[i]}">${emo(CAT[k][0].split(' ')[0], 64)}<span>${txt(CAT[k][0].replace(/^\S+\s/, ''), cfg)}</span></div><div class="slots" style="grid-template-columns:repeat(2,100px)">${'<div class="slot"></div>'.repeat(8)}</div></div>`).join('');
      folha('Prancha de classificar', `<div class="cls-tit">${txt('Onde fica cada figura?', cfg)}</div><div class="cls-linha">${cols}</div>${rodape(nome + ' · classificar', '📌 Plastifique e cole velcro nos quadrados pontilhados.')}`);
      const cartas = embaralhar(sel.flatMap((k, i) => embaralhar(CAT[k][1]).slice(0, 8).map(it => [it, i])));
      const pgs = grade(cartas, 6, 6, 100, 120, 26, 18, ([it]) => cartao(`${emo(it[0], 58)}${cfg.nome ? `<span class="leg" style="font-size:12.5px">${txt(it[1], cfg)}</span>` : ''}`, '#FFFFFF', '#B9AECB'));
      pgs.forEach(p => folha('Figuras para classificar', p + rodape(nome + ' · figuras para classificar')));
    }
    if (cfg.partes.includes('intruso')) {
      const pool = cats.length >= 2 ? cats : Object.keys(CAT);
      const linhas = []; let usados = new Set();
      const tira = (k, n) => { const l = embaralhar(CAT[k][1].filter(x => !usados.has(x[1]))).slice(0, n); l.forEach(x => usados.add(x[1])); return l; };
      for (let i = 0; i < 12; i++) {
        if (i === 6) usados = new Set();
        const [a, b] = embaralhar(pool.length >= 2 ? pool : Object.keys(CAT)).slice(0, 2);
        let tres = tira(a, 3), um = tira(b, 1)[0];
        if (tres.length < 3 || !um) { usados = new Set(); tres = tira(a, 3); um = tira(b, 1)[0]; }
        linhas.push({ itens: embaralhar(tres.map(x => [x, 0]).concat([[um, 1]])), cat: CAT[a][0].replace(/^\S+\s/, ''), fora: um[1] });
      }
      for (let p = 0; p < 12; p += 6) {
        const bloco = linhas.slice(p, p + 6).map((l, k) => `<div class="intr"><span class="intr-n">${p + k + 1}</span>${l.itens.map(([it]) => `<div class="intr-c">${emo(it[0], 78)}${cfg.nome ? `<span class="leg" style="font-size:14px">${txt(it[1], cfg)}</span>` : ''}</div>`).join('')}</div>`).join('');
        folha(`Qual não combina? (${p / 6 + 1})`, `<div class="cls-tit" style="top:${M - 6}px">${txt('Qual não combina? Circule e diga por quê.', cfg)}</div><div class="pilha" style="top:${M + 44}px;gap:14px">${bloco}</div>${rodape(nome + ' · qual não combina', '✏️ Plastifique e use com caneta de quadro branco.')}`);
        const gab = linhas.slice(p, p + 6).map((l, k) => `${p + k + 1}. ${esc(l.fora)} (os outros são ${esc(l.cat.toLowerCase())})`).join(' · ');
        folhas[folhas.length - 1].html += `<div class="gabarito">Gabarito: ${gab}</div>`;
      }
    }
  }

  function kitPragmatica() {
    const nome = 'Pragmática';
    if (cfg.partes.includes('situacoes')) {
      const pgs = grade(SITUACOES, 2, 2, 352, 505, 30, 22, (s, i) => cartao(`<span class="tag-p">${txt(s[3], cfg)}</span>${emo(s[0], 150)}<span class="sit">${txt(s[1], cfg)}</span><span class="perg">💬 ${txt(s[2], cfg)}</span>`, CORES[SITUACOES.indexOf(s) % CORES.length], BORDAS[SITUACOES.indexOf(s) % BORDAS.length], 'justify-content:space-between;padding:22px 20px'));
      pgs.forEach((p, i) => folha(`O que você diria? (${i + 1})`, p + rodape(nome + ' · situações')));
    }
    if (cfg.partes.includes('emocoes')) {
      const pgs = grade(EMOCOES, 3, 3, 230, 330, 22, 22, (e, i) => cartao(`${emo(e[0], 130)}<span class="leg" style="font-size:25px">${txt(e[1], cfg)}</span><span class="dica-e">${txt(`Quando eu fico ${e[1]}, eu…`, cfg)}</span>`, CORES[EMOCOES.indexOf(e) % CORES.length], BORDAS[EMOCOES.indexOf(e) % BORDAS.length]));
      pgs.forEach((p, i) => folha(`Emoções (${i + 1})`, p + rodape(nome + ' · emoções')));
    }
    if (cfg.partes.includes('conversa')) {
      const pgs = grade(CONVERSA, 2, 4, 352, 236, 30, 20, (c, i) => cartao(`${emo(c[0], 64)}<span class="sit" style="font-size:22px">${txt(c[1], cfg)}</span><span class="dica-e">${txt('Depois de ouvir a resposta, pergunte mais uma coisa sobre ela!', cfg)}</span>`, CORES[CONVERSA.indexOf(c) % CORES.length], BORDAS[CONVERSA.indexOf(c) % BORDAS.length], 'padding:14px 18px'));
      pgs.forEach((p, i) => folha(`Cartões de conversa (${i + 1})`, p + rodape(nome + ' · conversa')));
      const fichas = [['🗣️', 'MINHA VEZ', '#CFE0F7', '#8FB2E3'], ['👂', 'SUA VEZ', '#F8D7E3', '#E59BB8'], ['🗣️', 'MINHA VEZ', '#CFE0F7', '#8FB2E3'], ['👂', 'SUA VEZ', '#F8D7E3', '#E59BB8']];
      folha('Fichas "minha vez / sua vez"', `<div class="grade" style="top:${M + 20}px;grid-template-columns:repeat(2,340px);grid-auto-rows:340px;column-gap:40px;row-gap:60px">${fichas.map(f => `<div class="corte redondo"><div class="cartao redondo" style="background:${f[2]};border-color:${f[3]}">${emo(f[0], 130)}<span class="leg" style="font-size:38px">${f[1]}</span></div></div>`).join('')}</div>${rodape(nome + ' · troca de turno')}`);
    }
  }

  // ---------------- versão econômica (1 a 2 folhas) ----------------
  function ecoSequencia() {
    const nome = 'Sequência lógica';
    const niv = cfg.niveis.length ? cfg.niveis : ['f', 'a', 'b'];
    const qtd = cfg.ecoBase ? 4 : 5;
    // um pouco de cada nível, alternando
    const filas = niv.map(n => embaralhar(SEQ.filter(s => s.n === n)));
    const lista = []; let k = 0;
    while (lista.length < qtd && filas.some(f => f.length)) { const f = filas[k++ % filas.length]; if (f.length) lista.push(f.shift()); }
    const numero = i => cfg.numero ? `<span class="num">${i + 1}</span>` : '';
    const cw = 158, chh = cfg.legenda ? 172 : 150;
    const blocos = lista.map((s, k) => {
      const cards = s.c.map((c, j) => cartao(`${numero(j)}${emo(c[0], 80)}${cfg.legenda ? `<span class="leg" style="font-size:14px">${txt(c[1], cfg)}</span>` : ''}`, CORES[k % CORES.length], BORDAS[k % BORDAS.length])).join('');
      return `<div class="seq-bloco" style="gap:2px">${cfg.titulo ? `<div class="seq-tit" style="font-size:15px">${txt(s.t, cfg)}</div>` : ''}<div class="seq-linha" style="grid-template-columns:repeat(4,${cw}px);grid-auto-rows:${chh}px;column-gap:16px">${cards}</div></div>`;
    }).join('');
    const R = ['Primeiro', 'Depois', 'Depois', 'No fim'];
    const base = cfg.ecoBase ? `<div class="base" style="margin-top:4px;gap:4px"><div class="base-tit" style="font-size:18px">✂ - - - - - ${txt('Base: primeiro… depois… no fim!', cfg)} - - - - - ✂</div><div class="base-linha" style="grid-template-columns:repeat(4,${cw + 6}px)">${R.map((r, i) => `<div class="casa-b" style="gap:4px"><div class="casa-r" style="background:${CORES[i]};padding:5px 4px;font-size:15px">${i + 1}. ${txt(r, cfg)}</div><div class="casa-v" style="height:${chh - 6}px"></div></div>`).join('')}</div></div>` : '';
    folha(`Sequência lógica: ${lista.length} histórias${cfg.ecoBase ? ' + base' : ''} (1 folha)`, `<div class="pilha" style="top:20px;gap:10px">${blocos}${base}</div>${rodape(nome + ' · econômica')}`);
  }
  function ecoVocabulario() {
    const nome = 'Vocabulário';
    let sel = cfg.cats.filter(c => CAT[c]).slice(0, 3);
    ['animais', 'frutas', 'transportes', 'roupas'].forEach(c => { if (sel.length < 3 && !sel.includes(c)) sel.push(c); });
    const cartas = sel.flatMap((k, i) => embaralhar(CAT[k][1]).slice(0, 6).map(it => [it, i]));
    const ordem = embaralhar(cartas);
    const g = grade(ordem, 4, 5, 170, 196, 18, 14, ([it, i]) => cartao(`${emo(it[0], 96)}${cfg.nome ? `<span class="leg" style="font-size:17px">${txt(it[1], cfg)}</span>` : ''}`, CORES[i], BORDAS[i]))[0];
    folha('Vocabulário: 18 cartões de 3 categorias', g + rodape(nome + ' · cartões'));
    // folha 2: classificar + qual não combina
    const cols = sel.map((k, i) => `<div class="col-cls" style="width:230px;height:470px;border-color:${BORDAS[i]}"><div class="col-cab" style="background:${CORES[i]};padding:6px 4px">${emo(CAT[k][0].split(' ')[0], 46)}<span>${txt(CAT[k][0].replace(/^\S+\s/, ''), cfg)}</span></div><div class="slots" style="grid-template-columns:repeat(2,96px);grid-auto-rows:112px;gap:12px 14px;padding:12px 0">${'<div class="slot"></div>'.repeat(6)}</div></div>`).join('');
    const usados = new Set(cartas.map(c => c[0][1])), linhas = [];
    for (let r = 0; r < 3; r++) {
      const a = sel[r % sel.length], b = sel[(r + 1) % sel.length];
      const livresA = embaralhar(CAT[a][1].filter(x => !usados.has(x[1]))), livresB = embaralhar(CAT[b][1].filter(x => !usados.has(x[1])));
      const tres = (livresA.length >= 3 ? livresA : embaralhar(CAT[a][1])).slice(0, 3), um = (livresB[0] || embaralhar(CAT[b][1])[0]);
      tres.concat([um]).forEach(x => usados.add(x[1]));
      linhas.push({ itens: embaralhar(tres.map(x => [x]).concat([[um]])), cat: CAT[a][0].replace(/^\S+\s/, ''), fora: um[1] });
    }
    const intr = linhas.map((l, k) => `<div class="intr" style="padding:6px 14px"><span class="intr-n">${k + 1}</span>${l.itens.map(([it]) => `<div class="intr-c" style="height:118px">${emo(it[0], 74)}${cfg.nome ? `<span class="leg" style="font-size:14px">${txt(it[1], cfg)}</span>` : ''}</div>`).join('')}</div>`).join('');
    const gab = linhas.map((l, k) => `${k + 1}. ${esc(l.fora)} (os outros são ${esc(l.cat.toLowerCase())})`).join(' · ');
    folha('Classificar + Qual não combina? (1 folha)', `<div class="cls-tit" style="top:18px;font-size:22px">${txt('Onde fica cada figura? (use os cartões da outra folha)', cfg)}</div>
      <div class="cls-linha" style="top:58px;gap:16px">${cols}</div>
      <div class="cls-tit" style="top:546px;font-size:22px">${txt('Qual não combina? Circule e diga por quê.', cfg)}</div>
      <div class="pilha" style="top:586px;gap:10px">${intr}</div>
      <div class="gabarito" style="bottom:28px">Gabarito: ${gab}</div>${rodape(nome + ' · classificar e qual não combina', '📌 Velcro nos quadrados · ✏️ caneta de quadro branco no “qual não combina”.')}`);
  }
  function ecoPragmatica() {
    const nome = 'Pragmática';
    const sits = embaralhar(SITUACOES).slice(0, 8);
    const g1 = grade(sits, 2, 4, 352, 243, 30, 14, (s, i) => cartao(`<span class="tag-p" style="font-size:11px;padding:3px 10px">${txt(s[3], cfg)}</span>${emo(s[0], 74)}<span class="sit" style="font-size:18.5px">${txt(s[1], cfg)}</span><span class="perg" style="font-size:17px;padding:5px 14px">💬 ${txt(s[2], cfg)}</span>`, CORES[i % CORES.length], BORDAS[i % BORDAS.length], 'justify-content:space-between;padding:10px 14px'), 26)[0];
    folha('O que você diria? (8 situações)', g1 + rodape(nome + ' · situações'));
    const emos = embaralhar(EMOCOES).slice(0, 6), convs = embaralhar(CONVERSA).slice(0, 4);
    const itens = emos.map(e => ['e', e]).concat(convs.map(c => ['c', c]), [['v', ['🗣️', 'MINHA VEZ', '#CFE0F7', '#8FB2E3']], ['v', ['👂', 'SUA VEZ', '#F8D7E3', '#E59BB8']]]);
    let k = 0;
    const g2 = grade(itens, 3, 4, 230, 240, 22, 16, ([t, d]) => {
      k++;
      if (t === 'e') return cartao(`${emo(d[0], 100)}<span class="leg" style="font-size:22px">${txt(d[1], cfg)}</span><span class="dica-e">${txt(`Quando eu fico ${d[1]}, eu…`, cfg)}</span>`, CORES[k % CORES.length], BORDAS[k % BORDAS.length]);
      if (t === 'c') return cartao(`${emo(d[0], 54)}<span class="sit" style="font-size:18px">${txt(d[1], cfg)}</span><span class="dica-e" style="font-size:12.5px">${txt('Depois, pergunte mais uma coisa!', cfg)}</span>`, '#FFFFFF', '#B9AECB', 'padding:10px');
      return `<div class="corte redondo" style="width:230px;height:230px"><div class="cartao redondo" style="background:${d[2]};border-color:${d[3]}">${emo(d[0], 86)}<span class="leg" style="font-size:24px">${d[1]}</span></div></div>`;
    }, 28)[0];
    folha('Emoções + conversa + minha vez/sua vez (1 folha)', g2 + rodape(nome + ' · emoções e conversa'));
  }

  // ---------------- montagem e impressão ----------------
  function montar() {
    folhas = [];
    if (cfg.eco) { if (window.KIT === 'sequencia') ecoSequencia(); else if (window.KIT === 'vocabulario') ecoVocabulario(); else ecoPragmatica(); }
    else if (window.KIT === 'sequencia') kitSequencia(); else if (window.KIT === 'vocabulario') kitVocabulario(); else kitPragmatica();
    $('btnTudo').textContent = `🖨️ Imprimir tudo (${folhas.length} folha${folhas.length === 1 ? '' : 's'})`;
    $('paginas').innerHTML = folhas.length ? folhas.map((f, i) => `<div class="bloco"><div class="rotulo"><span>${i + 1}. ${esc(f.titulo)}</span><button type="button" data-i="${i}">🖨️ Imprimir só esta</button></div><div class="folha" style="width:${W}px;height:${H}px"><div class="conteudo">${f.html}</div></div></div>`).join('')
      : '<p style="font:600 16px system-ui;color:#581C23">Escolha pelo menos uma opção acima.</p>';
    $('paginas').querySelectorAll('.rotulo button').forEach(b => b.onclick = () => imprimirUma(+b.dataset.i));
    ajustar();
  }
  function ajustar() { document.querySelectorAll('.folha').forEach(f => { f.style.zoom = Math.min(1, Math.min(window.innerWidth - 24, 900) / W); }); }
  function imprimir() { document.querySelectorAll('.folha').forEach(f => f.style.zoom = ''); window.print(); setTimeout(ajustar, 300); }
  function imprimirTudo() { document.body.classList.remove('so-uma'); document.querySelectorAll('.bloco').forEach(b => b.classList.remove('imprimir')); imprimir(); }
  function imprimirUma(i) { document.body.classList.add('so-uma'); document.querySelectorAll('.bloco').forEach((b, k) => b.classList.toggle('imprimir', k === i)); imprimir(); setTimeout(() => document.body.classList.remove('so-uma'), 800); }
  addEventListener('resize', ajustar);
  addEventListener('beforeprint', () => document.querySelectorAll('.folha').forEach(f => f.style.zoom = ''));
  addEventListener('afterprint', ajustar);
  window.FonoKit = { montar, folhas: () => folhas };
  document.addEventListener('DOMContentLoaded', () => { $('btnTudo').onclick = imprimirTudo; painel(); montar(); });
})();
