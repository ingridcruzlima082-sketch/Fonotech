// FonoTech: gráfico de evolução (% de acertos por sessão, uma linha por jogo).
// Uso: FonoGrafico.render(elemento, historico)  — historico: [{jogo, pontuacao, data}]
window.FonoGrafico = (function () {
  const CORES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
  const MAX = 8;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dataBR = s => { const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };
  const pct = t => { const m = String(t || '').match(/(\d+)\s*(?:\/|de)\s*(\d+)/); return m && +m[2] > 0 && +m[1] <= +m[2] ? Math.round(+m[1] / +m[2] * 100) : null; };
  const ehAvaliacao = j => /ABFW|PROC|CONFIAS|MBGR|protocolo|avalia/i.test(j || '');
  const curto = n => String(n).replace(/\s*\(.*\)\s*$/, '');

  function series(hist) {
    const g = new Map();
    hist.forEach((h, i) => {
      if (!h || ehAvaliacao(h.jogo)) return;
      const p = pct(h.pontuacao), d = dataBR(h.data);
      if (p === null || !d) return;
      const n = h.jogo || 'Atividade';
      if (!g.has(n)) g.set(n, []);
      g.get(n).push({ d, p, txt: h.pontuacao, data: h.data, i });
    });
    let s = [...g.entries()].map(([nome, pts]) => ({ nome, pts: pts.sort((a, b) => (a.d - b.d) || (a.i - b.i)) }));
    // ordem fixa: pela primeira vez que o jogo aparece (a cor segue o jogo)
    s.sort((a, b) => a.pts[0].d - b.pts[0].d || a.nome.localeCompare(b.nome));
    const extra = s.length > MAX ? s.length - MAX : 0;
    if (extra) {
      // mantém os 8 jogos usados mais recentemente, na ordem original
      const recentes = new Set(s.slice().sort((a, b) => b.pts[b.pts.length - 1].d - a.pts[a.pts.length - 1].d).slice(0, MAX).map(x => x.nome));
      s = s.filter(x => recentes.has(x.nome));
    }
    s.forEach((x, k) => x.cor = CORES[k]);
    return { s, extra };
  }

  function render(el, hist) {
    const { s, extra } = series(hist || []);
    if (!s.length) {
      el.innerHTML = '<p style="font-style:italic;color:#8a6a55;margin:0">Ainda não há sessões com pontuação (acertos) para montar o gráfico.</p>';
      return;
    }
    const ocultos = new Set();
    const W = 760, H = 300, M = { t: 16, r: s.length <= 4 ? 150 : 24, b: 40, l: 44 };
    const datas = s.flatMap(x => x.pts.map(p => +p.d));
    let x0 = Math.min(...datas), x1 = Math.max(...datas);
    if (x0 === x1) { x0 -= 3 * 864e5; x1 += 3 * 864e5; }
    const X = t => M.l + (t - x0) / (x1 - x0) * (W - M.l - M.r);
    const Y = p => M.t + (100 - p) / 100 * (H - M.t - M.b);

    el.innerHTML = `
      <div class="fg-legenda" style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-bottom:8px;font-size:13.5px"></div>
      <div style="position:relative">
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de evolução: porcentagem de acertos por sessão" style="width:100%;height:auto;display:block;background:#fff;border-radius:12px;font-family:system-ui,sans-serif"></svg>
        <div class="fg-tip" style="position:absolute;pointer-events:none;display:none;background:#191919;color:#fff;border-radius:8px;padding:7px 10px;font:13px/1.35 system-ui,sans-serif;max-width:260px;box-shadow:0 4px 14px rgba(0,0,0,.25);z-index:5"></div>
      </div>
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:6px;font-size:12.5px;color:#666">
        <span>% de acertos de cada sessão. Toque num ponto para ver o resultado; toque num nome da legenda para esconder ou mostrar a linha.${extra ? ` Mostrando os ${MAX} jogos mais recentes (${extra} outro(s) fora do gráfico).` : ''}</span>
        <button type="button" class="fg-tab" style="border:1px solid #CDD98D;background:#fff;color:#581C23;border-radius:8px;padding:4px 10px;cursor:pointer;font-size:12.5px">Ver como tabela</button>
      </div>
      <div class="fg-tabela" style="display:none;margin-top:8px;overflow-x:auto"></div>`;

    const svg = el.querySelector('svg'), tip = el.querySelector('.fg-tip');

    function desenhar() {
      let g = '';
      // grade e eixo Y
      [0, 25, 50, 75, 100].forEach(v => {
        g += `<line x1="${M.l}" x2="${W - M.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? '#bdbdbd' : '#ececec'}" stroke-width="1"/>`;
        g += `<text x="${M.l - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="#666">${v}%</text>`;
      });
      // eixo X: até 6 datas
      const dias = [...new Set(datas)].sort((a, b) => a - b);
      const passo = Math.max(1, Math.ceil(dias.length / 6));
      dias.filter((_, i) => i % passo === 0 || i === dias.length - 1).forEach(t => {
        const d = new Date(t);
        g += `<text x="${X(t)}" y="${H - M.b + 20}" text-anchor="middle" font-size="12" fill="#666">${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}</text>`;
      });
      // linhas e pontos
      const rotulos = [];
      s.forEach(x => {
        if (ocultos.has(x.nome)) return;
        const pts = x.pts.map(p => [X(+p.d), Y(p.p)]);
        if (pts.length > 1) g += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${x.cor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
        x.pts.forEach((p, k) => {
          g += `<circle cx="${pts[k][0]}" cy="${pts[k][1]}" r="4.5" fill="${x.cor}" stroke="#fff" stroke-width="2"/>`;
        });
        if (s.length <= 4) { const u = pts[pts.length - 1]; rotulos.push({ x: u[0], y: u[1], nome: curto(x.nome), p: x.pts[x.pts.length - 1].p }); }
      });
      // rótulos diretos no fim da linha (só até 4 jogos), sem sobrepor
      rotulos.sort((a, b) => a.y - b.y);
      for (let i = 1; i < rotulos.length; i++) if (rotulos[i].y - rotulos[i - 1].y < 16) rotulos[i].y = rotulos[i - 1].y + 16;
      rotulos.forEach(r => {
        const nome = r.nome.length > 18 ? r.nome.slice(0, 17) + '…' : r.nome;
        g += `<text x="${W - M.r + 10}" y="${r.y + 4}" font-size="12" fill="#191919"><tspan font-weight="700">${r.p}%</tspan> ${esc(nome)}</text>`;
      });
      // áreas de toque (maiores que os pontos)
      s.forEach((x, si) => {
        if (ocultos.has(x.nome)) return;
        x.pts.forEach((p, k) => { g += `<circle class="fg-hit" data-s="${si}" data-k="${k}" cx="${X(+p.d)}" cy="${Y(p.p)}" r="13" fill="transparent" style="cursor:pointer"/>`; });
      });
      svg.innerHTML = g;
      svg.querySelectorAll('.fg-hit').forEach(c => {
        const mostrar = () => {
          const x = s[+c.dataset.s], p = x.pts[+c.dataset.k];
          const ant = x.pts[+c.dataset.k - 1];
          const dif = ant ? p.p - ant.p : null;
          tip.innerHTML = `<div style="display:flex;align-items:center;gap:6px;font-weight:700"><span style="width:10px;height:10px;border-radius:50%;background:${x.cor};display:inline-block"></span>${esc(x.nome)}</div>
            <div>${esc(p.data)} · <b>${p.p}%</b>${dif !== null ? ` (${dif > 0 ? '+' : ''}${dif} vs. sessão anterior)` : ''}</div>
            <div style="opacity:.8;font-size:12px;margin-top:2px">${esc(String(p.txt).slice(0, 140))}</div>`;
          tip.style.display = 'block';
          const box = svg.getBoundingClientRect(), k = box.width / W;
          let left = +c.getAttribute('cx') * k + 12, top = +c.getAttribute('cy') * k - 10;
          if (left + 260 > box.width) left = Math.max(0, +c.getAttribute('cx') * k - 272);
          tip.style.left = left + 'px'; tip.style.top = Math.max(0, top) + 'px';
        };
        c.addEventListener('mouseenter', mostrar);
        c.addEventListener('click', mostrar);
        c.addEventListener('mouseleave', () => tip.style.display = 'none');
      });
    }

    function legenda() {
      el.querySelector('.fg-legenda').innerHTML = s.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${!ocultos.has(x.nome)}" style="display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:2px 0;cursor:pointer;color:#191919;font:inherit;opacity:${ocultos.has(x.nome) ? .4 : 1}"><span style="width:10px;height:10px;border-radius:50%;background:${x.cor};display:inline-block"></span>${esc(x.nome)}</button>`).join('');
      el.querySelectorAll('.fg-legenda button').forEach(b => b.onclick = () => {
        const n = s[+b.dataset.i].nome;
        if (ocultos.has(n)) ocultos.delete(n); else if (ocultos.size < s.length - 1) ocultos.add(n);
        legenda(); desenhar();
      });
    }

    el.querySelector('.fg-tabela').innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:13.5px"><tr><th style="text-align:left;padding:6px;border-bottom:1px solid #ddd">Atividade</th><th style="text-align:left;padding:6px;border-bottom:1px solid #ddd">Data</th><th style="text-align:right;padding:6px;border-bottom:1px solid #ddd">% acertos</th></tr>${s.flatMap(x => x.pts.map(p => `<tr><td style="padding:5px 6px;border-bottom:1px solid #f0f0f0">${esc(x.nome)}</td><td style="padding:5px 6px;border-bottom:1px solid #f0f0f0">${esc(p.data)}</td><td style="padding:5px 6px;border-bottom:1px solid #f0f0f0;text-align:right">${p.p}%</td></tr>`)).join('')}</table>`;
    el.querySelector('.fg-tab').onclick = e => {
      const t = el.querySelector('.fg-tabela'), ab = t.style.display === 'none';
      t.style.display = ab ? 'block' : 'none';
      e.target.textContent = ab ? 'Esconder tabela' : 'Ver como tabela';
    };
    svg.addEventListener('mouseleave', () => tip.style.display = 'none');
    legenda(); desenhar();
  }

  return { render };
})();
