/* FonoTech · motor dos jogos de voz (microfone).
   FonoVoz: abre o microfone e analisa a voz quadro a quadro (intensidade, frequência, clareza).
   FonoVozJogo(def): monta a tela do jogo, as tarefas, as tentativas e o histórico.
   As medidas são aproximadas (microfone do aparelho), servem de retorno visual, não de laudo acústico. */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const med = a => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
  const media = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
  const st = (f, ref) => 12 * Math.log2(f / ref);

  // ------------------------- microfone e análise -------------------------
  const V = { ctx: null, stream: null, an: null, raf: null, ativo: false };
  async function abrir() {
    if (V.stream) return true;
    V.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    V.ctx = V.ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (V.ctx.state === 'suspended') await V.ctx.resume();
    V.an = V.ctx.createAnalyser(); V.an.fftSize = 2048; V.an.smoothingTimeConstant = 0;
    V.ctx.createMediaStreamSource(V.stream).connect(V.an);
    return true;
  }
  function fechar() { parar(); if (V.stream) { V.stream.getTracks().forEach(t => t.stop()); V.stream = null; } }
  function analisar(buf, sr) {
    const n = buf.length;
    let e = 0; for (let i = 0; i < n; i++) e += buf[i] * buf[i];
    let ec = 0; for (let i = n - 512; i < n; i++) ec += buf[i] * buf[i];
    const db = 10 * Math.log10(e / n + 1e-12), dbc = 10 * Math.log10(ec / 512 + 1e-12);
    // autocorrelação (amostra reduzida pela metade) para frequência e clareza
    const N = n >> 1, x = new Float32Array(N); for (let i = 0; i < N; i++) x[i] = buf[i * 2];
    const s2 = sr / 2, minL = Math.floor(s2 / 520), maxL = Math.floor(s2 / 65);
    let e2 = 0; for (let i = 0; i < N; i++) e2 += x[i] * x[i]; e2 /= N;
    const c = new Float32Array(maxL + 2); let best = 0;
    for (let L = minL; L <= maxL + 1; L++) { let s = 0; for (let i = 0; i < N - L; i++) s += x[i] * x[i + L]; c[L] = s / (N - L); if (c[L] > best) best = c[L]; }
    const clar = e2 > 0 ? Math.max(0, Math.min(1, best / e2)) : 0;
    let f0 = null;
    if (clar > 0.45) for (let L = minL + 1; L <= maxL; L++) if (c[L] >= best * 0.88 && c[L] >= c[L - 1] && c[L] >= c[L + 1]) { f0 = s2 / L; break; }
    return { db, dbc, clar, f0 };
  }
  /* gravar({maxS, modo: 'sustentado'|'fala'|'surdo', silencioFim, aoQuadro(fr, frames, estado), aoFim(frames, ruido)}) */
  function gravar(o) {
    parar();
    const buf = new Float32Array(V.an.fftSize), t0 = performance.now();
    const frames = []; let ruido = [], ruidoDb = -70, minDb = 0, comecou = false, ultimaVoz = 0;
    const ehVoz = (a, r) => a.db > r + 12 && (o.modo === 'surdo' || a.clar > (o.modo === 'fala' ? 0.4 : 0.15));
    // o ruído de fundo é revisto durante a gravação (caso a pessoa já comece falando)
    const fim = () => { const r = Math.min(ruidoDb, minDb + 3); frames.forEach(f => { f.voz = ehVoz(f, r); f.f0 = f.voz ? f.f0r : null; f.rel = f.db - r; }); o.aoFim(frames, r); };
    const silFim = o.silencioFim || (o.modo === 'fala' ? 1600 : 650);
    V.ativo = true;
    const passo = () => {
      if (!V.ativo) return;
      V.raf = requestAnimationFrame(passo);
      V.an.getFloatTimeDomainData(buf);
      const t = performance.now() - t0, a = analisar(buf, V.ctx.sampleRate);
      if (t < 500) { ruido.push(a.db); minDb = Math.min(minDb, a.db); if (o.aoQuadro) o.aoQuadro(null, frames, 'silencio'); return; }
      if (ruido) { ruidoDb = Math.min(-25, med(ruido)); ruido = null; }
      minDb = Math.min(minDb, a.db);
      const rAt = Math.min(ruidoDb, minDb + 3), voz = ehVoz(a, rAt);
      const fr = { t: t - 500, db: a.db, dbc: a.dbc, clar: a.clar, f0r: a.f0, f0: voz ? a.f0 : null, voz, rel: a.db - rAt };
      frames.push(fr);
      if (voz) { comecou = true; ultimaVoz = fr.t; }
      if (o.aoQuadro) o.aoQuadro(fr, frames, 'gravando', rAt);
      if ((comecou && fr.t - ultimaVoz > silFim) || fr.t > o.maxS * 1000) { parar(); fim(); }
    };
    V.raf = requestAnimationFrame(passo);
    return () => { if (V.ativo) { parar(); fim(); } };
  }
  function parar() { V.ativo = false; if (V.raf) cancelAnimationFrame(V.raf); V.raf = null; }
  // trechos contínuos de voz (junta falhas menores que 'junta' ms)
  function trechos(frames, junta) {
    const r = []; let cur = null, ult = -1e9;
    frames.forEach(f => {
      if (!f.voz) return;
      if (cur && f.t - ult <= (junta || 150)) { cur.fim = f.t; cur.fr.push(f); }
      else { cur = { ini: f.t, fim: f.t, fr: [f] }; r.push(cur); }
      ult = f.t;
    });
    r.forEach(x => x.dur = (x.fim - x.ini) / 1000);
    return r;
  }
  function f0suave(frames) {
    return frames.map((f, i) => {
      if (!f.f0) return null;
      const v = frames.slice(Math.max(0, i - 2), i + 3).map(q => q.f0).filter(Boolean);
      return med(v);
    });
  }
  window.FonoVoz = { abrir, fechar, gravar, parar, trechos, f0suave, med, media, st, esc };

  // ------------------------- tela do jogo -------------------------
  window.FonoVozJogo = function (def) {
    const { falar, prefs, opcoes, confete } = FonoJogo;
    const cfg = prefs(def.chave, Object.assign({ tarefa: def.tarefas[0].id }, def.padrao || {}));
    let tentativas = [], estado = {}, pararAtual = null, tarefa = null, rodando = false;
    const app = $('app');
    app.innerHTML = `
      <div class="topo"><a href="jogos.html">⬅️ Jogos</a><a href="index.html">🏠 Início</a></div>
      <h1>${def.emoji} ${esc(def.titulo)}</h1>
      <p class="sub">${esc(def.sub)}</p>
      <input type="text" id="pacienteJogo" class="paciente" placeholder="Paciente">
      <div id="vzConfig">
        ${def.opcoes ? `<div class="painel" id="vzOpc"></div>` : ''}
        <div class="aviso vz-aviso">${def.como}<br><span class="vz-nota">🎙️ Use em lugar silencioso, com o aparelho a cerca de 30 cm da boca, sempre na mesma distância. As medidas são aproximadas e servem de retorno visual durante o treino, não substituem a análise acústica.</span></div>
        <button class="btn-grande" id="vzComecar">🎙️ Começar (liberar o microfone)</button>
        <p class="vz-erro" id="vzErro"></p>
      </div>
      <div id="vzJogo" class="oculto">
        <div class="vz-tarefas" id="vzTarefas"></div>
        <div class="vz-cartao">
          <div class="vz-tit" id="vzNome"></div>
          <div class="vz-instr" id="vzInstr"></div>
          <div class="vz-alvo" id="vzAlvo"></div>
          <div class="vz-visual" id="vzVisual">${def.visual}</div>
          <div class="vz-status" id="vzStatus">Toque em gravar quando estiver pronto.</div>
          <button class="vz-gravar" id="vzGravar">🎙️ Gravar</button>
          <div id="vzRes"></div>
        </div>
        <div class="vz-tabela" id="vzTabela"></div>
        <div><button class="btn" id="vzModelo">🔊 Ouvir a instrução</button> <button class="btn" id="vzFim">💾 Encerrar e salvar</button></div>
      </div>
      <div id="vzFimBox" class="oculto"><div class="resultado" id="vzResumo"></div><button class="btn-grande" id="vzDeNovo">🔄 Nova sessão</button></div>`;
    if (def.opcoes) def.opcoes($('vzOpc'), cfg, opcoes);
    const ctxDe = id => { const c = $(id); if (!c) return null; const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (r.width) { c.width = r.width * d; c.height = r.height * d; } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.W = r.width || c.width; g.H = r.height || c.height; return g; };

    function desenharTarefas() {
      $('vzTarefas').innerHTML = def.tarefas.map(t => {
        const n = tentativas.filter(x => x.tarefa === t.id).length;
        return `<button class="chip${t.id === tarefa.id ? ' on' : ''}" data-t="${t.id}">${t.ic || ''} ${esc(t.nome)}${n ? ` <span class="vz-n">${n}</span>` : ''}</button>`;
      }).join('');
      $('vzTarefas').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { if (!rodando) escolher(b.dataset.t); });
    }
    function escolher(id) {
      tarefa = def.tarefas.find(t => t.id === id) || def.tarefas[0];
      cfg.tarefa = tarefa.id; cfg._salvar();
      if (tarefa.requer && !estado[tarefa.requer]) { const r = def.tarefas.find(t => t.id === tarefa.requer); if (r) { tarefa = r; } }
      $('vzNome').textContent = `${tarefa.ic || ''} ${tarefa.nome}`;
      $('vzInstr').innerHTML = tarefa.instr;
      const alvo = typeof tarefa.alvo === 'function' ? tarefa.alvo(estado, cfg) : tarefa.alvo;
      $('vzAlvo').innerHTML = alvo || '';
      $('vzAlvo').style.display = alvo ? '' : 'none';
      $('vzRes').innerHTML = '';
      $('vzStatus').textContent = 'Toque em gravar quando estiver pronto.';
      desenharTarefas();
      if (def.preparar) def.preparar(tarefa, estado, cfg, ctxDe);
    }
    function gravarOuParar() {
      if (rodando) { if (pararAtual) pararAtual(); return; }
      rodando = true;
      $('vzGravar').textContent = '⏹️ Parar'; $('vzGravar').classList.add('on'); $('vzRes').innerHTML = '';
      const g = ctxDe('vzCanvas');
      if (def.preparar) def.preparar(tarefa, estado, cfg, ctxDe);
      pararAtual = gravar({
        maxS: tarefa.maxS || 15, modo: tarefa.modo || 'sustentado', silencioFim: tarefa.silencioFim,
        aoQuadro: (fr, frames, est, ruido) => {
          if (est === 'silencio') { $('vzStatus').textContent = '🤫 Um instante em silêncio…'; return; }
          $('vzStatus').textContent = `🔴 Gravando… ${(fr.t / 1000).toFixed(1)} s`;
          def.quadro(g, frames, fr, tarefa, estado, cfg);
        },
        aoFim: (frames, ruido) => {
          rodando = false; pararAtual = null;
          $('vzGravar').textContent = '🎙️ Gravar de novo'; $('vzGravar').classList.remove('on');
          const r = def.medir(frames, tarefa, estado, cfg, g);
          if (!r) { $('vzStatus').textContent = 'Não consegui ouvir a voz. Tente de novo, um pouco mais perto do aparelho.'; return; }
          $('vzStatus').textContent = 'Pronto! Veja o resultado abaixo.';
          if (estado[tarefa.id] == null) estado[tarefa.id] = true;
          if (r.registrar !== false) {
            tentativas.push({ tarefa: tarefa.id, nome: tarefa.nome, nota: r.nota, destaque: r.destaque, curto: r.curto || r.destaque, valores: r.valores || {} });
            FonoHist.tentar(tarefa.nome, r.nota == null ? true : r.nota >= 70);
          }
          $('vzRes').innerHTML = `<div class="vz-res ${r.nota == null ? '' : r.nota >= 80 ? 'bom' : r.nota >= 55 ? 'medio' : 'baixo'}">
            ${r.nota != null ? `<div class="vz-nota-n">${Math.round(r.nota)}<small>/100</small></div>` : ''}
            <div><b>${r.destaque}</b>${r.linhas && r.linhas.length ? `<div class="vz-linhas">${r.linhas.map(l => `<span>${l[0]}: <b>${l[1]}</b></span>`).join('')}</div>` : ''}${r.dica ? `<div class="vz-dica">💡 ${r.dica}</div>` : ''}</div></div>`;
          tabela(); desenharTarefas();
          if (r.depois) r.depois();
        }
      });
    }
    function tabela() {
      if (!tentativas.length) { $('vzTabela').innerHTML = ''; return; }
      $('vzTabela').innerHTML = `<table><tr><th>#</th><th>Tarefa</th><th>Resultado</th><th></th></tr>${tentativas.map((t, i) => `<tr><td>${i + 1}</td><td>${esc(t.nome)}</td><td style="font-size:13.5px">${t.destaque}</td><td>${t.nota == null ? '' : Math.round(t.nota)}</td></tr>`).join('')}</table>`;
    }
    function encerrar() {
      if (pararAtual) pararAtual();
      FonoVoz.fechar();
      $('vzJogo').classList.add('oculto'); $('vzFimBox').classList.remove('oculto');
      if (!tentativas.length) { $('vzResumo').innerHTML = '<h2>Sessão encerrada</h2><p style="text-align:center">Nenhuma gravação foi feita.</p>'; return; }
      const porTarefa = def.tarefas.map(t => { const g = tentativas.filter(x => x.tarefa === t.id); return g.length ? { t, g } : null; }).filter(Boolean);
      const texto = (def.resumo ? def.resumo(tentativas, estado, cfg) + ' · ' : '') + porTarefa.map(({ t, g }) => {
        const notas = g.map(x => x.nota).filter(n => n != null);
        return `${t.nome}: ${g.length}x${notas.length ? `, 1ª ${Math.round(notas[0])} → melhor ${Math.round(Math.max(...notas))}` : ''} (${g[g.length - 1].curto})`;
      }).join(' · ');
      FonoHist._s.paciente = $('pacienteJogo').value;
      const salvo = FonoHist.concluir(null, def.prefixo + ' · ' + texto.replace(/<[^>]+>/g, ''));
      $('vzResumo').innerHTML = `<h2>${def.emoji} Sessão concluída</h2>
        ${def.resumo ? `<p style="text-align:center">${def.resumo(tentativas, estado, cfg)}</p>` : ''}
        <table><tr><th>Tarefa</th><th>Tentativas</th><th>1ª</th><th>Melhor</th><th>Última</th></tr>${porTarefa.map(({ t, g }) => { const n = g.map(x => x.nota).filter(v => v != null); return `<tr><td>${t.ic || ''} ${esc(t.nome)}</td><td>${g.length}</td><td>${n.length ? Math.round(n[0]) : '—'}</td><td>${n.length ? Math.round(Math.max(...n)) : '—'}</td><td style="font-size:13px">${g[g.length - 1].curto}</td></tr>`; }).join('')}</table>${salvo}`;
    }
    $('vzComecar').onclick = async () => {
      $('vzErro').textContent = '';
      try { await abrir(); } catch (e) { $('vzErro').textContent = '⚠️ Não foi possível usar o microfone. Verifique a permissão do aparelho para o FonoTech e tente de novo.'; return; }
      tentativas = []; estado = {};
      FonoHist.iniciar(def.jogo, $('pacienteJogo').value);
      $('vzConfig').classList.add('oculto'); $('vzJogo').classList.remove('oculto');
      escolher(cfg.tarefa);
    };
    $('vzGravar').onclick = gravarOuParar;
    $('vzFim').onclick = encerrar;
    $('vzModelo').onclick = () => falar(tarefa.fala || $('vzInstr').textContent, .95);
    $('vzDeNovo').onclick = () => { $('vzFimBox').classList.add('oculto'); $('vzConfig').classList.remove('oculto'); };
    return { estado: () => estado, cfg };
  };

  // ------------------------- desenhos comuns -------------------------
  window.FonoVozDesenho = {
    limpar(g) { if (g) g.clearRect(0, 0, g.W, g.H); },
    grade(g, linhas) { g.strokeStyle = 'rgba(74,64,99,.08)'; g.lineWidth = 1; for (let i = 1; i < linhas; i++) { const y = g.H * i / linhas; g.beginPath(); g.moveTo(0, y); g.lineTo(g.W, y); g.stroke(); } },
    // barras de tempo coloridas (uma por quadro)
    barras(g, frames, totalMs, cor, altura) {
      const W = g.W, H = g.H;
      frames.forEach((f, i) => {
        const x = f.t / totalMs * W, w = Math.max(1.5, ((frames[i + 1] ? frames[i + 1].t : f.t + 17) - f.t) / totalMs * W + .6);
        g.fillStyle = f.voz ? cor(f) : 'rgba(74,64,99,.10)';
        const h = f.voz ? altura(f) * H : 3;
        g.fillRect(x, (H - h) / 2, w, h);
      });
    }
  };
})();
