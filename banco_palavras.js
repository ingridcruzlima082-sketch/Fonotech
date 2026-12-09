// FonoTech: banco de palavras por alvo fonológico (figura + palavra).
// Usado pelo Jogo da Memória dos Fonemas e pelo Lince da Nomeação.
// Para incluir palavras, basta acrescentar [palavra, figura] na lista do alvo.
// Cada alvo: nome, grupo, marcação do som-alvo na palavra e as palavras [palavra, figura].
// A cada rodada o jogo sorteia as palavras, então as cartas mudam de uma partida para outra.
(function () {
var V = 'aeiouáéíóúâêôãõ';
var marca = re => w => w.replace(re, '<b>$&</b>');
var ALVOS = [
  // Encontros consonantais e dígrafo
  { id: 'pl', grupo: 'Encontros consonantais e dígrafo', nome: 'PL', novo: true, m: marca(/pl/gi), p: [['Planta', '🪴'], ['Placa', '🪧'], ['Planeta', '🪐'], ['Pluma', '🪶'], ['Aplauso', '👏'], ['Diploma', '📜'], ['Templo', '🛕'], ['Plateia', '🎭'], ['Explosão', '💥'], ['Plantação', '🌾'], ['Planilha', '📊'], ['Placar', '🏆']] },
  { id: 'fl', grupo: 'Encontros consonantais e dígrafo', nome: 'FL', novo: true, m: marca(/fl/gi), p: [['Flor', '🌸'], ['Flecha', '🏹'], ['Floresta', '🌳'], ['Flamingo', '🦩'], ['Floco de neve', '❄️'], ['Flauta', '🎶'], ['Inflável', '🎈'], ['Floricultura', '💐'], ['Reflexo', '🪞'], ['Flanela', '🧽'], ['Flash', '📸'], ['Flutuar', '🛟']] },
  { id: 'pr', grupo: 'Encontros consonantais e dígrafo', nome: 'PR', novo: true, m: marca(/pr/gi), p: [['Prato', '🍽️'], ['Presente', '🎁'], ['Prédio', '🏢'], ['Praia', '🏖️'], ['Princesa', '👸'], ['Prancha', '🏄'], ['Prova', '📝'], ['Pregador', '🧷'], ['Professora', '👩‍🏫'], ['Preto', '⚫'], ['Primavera', '🌷'], ['Prêmio', '🥇']] },
  { id: 'dr', grupo: 'Encontros consonantais e dígrafo', nome: 'DR', novo: true, m: marca(/dr/gi), p: [['Dragão', '🐉'], ['Quadro', '🖼️'], ['Pedra', '🪨'], ['Ladrão', '🦹'], ['Vidro', '🪟'], ['Dromedário', '🐪'], ['Madrugada', '🌙'], ['Padrinho', '🤵'], ['Quadrado', '🟪'], ['Pedreiro', '👷'], ['Esquadro', '📐'], ['Quadrinhos', '📚']] },
  { id: 'lh', grupo: 'Encontros consonantais e dígrafo', nome: 'LH (dígrafo)', novo: true, m: marca(/lh/gi), p: [['Abelha', '🐝'], ['Folha', '🍃'], ['Coelho', '🐰'], ['Olho', '👁️'], ['Palhaço', '🤡'], ['Ovelha', '🐑'], ['Agulha', '🪡'], ['Milho', '🌽'], ['Orelha', '👂'], ['Joelho', '🦵'], ['Baralho', '🃏'], ['Palha', '🌾'], ['Ilha', '🏝️'], ['Bilhete', '🎫']] },
  // R vibrante
  { id: 'r_fraco', grupo: 'R vibrante', nome: 'R fraco (vibrante simples)', novo: true, m: w => w.replace(new RegExp(`([${V}])(r)(?=[${V}])`, 'gi'), '$1<b>$2</b>'), p: [['Arara', '🦜'], ['Barata', '🪳'], ['Coroa', '👑'], ['Pirulito', '🍭'], ['Girafa', '🦒'], ['Cenoura', '🥕'], ['Pera', '🍐'], ['Tesoura', '✂️'], ['Muro', '🧱'], ['Cereja', '🍒'], ['Careca', '👨‍🦲'], ['Farol', '🚨'], ['Pirata', '🏴‍☠️'], ['Coruja', '🦉']] },
  { id: 'r_forte', grupo: 'R vibrante', nome: 'R forte (vibrante múltipla)', novo: true, m: w => w.replace(/^r|rr/gi, '<b>$&</b>'), p: [['Rato', '🐭'], ['Rosa', '🌹'], ['Relógio', '⌚'], ['Rei', '🤴'], ['Roda', '🛞'], ['Rádio', '📻'], ['Raposa', '🦊'], ['Carro', '🚗'], ['Cachorro', '🐕'], ['Terra', '🌍'], ['Garrafa', '🍾'], ['Gorro', '🧢'], ['Rio', '🏞️'], ['Rua', '🛣️'], ['Burro', '🫏']] },
  { id: 'r_par', grupo: 'R vibrante', nome: 'R fraco × R forte (pares mínimos)', novo: true, m: w => w.replace(/rr/gi, '<b>$&</b>').replace(new RegExp(`([${V}])(r)(?=[${V}])`, 'gi'), '$1<b>$2</b>'), p: [['Caro', '💰'], ['Carro', '🚗'], ['Muro', '🧱'], ['Murro', '👊'], ['Coro', '🎤'], ['Corro', '🏃'], ['Era', '⏳'], ['Erra', '❌']] },
  // Fonemas isolados
  { id: 'som_p', grupo: 'Fonemas', nome: '/p/', m: marca(/p/gi), p: [['Pato', '🦆'], ['Pipa', '🪁'], ['Pia', '🚰'], ['Pera', '🍐'], ['Perna', '🦵'], ['Pote', '🏺'], ['Pé', '🦶'], ['Pipoca', '🍿'], ['Peixe', '🐟'], ['Panela', '🍳'], ['Pão', '🍞'], ['Porco', '🐷']] },
  { id: 'som_b', grupo: 'Fonemas', nome: '/b/', m: marca(/b/gi), p: [['Bola', '⚽'], ['Bala', '🍬'], ['Bebê', '👶'], ['Bota', '👢'], ['Banana', '🍌'], ['Baú', '📦'], ['Boné', '🧢'], ['Bolo', '🎂'], ['Balão', '🎈'], ['Barco', '⛵'], ['Bicicleta', '🚲'], ['Borboleta', '🦋']] },
  { id: 'som_t', grupo: 'Fonemas', nome: '/t/', m: marca(/t/gi), p: [['Tatu', '🦔'], ['Teia', '🕸️'], ['Tomate', '🍅'], ['Tapete', '🧶'], ['Telefone', '☎️'], ['Tambor', '🥁'], ['Tigre', '🐯'], ['Tesoura', '✂️'], ['Tartaruga', '🐢'], ['Tênis', '👟'], ['Torta', '🥧'], ['Tomada', '🔌']] },
  { id: 'som_d', grupo: 'Fonemas', nome: '/d/', m: marca(/d/gi), p: [['Dado', '🎲'], ['Dedo', '☝️'], ['Dente', '🦷'], ['Doce', '🧁'], ['Dinossauro', '🦕'], ['Dinheiro', '💵'], ['Dia', '☀️'], ['Diamante', '💎'], ['Pudim', '🍮'], ['Medalha', '🏅'], ['Cadeira', '🪑'], ['Moeda', '🪙']] },
  { id: 'som_k', grupo: 'Fonemas', nome: '/k/', m: marca(/c(?=[aou])|qu/gi), p: [['Cama', '🛏️'], ['Copo', '🥛'], ['Casa', '🏠'], ['Coco', '🥥'], ['Cavalo', '🐴'], ['Caneca', '☕'], ['Queijo', '🧀'], ['Cobra', '🐍'], ['Coruja', '🦉'], ['Camelo', '🐫'], ['Cachorro', '🐕'], ['Coelho', '🐰']] },
  { id: 'som_g', grupo: 'Fonemas', nome: '/g/', m: marca(/g(?=[aou])|gu(?=[ei])/gi), p: [['Gato', '🐱'], ['Galo', '🐓'], ['Gota', '💧'], ['Goiaba', '🍐'], ['Gorila', '🦍'], ['Garfo', '🍴'], ['Foguete', '🚀'], ['Guarda-chuva', '☂️'], ['Formiga', '🐜'], ['Gaveta', '🗄️'], ['Fogo', '🔥'], ['Gorro', '🧢']] },
  { id: 'som_f', grupo: 'Fonemas', nome: '/f/', m: marca(/f/gi), p: [['Faca', '🔪'], ['Foca', '🦭'], ['Fogo', '🔥'], ['Fada', '🧚'], ['Folha', '🍃'], ['Fita', '🎀'], ['Fogão', '🍳'], ['Café', '☕'], ['Sofá', '🛋️'], ['Farol', '🚨'], ['Fumaça', '💨'], ['Garfo', '🍴']] },
  { id: 'som_v', grupo: 'Fonemas', nome: '/v/', m: marca(/v/gi), p: [['Vaca', '🐮'], ['Vela', '🕯️'], ['Uva', '🍇'], ['Vaso', '🏺'], ['Violão', '🎸'], ['Vulcão', '🌋'], ['Ovo', '🥚'], ['Luva', '🧤'], ['Chave', '🔑'], ['Vassoura', '🧹'], ['Avião', '✈️'], ['Vestido', '👗']] },
  { id: 'som_s', grupo: 'Fonemas', nome: '/s/', m: marca(/^s|ss|ç|c(?=[ei])/gi), p: [['Sapo', '🐸'], ['Sol', '☀️'], ['Sopa', '🍲'], ['Sofá', '🛋️'], ['Sino', '🔔'], ['Saia', '👗'], ['Pássaro', '🐦'], ['Palhaço', '🤡'], ['Cebola', '🧅'], ['Saco', '🛍️'], ['Sorvete', '🍦'], ['Selo', '✉️']] },
  { id: 'som_z', grupo: 'Fonemas', nome: '/z/', m: marca(/z/gi), p: [['Zebra', '🦓'], ['Zero', '0️⃣'], ['Zíper', '🤐'], ['Azul', '🔵'], ['Casa', '🏠'], ['Mesa', '🪑'], ['Rosa', '🌹'], ['Buzina', '📯'], ['Camisa', '👕'], ['Azeitona', '🫒'], ['Vaso', '🏺'], ['Blusa', '👚']] },
  { id: 'som_ch', grupo: 'Fonemas', nome: '/ʃ/ (x, ch)', m: marca(/ch|x/gi), p: [['Chave', '🔑'], ['Chuva', '🌧️'], ['Chapéu', '🎩'], ['Xícara', '☕'], ['Peixe', '🐟'], ['Bicho', '🐛'], ['Chocolate', '🍫'], ['Bruxa', '🧙‍♀️'], ['Mochila', '🎒'], ['Chinelo', '🩴'], ['Lixo', '🗑️'], ['Cachorro', '🐕']] },
  { id: 'som_j', grupo: 'Fonemas', nome: '/ʒ/ (j, g)', m: marca(/j|g(?=[ei])/gi), p: [['Jacaré', '🐊'], ['Janela', '🪟'], ['Joaninha', '🐞'], ['Girafa', '🦒'], ['Gelo', '🧊'], ['Queijo', '🧀'], ['Beijo', '💋'], ['Laranja', '🍊'], ['Tigela', '🥣'], ['Jipe', '🚙'], ['Jornal', '📰'], ['Gelatina', '🍮']] },
  // Pares mínimos
  { id: 'p_b', grupo: 'Pares mínimos', nome: '/p/ × /b/', m: marca(/^[pb]/gi), p: [['Pato', '🦆'], ['Bato', '🥊'], ['Pia', '🚰'], ['Bia', '👧'], ['Pote', '🏺'], ['Bote', '🛶'], ['Pala', '🧢'], ['Bala', '🍬'], ['Pico', '🏔️'], ['Bico', '🐤']] },
  { id: 't_d', grupo: 'Pares mínimos', nome: '/t/ × /d/', m: marca(/^[td]/gi), p: [['Tia', '👩'], ['Dia', '☀️'], ['Toca', '🕳️'], ['Doca', '⚓'], ['Tom', '🎵'], ['Dom', '🎁'], ['Tente', '⛺'], ['Dente', '🦷']] },
  { id: 'f_v', grupo: 'Pares mínimos', nome: '/f/ × /v/', m: marca(/^[fv]/gi), p: [['Faca', '🔪'], ['Vaca', '🐮'], ['Fila', '🧍'], ['Vila', '🏘️'], ['Foto', '📷'], ['Voto', '🗳️'], ['Fino', '📏'], ['Vinho', '🍷']] },
  { id: 's_z', grupo: 'Pares mínimos', nome: '/s/ × /z/', m: marca(/ç|s/gi), p: [['Caça', '🏹'], ['Casa', '🏠'], ['Doce', '🧁'], ['Doze', '🔢'], ['Roça', '🌽'], ['Rosa', '🌹'], ['Assa', '🔥'], ['Asa', '🪽']] },
  { id: 'k_g', grupo: 'Pares mínimos', nome: '/k/ × /g/', m: marca(/^[cg]/gi), p: [['Cato', '🌵'], ['Gato', '🐱'], ['Cola', '🧴'], ['Gola', '👔'], ['Calo', '🦶'], ['Galo', '🐓'], ['Cama', '🛏️'], ['Gama', '🦌']] }
];
// /z/ também é o s entre vogais (casa, mesa)
(() => { const z = ALVOS.find(a => a.id === 'som_z'); z.m = w => w.replace(/z/gi, '<b>$&</b>').replace(new RegExp(`([${V}])(s)(?=[${V}])`, 'gi'), '$1<b>$2</b>'); })();

window.FonoPalavras = { ALVOS, V, marca };
})();
