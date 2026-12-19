// FonoTech: lista única dos jogos, organizada por categoria.
// Usada pela Central de Jogos (jogos.html) e pela página inicial (index.html).
// Para incluir um jogo novo, basta acrescentar uma linha na categoria certa.
window.FonoJogos = (function () {
  const CATEGORIAS = [
    { id: 'iniciativa', nome: '🙋 Intenção e iniciativa (3+ anos)', desc: 'A brincadeira para e espera a criança comunicar: pedir, mostrar, comentar e escolher', jogos: [
      ['mais.html', '🫧', 'Mais! (Pedir para continuar)'],
      ['cade_achou.html', '🙈', 'Cadê? Achou! (Mostrar e comentar)'],
      ['que_engracado.html', '🤪', 'Que Engraçado! (Comentar e protestar)'],
      ['escolhe_comigo.html', '👉', 'Escolhe Comigo (Escolher e pedir)'],
      ['me_da.html', '🤲', 'Me Dá! (Me dá, eu quero, sim, não, ajuda)']
    ]},
    { id: 'proc', nome: '🧩 Habilidades do PROC', desc: 'Comunicação, compreensão, imitação, organização e faz de conta', jogos: [
      ['eu_quero.html', '🙋', 'Eu Quero! (Intenção e funções comunicativas)'],
      ['siga_comando.html', '👂', 'Siga o Comando (Compreensão de ordens)'],
      ['imita_comigo.html', '🪞', 'Imita Comigo (Imitação gestual e sonora)'],
      ['faz_de_conta.html', '🧸', 'Faz de Conta (Simbolismo)'],
      ['arruma_agrupa.html', '🧺', 'Arruma e Agrupa (Organização)'],
      ['narrativa.html', '📖', 'Conte a História (Narrativa)']
    ]},
    { id: 'oral', nome: '🗣️ Linguagem oral', desc: 'Vocabulário, compreensão, expressão, narrativa e pragmática', jogos: [
      ['pragmatica.html', '💬', 'O que você diria? (Pragmática)'],
      ['cenas_dialogo.html', '🏪', 'Cenas do Dia a Dia (Diálogos em contexto)'],
      ['lince.html', '👁️', 'Lince da Nomeação (fonemas)'],
      ['associacao_visual.html', '🧩', 'Associação e Categorização Visual'],
      ['frase_correta.html', '✔️', 'Qual a Frase Correta?'],
      ['construtor_frases.html', '📈', 'Construtor de Frases Longas'],
      ['fabrica_historias.html', '📚', 'Fábrica de Histórias'],
      ['emoji_tradutor.html', '😀', 'Emoji Tradutor (Expressão Oral)'],
      ['rotina_diaria.html', '🗓️', 'Quadro de Rotina Diária'],
      ['conversa_real.html', '🧠', 'Conversa Real (Pragmática)'],
      ['rede_social_fake.html', '📱', 'Rede Social Fake (Ironia e Duplo Sentido)']
    ]},
    { id: 'prosodia', nome: '🎵 Prosódia (fala menos robotizada)', desc: 'Fala ligada, entonação, ritmo e acento', jogos: [
      ['trem_palavras.html', '🚂', 'Trem das Palavras (Fala ligada)'],
      ['teatro_voz.html', '🎭', 'Teatro da Voz (Prosódia e pragmática, 7+)']
    ]},
    { id: 'fala', nome: '👄 Fala e articulação', desc: 'Produção dos sons, encontros consonantais e fonologia', jogos: [
      ['missao_plutao.html', '🚀', 'Missão Plutão (Encontros PL e FL)'],
      ['escalada_do_r.html', '⛰️', 'Escalada do R (Fonema /r/)'],
      ['balao_estourado.html', '🎈', 'Balão Estourado (Sons e Categorias)'],
      ['caca_fonemas.html', '🔍', 'Caça aos Fonemas'],
      ['jogo_memoria.html', '🃏', 'Jogo da Memória dos Fonemas'],
      ['espelho_magico.html', '🪞', 'Espelho Mágico (Articulação)']
    ]},
    { id: 'consciencia', nome: '🔤 Consciência fonológica', desc: 'Rimas, sílabas, sons iniciais', jogos: [
      ['consciencia.html', '🧩', 'Consciência Fonológica'],
      ['fabrica_palavras.html', '🏗️', 'Fábrica de Palavras (Sílabas)']
    ]},
    { id: 'escrita', nome: '✍️ Linguagem escrita', desc: 'Leitura, escrita e ortografia', jogos: [
      ['decodificacao.html', '📖', 'Decodificação de Leitura'],
      ['formando_frases.html', '✍', 'Formando Frases'],
      ['jogo_escrita.html', '✏️', 'Complete a Palavra'],
      ['jogo_forca.html', '🎯', 'Jogo da Forca Clínico'],
      ['detetive_ortografico.html', '🕵️', 'Detetive Ortográfico'],
      ['correcao_frases.html', '📝', 'Correção e Ordem de Frases']
    ]},
    { id: 'mo', nome: '💪 Motricidade orofacial', desc: 'Tônus, mobilidade e praxias orofaciais', jogos: [
      ['ginastica_orofacial.html', '💪', 'Ginástica Orofacial'],
      ['maratona_bochecha.html', '🎈', 'Maratona da Bochecha (Tonicidade)']
    ]},
    { id: 'voz', nome: '🎤 Voz (adultos)', desc: 'Qualidade vocal, intensidade, início da voz e coordenação com a respiração, com retorno visual pelo microfone', jogos: [
      ['voz_leve.html', '🍃', 'Voz Leve (Relaxamento e fala suave)'],
      ['voz_clara.html', '💡', 'Voz Clara (Soprosidade)'],
      ['voz_lisa.html', '〰️', 'Voz Lisa (Rugosidade e estabilidade)'],
      ['inicio_suave.html', '🌸', 'Início Suave (Fala suave)'],
      ['volume_medida.html', '🔉', 'Volume na Medida (Falar mais baixo)'],
      ['folego_fala.html', '🫁', 'Fôlego e Fala (Coordenação pneumofonoarticulatória)']
    ]},
    { id: 'fluencia', nome: '🌊 Fluência', desc: 'Ritmo, velocidade, prolongamento e DDK', jogos: [
      ['fluencia.html', '🧠', 'Treino de Fluência e DDK'],
      ['semaforo_fala.html', '🚦', 'Semáforo da Fala (Ritmo e Fluência)']
    ]},
    { id: 'audicao', nome: '👂 Audição e percepção auditiva', desc: 'Discriminação auditiva, compreensão auditiva e leitura orofacial', jogos: [
      ['eco_ou_nao.html', '👂', 'Eco ou Não? (Pares Mínimos)'],
      ['radio_misteriosa.html', '📻', 'Rádio Misteriosa (Compreensão Auditiva)'],
      ['leitura_orofacial.html', '👀', 'Treino de Leitura Orofacial']
    ]},
    { id: 'raciocinio', nome: '🧮 Raciocínio e sequência', desc: 'Sequência lógica, padrões e organização', jogos: [
      ['jogo_sequencia_logica.html', '🔄', 'Sequência Lógica (Figuras)'],
      ['jogo_logica.html', '🔢', 'Sequência Lógica (Letras e Números)']
    ]}
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Monta as categorias dentro de "el". opcoes.filtros = mostra botões de categoria e busca.
  const CORES_CAT = [['#FFD6E7', '#F27BAA'], ['#D4F1FF', '#4FB3E8'], ['#FFF0B8', '#F2B821'], ['#D8F5DC', '#4CC26B'], ['#E8DBFF', '#9B6BF0'], ['#FFE0CC', '#F2884B'], ['#CFF5EE', '#2FB8A0'], ['#FFD9D9', '#EC6767'], ['#E2E8FF', '#6F86F0'], ['#F2E4D4', '#C28A52']];
  function render(el, opcoes) {
    opcoes = opcoes || {};
    let filtro = (location.hash || '').replace('#', '') || 'todas';
    const total = CATEGORIAS.reduce((n, c) => n + c.jogos.length, 0);
    const icone = c => c.nome.split(' ')[0];
    const titulo = c => c.nome.replace(/^\S+\s/, '');
    const cor = i => CORES_CAT[i % CORES_CAT.length];
    el.innerHTML = (opcoes.filtros ? `
      <div class="fj-topo">
        <input class="fj-busca" placeholder="🔎 Procurar um jogo…" autocomplete="off">
      </div>
      <div class="fj-filtros">
        <button type="button" data-c="todas" style="--c1:#FFFFFF;--c2:#7B5EA7">⭐ Todos <b>${total}</b></button>
        ${CATEGORIAS.map((c, i) => `<button type="button" data-c="${c.id}" style="--c1:${cor(i)[0]};--c2:${cor(i)[1]}">${icone(c)} ${esc(titulo(c))} <b>${c.jogos.length}</b></button>`).join('')}
      </div>` : '') +
      `<div class="fj-cats"></div>`;
    const box = el.querySelector('.fj-cats');
    function desenhar() {
      const q = opcoes.filtros ? el.querySelector('.fj-busca').value.trim().toLowerCase() : '';
      box.innerHTML = CATEGORIAS.map((c, i) => {
        if (!(filtro === 'todas' || c.id === filtro)) return '';
        const jogos = c.jogos.filter(j => !q || j[2].toLowerCase().includes(q));
        if (!jogos.length) return '';
        const [c1, c2] = cor(i);
        return `<section class="fj-cat" id="cat-${c.id}" style="--c1:${c1};--c2:${c2}">
          <div class="fj-cat-cab"><span class="fj-cat-ic">${icone(c)}</span><div><h2>${esc(titulo(c))}</h2><p>${esc(c.desc)}</p></div><span class="fj-cat-n">${jogos.length} jogo${jogos.length > 1 ? 's' : ''}</span></div>
          <div class="fj-grade">${jogos.map((j, k) => {
            const m = j[2].match(/^(.*?)\s*\((.*)\)\s*$/);
            return `<a class="fj-jogo${m ? '' : ' so-nome'}" href="${j[0]}" style="--d:${(k % 6) * .35}s"><span class="fj-ic">${j[1]}</span><span class="fj-nome">${esc(m ? m[1] : j[2])}</span>${m ? `<span class="fj-sub">${esc(m[2])}</span>` : ''}<span class="fj-play">▶</span></a>`;
          }).join('')}</div>
        </section>`;
      }).join('') || '<p class="fj-vazio">Nenhum jogo encontrado. 🙈</p>';
      if (opcoes.filtros) el.querySelectorAll('.fj-filtros button').forEach(b => b.classList.toggle('on', b.dataset.c === filtro));
    }
    if (opcoes.filtros) {
      el.querySelectorAll('.fj-filtros button').forEach(b => b.onclick = () => { filtro = b.dataset.c; history.replaceState(null, '', filtro === 'todas' ? location.pathname : '#' + filtro); desenhar(); });
      el.querySelector('.fj-busca').oninput = () => { if (el.querySelector('.fj-busca').value) filtro = 'todas'; desenhar(); };
    }
    desenhar();
  }

  return { CATEGORIAS, render };
})();
