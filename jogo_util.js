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
  // som de motor (o "vrum" que a voz do aparelho não consegue falar: ela lê "verrum")
  let ac = null;
  function audio() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
    return ac;
  }
  addEventListener('pointerdown', audio, { once: true, capture: true });
  function motor(dur) {
    const c = audio(); dur = dur || 1.1;
    if (!c) return dur * 1000;
    try {
      const t = c.currentTime + .02, g = c.createGain(), f = c.createBiquadFilter(), trem = c.createGain(), lfo = c.createOscillator(), lfoG = c.createGain();
      f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 4;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .08); g.gain.setValueAtTime(.5, t + dur * .7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      lfo.frequency.value = 28; lfoG.gain.value = .35; trem.gain.value = .65; lfo.connect(lfoG); lfoG.connect(trem.gain);
      [0, 7].forEach(det => {
        const o = c.createOscillator(); o.type = 'sawtooth'; o.detune.value = det * 10;
        o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(150, t + dur * .45); o.frequency.exponentialRampToValueAtTime(95, t + dur);
        o.connect(f); o.start(t); o.stop(t + dur + .05);
      });
      f.connect(trem); trem.connect(g); g.connect(c.destination); lfo.start(t); lfo.stop(t + dur + .05);
    } catch (e) { }
    return dur * 1000;
  }
  const VRUM = /((?:\b[vb]r+u+m+\b[\s,!?.…]*)+)/i;
  let fila = 0;
  function dizer(t, rate, depois) {
    if (!('speechSynthesis' in window) || !t || !/[a-zà-ú0-9]/i.test(t)) { if (depois) setTimeout(depois, 10); return; }
    try {
      const u = new SpeechSynthesisUtterance(String(t).replace(/["“”]/g, '')); u.lang = 'pt-BR'; if (voz) u.voice = voz; u.rate = rate || .85;
      if (depois) { let foi = false; const seg = () => { if (!foi) { foi = true; depois(); } }; u.onend = seg; u.onerror = seg; setTimeout(seg, 700 + t.length * 95); }
      speechSynthesis.speak(u);
    } catch (e) { if (depois) depois(); }
  }
  function falar(t, rate) {
    if (!t) return;
    t = String(t);
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { }
    const minha = ++fila;
    if (!VRUM.test(t)) { dizer(t, rate); return; }
    // divide a frase: partes faladas pela voz + o som do motor no lugar do "vrum"
    const partes = t.split(VRUM).filter(x => x && x.trim());
    let i = 0;
    const prox = () => {
      if (minha !== fila || i >= partes.length) return;
      const p = partes[i++];
      if (VRUM.test(p)) { const n = (p.match(/[vb]r+u+m+/gi) || []).length; setTimeout(prox, motor(n > 1 ? 1.4 : 0.9) + 120); }
      else dizer(p, rate, prox);
    };
    prox();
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
  return { $, embaralhar, sortear, esc, falar, motor, prefs, opcoes, confete, pct, barra };
})();
