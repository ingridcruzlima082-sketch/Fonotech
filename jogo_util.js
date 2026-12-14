// FonoTech: utilidades comuns dos jogos (voz, sorteio, preferências, confete)
window.FonoJogo = (function () {
  const $ = id => document.getElementById(id);
  const embaralhar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sortear = a => a[Math.floor(Math.random() * a.length)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // voz em português, mais devagar (para a criança entender)
  let voz = null;
  const acharVoz = () => { if (!('speechSynthesis' in window)) return; const vs = speechSynthesis.getVoices(); voz = vs.find(v => /pt[-_]BR/i.test(v.lang)) || vs.find(v => /^pt/i.test(v.lang)) || null; };
  if ('speechSynthesis' in window) { acharVoz(); speechSynthesis.onvoiceschanged = acharVoz; }
  function falar(t, rate) {
    if (!('speechSynthesis' in window) || !t) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/["“”]/g, '')); u.lang = 'pt-BR'; if (voz) u.voice = voz; u.rate = rate || .85; speechSynthesis.speak(u); } catch (e) { }
  }

  // preferências do jogo lembradas neste aparelho
  function prefs(chave, padrao) {
    const cfg = Object.assign({}, padrao);
    try { Object.assign(cfg, JSON.parse(localStorage.getItem(chave)) || {}); } catch (e) { }
    cfg._salvar = () => { try { const c = Object.assign({}, cfg); delete c._salvar; localStorage.setItem(chave, JSON.stringify(c)); } catch (e) { } };
    return cfg;
  }
  // grupo de botões de escolha única (ou várias, com multi=true)
  function opcoes(el, cfg, chave, lista, aoMudar, multi) {
    const box = typeof el === 'string' ? $(el) : el;
    const ativo = v => multi ? (cfg[chave] || []).includes(v) : cfg[chave] === v;
    box.innerHTML = lista.map(([v, t]) => `<button type="button" class="chip${ativo(v) ? ' on' : ''}" data-v="${esc(v)}">${t}</button>`).join('');
    box.querySelectorAll('button').forEach((b, i) => b.onclick = () => {
      const v = lista[i][0];
      if (multi) cfg[chave] = ativo(v) ? cfg[chave].filter(x => x !== v) : [...(cfg[chave] || []), v];
      else cfg[chave] = v;
      cfg._salvar(); opcoes(box, cfg, chave, lista, aoMudar, multi); if (aoMudar) aoMudar();
    });
  }
  function confete(onde) {
    const alvo = onde || document.body;
    const r = alvo.getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      const c = document.createElement('span');
      c.textContent = ['🎉', '⭐', '✨', '💜', '🎊'][i % 5];
      c.style.cssText = `position:fixed;left:${r.left + Math.random() * r.width}px;top:${Math.max(0, r.top)}px;font-size:26px;pointer-events:none;z-index:99;transition:transform 1.3s ease-in, opacity 1.3s;`;
      document.body.appendChild(c);
      requestAnimationFrame(() => { c.style.transform = `translateY(${220 + Math.random() * 160}px) rotate(${Math.random() * 360}deg)`; c.style.opacity = '0'; });
      setTimeout(() => c.remove(), 1500);
    }
  }
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const barra = p => `<div style="display:flex;align-items:center;gap:8px"><div class="barra-p" style="flex:1"><i style="width:${p}%"></i></div>${p}%</div>`;
  return { $, embaralhar, sortear, esc, falar, prefs, opcoes, confete, pct, barra };
})();
