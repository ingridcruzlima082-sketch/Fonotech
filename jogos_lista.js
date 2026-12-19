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
      ['intencao.html', '💬', 'Intenção Comunicativa (quiz)'],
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
    { id: 'voz', nome: '🎤 Voz', desc: 'Relaxamento, voz sem esforço e uso da voz no trabalho', jogos: [
      ['voz_leve.html', '🍃', 'Voz Leve (Relaxamento e fala suave)']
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
  function render(el, opcoes) {
    opcoes = opcoes || {};
    let filtro = (location.hash || '').replace('#', '') || 'todas';
    const total = CATEGORIAS.reduce((n, c) => n + c.jogos.length, 0);
    el.innerHTML = (opcoes.filtros ? `
      <div class="fj-filtros" style="display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px">
        <button type="button" data-c="todas">Todas (${total})</button>
        ${CATEGORIAS.map(c => `<button type="button" data-c="${c.id}">${esc(c.nome)} (${c.jogos.length})</button>`).join('')}
      </div>
      <input class="fj-busca" placeholder="🔎 Buscar jogo…" autocomplete="off" style="width:100%;max-width:380px;padding:10px 12px;border-radius:12px;border:1.5px solid #BFE3D2;font-size:15px;margin-bottom:6px;box-sizing:border-box">` : '') +
      `<div class="fj-cats"></div>`;
    const box = el.querySelector('.fj-cats');
    function desenhar() {
      const q = opcoes.filtros ? el.querySelector('.fj-busca').value.trim().toLowerCase() : '';
      const cats = CATEGORIAS.filter(c => filtro === 'todas' || c.id === filtro);
      box.innerHTML = cats.map(c => {
        const jogos = c.jogos.filter(j => !q || j[2].toLowerCase().includes(q));
        if (!jogos.length) return '';
        return `<div class="secao-grid" id="cat-${c.id}">
          <h2 style="margin-bottom:4px">${esc(c.nome)}</h2>
          <p style="margin:0 0 12px;font-size:13.5px;opacity:.8">${esc(c.desc)}</p>
          <div class="botoes-grid">${jogos.map(j => `<a href="${j[0]}"><button type="button">${j[1]} ${esc(j[2])}</button></a>`).join('')}</div>
        </div>`;
      }).join('') || '<p style="font-style:italic">Nenhum jogo encontrado.</p>';
      if (opcoes.filtros) el.querySelectorAll('.fj-filtros button').forEach(b => {
        const on = b.dataset.c === filtro;
        b.style.cssText = `border:0;border-radius:999px;padding:7px 13px;cursor:pointer;font-weight:600;font-size:13.5px;${on ? 'background:#E8D5F5;color:#4A4063' : 'background:#FAF6FB;color:#49297A'}`;
      });
    }
    if (opcoes.filtros) {
      el.querySelectorAll('.fj-filtros button').forEach(b => b.onclick = () => { filtro = b.dataset.c; history.replaceState(null, '', filtro === 'todas' ? location.pathname : '#' + filtro); desenhar(); });
      el.querySelector('.fj-busca').oninput = () => { if (el.querySelector('.fj-busca').value) filtro = 'todas'; desenhar(); };
    }
    desenhar();
  }

  return { CATEGORIAS, render };
})();
