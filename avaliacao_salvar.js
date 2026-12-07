// FonoTech: salvamento automático das avaliações (Voz, Gagueira, Linguagem,
// MO, Disfagia, Afasia), com uma ficha por paciente (usa fichas.js).
// Também registra a avaliação no histórico do paciente, para aparecer
// na Ficha do Paciente e na Devolutiva.
(function () {
  const pag = document.querySelector('.pagina-doc') || document.body;
  const arquivo = location.pathname.split('/').pop().replace(/\.html$/, '') || 'avaliacao';
  const base = 'ficha_' + arquivo;
  const titulo = (document.title || 'Avaliação').replace(/\s*-\s*FonoTech\s*$/i, '');
  const tituloHist = /avalia/i.test(titulo) ? titulo : 'Avaliação de ' + titulo;

  // campo do nome do paciente: o input na linha "PACIENTE:"
  const th = [...pag.querySelectorAll('th')].find(t => /PACIENTE/i.test(t.textContent));
  const nomeEl = (th && th.parentElement.querySelector('input')) || pag.querySelector('input');
  if (nomeEl && !nomeEl.id) nomeEl.id = 'aval_nome';

  const KEY = FonoFicha.chave({ base, campoNome: 'aval_nome' });
  const paciente = new URLSearchParams(location.search).get('paciente') || '';
  const campos = () => [...pag.querySelectorAll('input, textarea, select, [contenteditable="true"]')];
  const valor = el => el.isContentEditable ? el.innerHTML : el.value;

  // status
  const status = document.createElement('div');
  status.className = 'no-print';
  status.style.cssText = 'max-width:850px;margin:6px auto 0;font:600 13px system-ui,sans-serif;color:#297A4C;text-align:right';
  status.textContent = '💾 Salvamento automático ativo';
  pag.parentElement.insertBefore(status, pag);

  // carregar
  try {
    const salvo = JSON.parse(localStorage.getItem(KEY));
    if (salvo && Array.isArray(salvo.v)) {
      campos().forEach((el, i) => {
        if (salvo.v[i] === undefined) return;
        if (el.isContentEditable) el.innerHTML = salvo.v[i]; else el.value = salvo.v[i];
      });
    }
  } catch (e) { }

  function registrarNoHistorico() {
    if (!paciente || !nomeEl) return;
    const nome = paciente.trim();
    const chave = 'historico_' + nome.toLowerCase();
    let hist = [];
    try { hist = JSON.parse(localStorage.getItem(chave)) || []; } catch (e) { }
    const secoes = [...pag.querySelectorAll('[contenteditable="true"]')];
    const conclusao = secoes.length ? secoes[secoes.length - 1].innerText.replace(/\s+/g, ' ').trim() : '';
    const dataCampo = document.getElementById('dataAtual');
    const data = (dataCampo && /\d{1,2}\/\d{1,2}\/\d{4}/.test(dataCampo.value)) ? dataCampo.value.match(/\d{1,2}\/\d{1,2}\/\d{4}/)[0] : new Date().toLocaleDateString('pt-BR');
    const resumo = 'Ficha preenchida' + (conclusao ? ' · Conclusão: ' + conclusao.slice(0, 220) + (conclusao.length > 220 ? '…' : '') : '');
    const existente = hist.find(h => h && h.jogo === tituloHist && h.data === data);
    if (existente) existente.pontuacao = resumo;
    else hist.push({ jogo: tituloHist, sessao: hist.length + 1, pontuacao: resumo, data });
    localStorage.setItem(chave, JSON.stringify(hist));
  }

  let t;
  function salvar() {
    const dados = { aval_nome: nomeEl ? nomeEl.value : '', v: campos().map(valor), salvoEm: new Date().toISOString() };
    try {
      localStorage.setItem(KEY, JSON.stringify(dados));
      registrarNoHistorico();
      status.textContent = '💾 Salvo automaticamente';
      clearTimeout(t); t = setTimeout(() => status.textContent = '💾 Salvamento automático ativo', 2000);
    } catch (e) {
      status.style.color = '#7A2929';
      status.textContent = '⚠️ Não foi possível salvar (armazenamento cheio).';
    }
  }
  let deb;
  pag.addEventListener('input', e => {
    // só o nome preenchido automaticamente não conta como avaliação feita
    if (e.target === nomeEl && localStorage.getItem(KEY) === null) return;
    clearTimeout(deb); deb = setTimeout(salvar, 500);
  });
})();
