// FonoTech: painel da terapeuta para os jogos de intenção comunicativa e iniciativa.
// O jogo cria um momento divertido, para e espera. A terapeuta espera em silêncio,
// olhando para a criança (cronômetro), e marca como a criança iniciou a comunicação.
window.FonoIniciativa = (function () {
  const NIVEIS = [
    ['esp', '🌟 Sozinha', 'b-ok'],
    ['dica', '💡 Com dica', 'b-meio'],
    ['modelo', '🗣️ Com modelo', ''],
    ['nao', '⏸️ Não comunicou', 'b-err']
  ];
  const NOME_NIVEL = { esp: 'espontânea', dica: 'com dica', modelo: 'com modelo', nao: 'não comunicou' };
  const MEIOS = [['olhar', '👀 Olhar'], ['gesto', '👉 Apontar/gesto'], ['mao', '✋ Levar a mão'], ['som', '🔊 Som/vocalização'], ['palavra', '💬 Palavra'], ['frase', '🗨️ Frase'], ['figura', '🖼️ Figura/sinal']];

  const css = `
  .pi { background:#fff; border-radius:20px; padding:12px 14px; box-shadow:0 6px 24px rgba(74,64,99,.08); max-width:640px; margin:0 auto 12px; text-align:left; }
  .pi .topo-pi { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px 10px; margin-bottom:8px; }
  .pi .tit { flex:1 1 200px; font-size:14px; font-weight:700; color:#6E6884; text-align:left; }
  .pi .relogio { font-weight:700; font-size:15px; padding:4px 12px; border-radius:999px; background:#F3ECF8; white-space:nowrap; }
  .pi .relogio.pronto { background:#FDF1C3; }
  .pi .niveis { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
  .pi .niveis .btn { margin:0; width:100%; }
  .pi .meios { margin-top:8px; }
  .pi .meios .chip { font-size:13px; padding:5px 10px; }
  .pi.inativo { opacity:.45; pointer-events:none; }
  .pi .dica-txt { font-size:13.5px; color:#6E6884; margin-top:6px; }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // cria o painel dentro de "el"; opts: { espera (s), titulo, dica, aoMarcar(nivel, meios) }
  function painel(el, opts) {
    el.className = 'pi inativo';
    el.innerHTML = `<div class="topo-pi"><span class="tit">${opts.titulo || 'Para você: como a criança iniciou?'}</span><span class="relogio" id="piRel">⏳ espere</span></div>
      <div class="meios" id="piMeios">${MEIOS.map(([k, t]) => `<button type="button" class="chip" data-m="${k}">${t}</button>`).join('')}</div>
      <div class="niveis" style="margin-top:8px">${NIVEIS.map(([k, t, c]) => `<button type="button" class="btn ${c}" data-n="${k}">${t}</button>`).join('')}</div>
      <div class="dica-txt" id="piDica"></div>`;
    let meios = new Set(), t0 = 0, timer = null, ativo = false;
    const rel = el.querySelector('#piRel');
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const k = b.dataset.m; meios.has(k) ? meios.delete(k) : meios.add(k); b.classList.toggle('on'); });
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      if (!ativo) return;
      const n = b.dataset.n, m = [...meios];
      parar();
      opts.aoMarcar(n, m);
    });
    function iniciar(dica) {
      ativo = true; meios = new Set(); el.classList.remove('inativo');
      el.querySelectorAll('[data-m]').forEach(b => b.classList.remove('on'));
      el.querySelector('#piDica').textContent = dica || opts.dica || '';
      t0 = Date.now(); clearInterval(timer);
      const tick = () => {
        const s = Math.floor((Date.now() - t0) / 1000);
        const falta = (opts.espera || 10) - s;
        rel.textContent = falta > 0 ? `⏳ espere em silêncio… ${falta}s` : `💡 já pode dar dica (${s}s)`;
        rel.classList.toggle('pronto', falta <= 0);
      };
      tick(); timer = setInterval(tick, 500);
    }
    function parar() { ativo = false; clearInterval(timer); el.classList.add('inativo'); rel.textContent = '⏳ espere'; rel.classList.remove('pronto'); }
    return { iniciar, parar, get ativo() { return ativo; }, segundos: () => Math.round((Date.now() - t0) / 1000) };
  }

  // resumo da sessão: res = [{ nivel, meios, desc, seg }]
  function resumo(res, rotuloItem) {
    const n = res.length;
    const conta = k => res.filter(r => r.nivel === k).length;
    const com = n - conta('nao');
    const esp = conta('esp');
    const meios = MEIOS.map(([k, t]) => [t, res.filter(r => r.meios.includes(k)).length]).filter(m => m[1]).sort((a, b) => b[1] - a[1]);
    const espTempos = res.filter(r => r.nivel === 'esp' && r.seg != null).map(r => r.seg);
    const media = espTempos.length ? Math.round(espTempos.reduce((a, b) => a + b, 0) / espTempos.length) : null;
    const texto = [`Iniciou a comunicação em ${com}/${n} oportunidades (${n ? Math.round(com / n * 100) : 0}%): espontânea ${esp}, com dica ${conta('dica')}, com modelo ${conta('modelo')}`,
      media !== null ? `tempo médio até iniciar sozinha: ${media} s` : '',
      meios.length ? 'Meios: ' + meios.map(([t, q]) => `${t.replace(/^\S+\s/, '').toLowerCase()} ${q}`).join(', ') : ''].filter(Boolean).join(' · ');
    const html = `<p style="text-align:center;font-size:18px">Iniciou em <b>${com}</b> de <b>${n}</b> oportunidades · <b>${esp}</b> sozinha</p>
      <table><tr><th>Como iniciou</th><th>Vezes</th></tr>${NIVEIS.map(([k, t]) => `<tr><td>${t}</td><td>${conta(k)}</td></tr>`).join('')}</table>
      ${media !== null ? `<p style="font-size:14.5px">⏱️ Quando iniciou sozinha, levou em média <b>${media} s</b>.</p>` : ''}
      <h3 style="font-size:14px;margin:12px 0 4px">Meios usados</h3><p>${meios.length ? meios.map(([t, q]) => `${t} <b>${q}</b>`).join(' · ') : '—'}</p>
      <table><tr><th>${rotuloItem || 'Momento'}</th><th>Iniciativa</th><th>Meios</th></tr>${res.map(r => `<tr><td>${r.desc}</td><td>${NOME_NIVEL[r.nivel]}</td><td style="font-size:13px">${r.meios.map(m => (MEIOS.find(x => x[0] === m) || ['', m])[1]).join(', ') || '—'}</td></tr>`).join('')}</table>`;
    return { texto, html };
  }
  return { painel, resumo, MEIOS, NOME_NIVEL };
})();
