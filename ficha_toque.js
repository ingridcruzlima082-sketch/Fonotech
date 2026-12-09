// FonoTech: fichas "de tocar" (avaliações e anamneses).
// Cada página descreve só as perguntas; este arquivo monta a ficha com botões
// de opção, preenche os dados que já estão no cadastro do paciente, calcula
// o que dá para calcular, salva sozinho e registra no histórico do paciente.
//
// Tipos de pergunta:
//   unica  – um botão entre várias opções        { id, rot, tipo:'unica', ops:[...], outro:true }
//   multi  – vários botões                       { id, rot, tipo:'multi', ops:[...], outro:true }
//   sn     – Sim / Não / Às vezes + observação   { id, rot, tipo:'sn' }   (salva id_sn e id_obs)
//   escala – nota com legenda (ex.: GRBAS 0–3)   { id, rot, tipo:'escala', ops:[[0,'normal'],...] }
//   grade  – várias linhas com as mesmas opções { id, rot, tipo:'grade', linhas:[...], ops:[...] }
//   texto / longo – escrever (curto / longo)
//   medida – número com unidade                  { id, rot, tipo:'medida', un:'s' }
//   calc   – resultado calculado                 { id, rot, tipo:'calc', f: d => texto }
//   auto   – vem do cadastro: nome, nasc, idade, resp, contato, queixa, hoje, aval
window.FonoToque = (function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lerJSON = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  const SEP = '; ';
  const NEGATIVO = /^(não|ausente|normal|adequad[oa]|simétrico|preservada|não avaliada)$/i;
  const AVALIADORA = 'Ingrid Cruz – CRFa 8-13571';

  const CSS = `
  :root { --fundo:#F7F1FA; --texto:#4A4063; --suave:#6E6884; --linha:#EADFF2; --lilas:#E8D5F5; --rosa:#F8D7E3; --azul:#CFE0F7; --amarelo:#FDF1C3; --menta:#CDEFE0; --pessego:#FBD3C1; --salvia:#DCEBC9; --roxo:#7B5EA7; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--fundo); color: var(--texto); font-family: 'Lora', Georgia, serif; line-height: 1.5; -webkit-text-size-adjust: 100%; }
  .ft-topo { max-width: 980px; margin: 16px auto 0; padding: 0 16px; display: flex; gap: 10px; align-items: center; justify-content: space-between; }
  .ft-topo a { background: #fff; padding: 8px 14px; border-radius: 999px; text-decoration: none; color: var(--texto); font-size: 14px; box-shadow: 0 3px 12px rgba(74,64,99,.07); }
  .ft-status { font: 600 13px system-ui, sans-serif; color: #297A4C; }
  .ft-doc { max-width: 980px; margin: 14px auto 40px; background: #fff; border-radius: 24px; padding: 30px 32px; box-shadow: 0 6px 24px rgba(74,64,99,.08); }
  .ft-cab { display: flex; justify-content: space-between; gap: 16px; border-bottom: 2px solid var(--linha); padding-bottom: 14px; margin-bottom: 18px; }
  .ft-cab h1 { font-family: 'Playfair Display', Georgia, serif; font-size: 26px; margin: 0; line-height: 1.2; }
  .ft-cab .sub { color: var(--suave); font-size: 14px; }
  .ft-cab .prof { text-align: right; font-size: 13px; color: var(--suave); white-space: nowrap; }
  .ft-dica { background: #F6F0FB; border-radius: 14px; padding: 10px 14px; font-size: 14px; color: var(--suave); margin-bottom: 18px; }
  .ft-sec { margin: 24px 0 8px; }
  .ft-sec > h2 { font-family: 'Playfair Display', Georgia, serif; font-size: 20px; margin: 0 0 8px; padding: 8px 14px; border-radius: 12px; background: var(--cor, var(--lilas)); }
  .ft-sub { font-weight: 700; font-size: 15px; margin: 16px 0 2px; color: var(--roxo); }
  .ft-item { padding: 11px 2px; border-bottom: 1px solid #F3ECF8; }
  .ft-item:last-child { border-bottom: 0; }
  .ft-rot { font-weight: 600; font-size: 15px; margin-bottom: 7px; }
  .ft-rot small { font-weight: 400; color: var(--suave); }
  .ft-ops { display: flex; flex-wrap: wrap; gap: 7px; }
  .ft-chip { font: inherit; font-size: 14.5px; border: 1.5px solid #E2D6EC; background: #fff; color: var(--texto); padding: 7px 13px; border-radius: 999px; cursor: pointer; line-height: 1.25; text-align: left; -webkit-tap-highlight-color: transparent; }
  .ft-chip:hover { border-color: #CDB6E6; }
  .ft-chip.on { background: var(--cor-chip, #DCC6F0); border-color: #9F82C6; font-weight: 700; }
  .ft-chip.on::before { content: '✓ '; }
  .ft-chip .n { display: inline-block; min-width: 20px; height: 20px; border-radius: 50%; background: #F3ECF8; text-align: center; font-size: 12.5px; line-height: 20px; margin-right: 5px; font-weight: 700; }
  .ft-chip.on .n { background: #fff; }
  .ft-in { font: inherit; font-size: 15px; width: 100%; border: 1.5px solid #E2D6EC; border-radius: 12px; padding: 9px 12px; color: var(--texto); background: #fff; outline: none; }
  .ft-in:focus { border-color: #9F82C6; }
  textarea.ft-in { min-height: 68px; resize: vertical; }
  .ft-outro { margin-top: 7px; }
  .ft-obs { margin-top: 7px; font-size: 14px; padding: 7px 11px; }
  .ft-med { display: flex; align-items: center; gap: 8px; }
  .ft-med input { width: 120px; }
  .ft-med3 { flex-wrap: wrap; }
  .ft-med3 input { width: 78px; }
  .ft-bloco { margin-top: 6px; background: #F6F0FB; border-radius: 12px; padding: 8px 12px; font-weight: 700; }
  .ft-calc { display: inline-block; background: #F3ECF8; border-radius: 10px; padding: 7px 13px; font-weight: 700; min-width: 80px; }
  .ft-dados { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 4px 18px; }
  .ft-dados .ft-item { border-bottom: 0; padding: 6px 0; }
  .ft-dados .ft-item:has(.ft-ops) { grid-column: 1 / -1; }
  .ft-dados .ft-rot { font-size: 13px; color: var(--suave); font-weight: 600; margin-bottom: 3px; }
  .ft-auto { font-size: 11.5px; color: #297A4C; font-weight: 600; margin-left: 4px; }
  .ft-grade { width: 100%; border-collapse: collapse; }
  .ft-grade td { padding: 6px 4px; border-bottom: 1px solid #F3ECF8; vertical-align: middle; }
  .ft-grade td:first-child { font-size: 14.5px; width: 34%; padding-right: 10px; }
  .ft-extra .ft-chip { font-size: 13px; padding: 5px 10px; background: #FBF8FD; }
  .ft-extra .ft-chip.on { background: var(--amarelo); border-color: #E3C76A; }
  .ft-acoes { display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; margin-top: 28px; }
  .ft-btn { font: inherit; font-weight: 700; border: 0; border-radius: 12px; padding: 11px 18px; cursor: pointer; background: var(--lilas); color: var(--texto); }
  .ft-btn.claro { background: #F3ECF8; }
  .ft-btn.perigo { background: #FAE6E6; color: #7A2929; }
  .ft-legado { background: #FFFBEA; border: 1.5px dashed #EFD98B; border-radius: 14px; padding: 12px 14px; margin-top: 22px; }
  @media (max-width: 600px) {
    .ft-doc { padding: 20px 16px; border-radius: 18px; margin-top: 10px; }
    .ft-cab { flex-direction: column; gap: 4px; }
    .ft-cab .prof { text-align: left; }
    .ft-grade td:first-child { width: auto; display: block; padding-bottom: 0; border-bottom: 0; font-weight: 600; }
    .ft-grade tr { display: block; border-bottom: 1px solid #F3ECF8; padding: 4px 0 8px; }
    .ft-grade td { display: block; border-bottom: 0; }
    .ft-grade.compacta tr { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; }
    .ft-grade.compacta td:first-child { flex: 1 0 96px; }
    .ft-grade.compacta td:last-child { flex: 0 1 auto; }
    .ft-grade.compacta .ft-extra { margin-left: -2px; }
  }
  @media print {
    body { background: #fff; }
    .no-print, .ft-topo, .ft-dica, .ft-acoes, .ft-chip:not(.on), .ft-outro:placeholder-shown, .ft-obs:placeholder-shown { display: none !important; }
    .ft-doc { box-shadow: none; margin: 0; padding: 0; max-width: 100%; border-radius: 0; }
    .ft-sec > h2 { background: none !important; border-bottom: 1.5px solid #999; border-radius: 0; padding: 4px 0; font-size: 16px; }
    .ft-item { padding: 4px 0; break-inside: avoid; display: flex; align-items: baseline; gap: 12px; }
    .ft-item > .ft-rot { flex: 0 0 34%; margin: 0; font-size: 12.5px; }
    .ft-item > :not(.ft-rot) { flex: 1; }
    .ft-item:has(.ft-grade) { display: block; }
    .ft-dados { grid-template-columns: 1fr 1fr; }
    .ft-dados .ft-item > .ft-rot { flex-basis: 40%; }
    .ft-calc { background: none; padding: 0; }
    .ft-med input { width: auto; }
    .ft-chip.on { background: none; border: 0; padding: 0 10px 0 0; font-size: 13px; }
    .ft-chip.on::before { content: '☑ '; }
    .ft-ops:not(:has(.on))::after { content: '—'; color: #999; }
    .ft-in { border: 0; padding: 0; font-size: 13px; min-height: 0; }
    textarea.ft-in { resize: none; }
    .ft-auto { display: none; }
    .ft-sec { break-inside: auto; margin-top: 14px; }
    .ft-sec > h2 { break-after: avoid; }
  }`;

  function hojeBR() { return new Date().toLocaleDateString('pt-BR'); }
  function paraBR(d) { d = String(d || '').trim(); const m = d.match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[3]}/${m[2]}/${m[1]}` : d; }
  function deBR(d) { const m = String(d || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
  function idade(nasc, ref) {
    const n = deBR(paraBR(nasc)); const r = deBR(ref) || new Date();
    if (!n || n > r) return '';
    let a = r.getFullYear() - n.getFullYear(), m = r.getMonth() - n.getMonth();
    if (r.getDate() < n.getDate()) m--;
    if (m < 0) { a--; m += 12; }
    if (a < 0) return '';
    return a >= 18 ? `${a} anos` : `${a} ano${a === 1 ? '' : 's'} e ${m} ${m === 1 ? 'mês' : 'meses'}`;
  }
  const num = v => { const x = parseFloat(String(v || '').replace(',', '.')); return isFinite(x) ? x : null; };

  function montar(cfg) {
    // Paciente: endereço (?paciente=) ou o paciente em atendimento
    const url = new URL(location.href);
    if (!url.searchParams.get('paciente') && window.FonoAtual && FonoAtual.get() && !url.searchParams.has('avulsa')) {
      url.searchParams.set('paciente', FonoAtual.get());
      location.replace(url.pathname + url.search + url.hash);
      return;
    }
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    if (!document.querySelector('link[href*="Playfair"]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Lora:ital,wght@0,400;0,600;0,700;1,400&display=swap';
      document.head.appendChild(l);
    }

    const campoNome = cfg.campoNome || 'nome';
    const KEY = FonoFicha.chave({ base: cfg.base, campoNome, semAviso: true });
    const pacParam = (new URL(location.href).searchParams.get('paciente') || '').trim();
    const cad = ((lerJSON(localStorage.getItem('fonotech_pacientes')) || []).filter(p => p && p.nome)
      .find(p => p.nome.trim().toLowerCase() === pacParam.toLowerCase())) || {};

    // Carregar (com conversão das fichas antigas)
    let d = lerJSON(localStorage.getItem(KEY)) || {};
    let legado = '';
    if (cfg.converter) { const r = cfg.converter(d); if (r) { d = r.dados || d; legado = r.legado || ''; } }
    if (legado && !d._legado) d._legado = legado;

    // Itens por id (para os cálculos e o resumo)
    const ITENS = [];
    cfg.secoes.forEach(s => s.itens.forEach(it => { if (it.sub) return; ITENS.push(it); }));

    // ---------- montagem ----------
    const raiz = document.createElement('div');
    raiz.innerHTML = `
      <div class="ft-topo no-print"><a href="${esc(cfg.voltar || 'index.html')}">⬅️ Voltar</a><span class="ft-status" id="ftStatus">💾 Salvamento automático ativo</span></div>
      <div class="ft-doc" id="ftDoc">
        <div class="ft-cab"><div><h1>${esc(cfg.titulo)}</h1>${cfg.subtitulo ? `<div class="sub">${esc(cfg.subtitulo)}</div>` : ''}</div>
          <div class="prof"><strong>Ingrid Cruz</strong><br>Fonoaudióloga | CRFa 8-13571</div></div>
        <div class="ft-dica no-print">👆 Toque nas opções para marcar (toque de novo para desmarcar). Os dados do cadastro já vêm preenchidos. Tudo é salvo sozinho.</div>
        <div id="ftCorpo"></div>
        <div id="ftLegado"></div>
        <div class="ft-acoes no-print">
          <button type="button" class="ft-btn perigo" id="ftLimpar">🗑️ Limpar ficha</button>
          <span style="display:flex;gap:10px;flex-wrap:wrap">
            ${cfg.conclusao ? '<button type="button" class="ft-btn claro" id="ftGerar">✨ Gerar texto da conclusão</button>' : ''}
            <button type="button" class="ft-btn" onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
          </span>
        </div>
      </div>`;
    document.body.appendChild(raiz);

    const corpo = raiz.querySelector('#ftCorpo');
    corpo.innerHTML = cfg.secoes.map(sec => {
      const itens = sec.itens.map(it => it.sub ? `<div class="ft-sub">${esc(it.sub)}</div>` : item(it)).join('');
      return `<section class="ft-sec" style="--cor:${sec.cor || 'var(--lilas)'}"><h2>${esc(sec.t)}</h2>${sec.dados ? `<div class="ft-dados">${itens}</div>` : itens}</section>`;
    }).join('');

    function chips(id, ops, multi, valor, pontuado) {
      const sel = multi ? String(valor || '').split(SEP).filter(Boolean) : [String(valor || '')];
      return ops.map(o => {
        if (pontuado) {
          const [pt, rotulo] = o; const v = String(rotulo);
          return `<button type="button" class="ft-chip${sel.includes(v) ? ' on' : ''}" data-id="${esc(id)}" data-v="${esc(v)}" data-multi="${multi ? 1 : ''}">${pt === null || pt === undefined ? '' : `<span class="n">${esc(pt)}</span>`}${esc(v)}</button>`;
        }
        const [v, leg] = Array.isArray(o) ? [String(o[0]), o[1]] : [String(o), ''];
        return `<button type="button" class="ft-chip${sel.includes(v) ? ' on' : ''}" data-id="${esc(id)}" data-v="${esc(v)}" data-multi="${multi ? 1 : ''}">${leg !== '' && leg !== undefined ? `<span class="n">${esc(v)}</span>${esc(leg)}` : esc(v)}</button>`;
      }).join('');
    }
    function item(it) {
      const rot = `<div class="ft-rot">${esc(it.rot)}${it.dica ? ` <small>(${esc(it.dica)})</small>` : ''}${it.auto && it.auto !== 'idade' ? '<span class="ft-auto no-print" data-auto-tag="' + esc(it.id) + '"></span>' : ''}</div>`;
      const v = d[it.id];
      switch (it.tipo) {
        case 'unica': case 'multi': case 'escala': {
          const multi = it.tipo === 'multi';
          const ops = it.ops;
          const conhecidos = ops.map(o => String(Array.isArray(o) ? o[0] : o));
          // valor antigo que não é uma das opções vai para "outro"
          let outro = d[it.id + '__outro'] || '';
          if (v) {
            // resposta antiga abreviada ("F", "casado") → a opção que começa assim, se só houver uma
            const nrm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
            const casar = p => { if (conhecidos.includes(p)) return p; const c = conhecidos.filter(o => nrm(o) === nrm(p) || (nrm(p).length >= 1 && nrm(o).startsWith(nrm(p)))); return c.length === 1 ? c[0] : p; };
            const partes = (multi ? String(v).split(SEP) : [String(v)]).map(p => casar(p.trim()));
            d[it.id] = partes.filter(p => conhecidos.includes(p)).join(SEP);
            const fora = partes.filter(p => p && !conhecidos.includes(p));
            if (fora.length && !outro) { outro = fora.join(SEP); d[it.id + '__outro'] = outro; }
          }
          return `<div class="ft-item">${rot}<div class="ft-ops">${chips(it.id, ops, multi, d[it.id])}</div>${it.outro || outro ? `<input class="ft-in ft-outro" data-id="${esc(it.id)}__outro" placeholder="${esc(it.outro && it.outro !== true ? it.outro : 'Outro / observação…')}" value="${esc(outro)}">` : ''}</div>`;
        }
        case 'pts': {
          const labels = it.ops.map(o => String(o[1]));
          let outro = d[it.id + '__outro'] || '';
          return `<div class="ft-item">${rot}<div class="ft-ops">${chips(it.id, it.ops, !!it.m, d[it.id], true)}</div>${it.outro || outro ? `<input class="ft-in ft-outro" data-id="${esc(it.id)}__outro" placeholder="${esc(it.outro && it.outro !== true ? it.outro : 'Descrever…')}" value="${esc(outro)}">` : ''}</div>`;
        }
        case 'medida3':
          return `<div class="ft-item">${rot}<div class="ft-med ft-med3">${[1, 2, 3].map(k => `<input class="ft-in" inputmode="decimal" data-id="${esc(it.id)}_${k}" value="${esc(d[it.id + '_' + k] || '')}" placeholder="${k}ª">`).join('')}<span>${esc(it.un || '')}</span><span class="ft-calc" data-calc="${esc(it.id)}">média —</span></div></div>`;
        case 'sn':
          return `<div class="ft-item">${rot}<div class="ft-ops">${chips(it.id + '_sn', it.ops || ['Sim', 'Não', 'Às vezes'], false, d[it.id + '_sn'])}</div><input class="ft-in ft-obs" data-id="${esc(it.id)}_obs" placeholder="Observação (opcional)" value="${esc(d[it.id + '_obs'] || '')}"></div>`;
        case 'grade':
          // extra: segunda linha de opções que aparece quando a resposta da linha é extra.quando (ex.: PS → tipo)
          return `<div class="ft-item">${rot}<table class="ft-grade${it.compacta ? ' compacta' : ''}">${it.linhas.map((l, i) => {
            const rid = it.id + '_' + i;
            const ex = it.extra ? `<div class="ft-ops ft-extra" data-extra-de="${esc(rid)}" data-quando="${esc(it.extra.quando)}" style="margin-top:6px${String(d[rid]) === it.extra.quando ? '' : ';display:none'}">${chips(rid + '_tipo', it.extra.ops, !!it.extra.multi, d[rid + '_tipo'])}</div>` : '';
            return `<tr><td>${esc(l)}</td><td><div class="ft-ops">${chips(rid, it.ops, false, d[rid], !!it.pontuado)}</div>${ex}</td></tr>`;
          }).join('')}</table></div>`;
        case 'longo':
          return `<div class="ft-item">${rot}<textarea class="ft-in" data-id="${esc(it.id)}" placeholder="${esc(it.ph || '')}">${esc(v || '')}</textarea></div>`;
        case 'medida':
          return `<div class="ft-item">${rot}<div class="ft-med"><input class="ft-in" inputmode="decimal" data-id="${esc(it.id)}" value="${esc(v || '')}" placeholder="${esc(it.ph || '')}"><span>${esc(it.un || '')}</span></div></div>`;
        case 'calc':
          return `<div class="ft-item">${rot}<span class="ft-calc" data-calc="${esc(it.id)}">—</span></div>`;
        default: // texto / auto
          return `<div class="ft-item">${rot}<input class="ft-in" data-id="${esc(it.id)}" ${it.id === campoNome ? `id="${esc(campoNome)}"` : ''} value="${esc(v || '')}" placeholder="${esc(it.ph || '')}"></div>`;
      }
    }

    // ---------- dados automáticos ----------
    const AUTO = {
      nome: () => cad.nome ? cad.nome.trim() : pacParam,
      nasc: () => paraBR(cad.nascimento),
      resp: () => cad.responsavel || '',
      contato: () => cad.contacto || '',
      queixa: () => cad.queixa || '',
      hoje: () => hojeBR(),
      aval: () => AVALIADORA
    };
    const campo = id => corpo.querySelector(`[data-id="${CSS_ESC(id)}"]`);
    function CSS_ESC(s) { return window.CSS && CSS.escape ? CSS.escape(s) : s.replace(/"/g, '\\"'); }
    let preencheu = false;
    ITENS.filter(it => it.auto && AUTO[it.auto]).forEach(it => {
      const el = campo(it.id);
      if (el && !String(el.value || '').trim()) {
        const v = AUTO[it.auto]();
        if (v) { el.value = v; const tag = corpo.querySelector(`[data-auto-tag="${CSS_ESC(it.id)}"]`); if (tag) tag.textContent = '✓ do cadastro'; if (it.auto !== 'hoje' && it.auto !== 'aval' && it.auto !== 'nome') preencheu = true; }
      }
    });
    if (cfg.depoisDeMontar) cfg.depoisDeMontar({ campo, d, corpo });

    // legado (texto da ficha antiga, para nada se perder)
    if (d._legado) {
      raiz.querySelector('#ftLegado').innerHTML = `<div class="ft-legado"><div class="ft-rot">📜 Registro anterior (texto da ficha antiga)</div><textarea class="ft-in" data-id="_legado" style="min-height:120px">${esc(d._legado)}</textarea><div style="font-size:12.5px;color:#6E6884;margin-top:4px" class="no-print">Este é o texto que estava na versão antiga desta ficha. Pode copiar o que quiser para os campos novos e apagar daqui.</div></div>`;
    }

    // ---------- coletar, calcular, salvar ----------
    function coletar() {
      const out = { _toque: 1 };
      raiz.querySelectorAll('[data-id]').forEach(el => {
        if (el.classList.contains('ft-chip')) {
          const id = el.dataset.id;
          if (!(id in out)) out[id] = '';
          if (el.classList.contains('on')) out[id] = out[id] ? out[id] + SEP + el.dataset.v : el.dataset.v;
        } else out[el.dataset.id] = el.value;
      });
      return out;
    }
    function pontos(dados, id) {
      const it = ITENS.find(x => x.id === id);
      if (!it) return 0;
      const pt = (ops, v) => { const o = ops.find(o => String(o[1]) === v); return o && typeof o[0] === 'number' ? o[0] : 0; };
      if (it.tipo === 'pts') return String(dados[id] || '').split(SEP).filter(Boolean).reduce((a, v) => a + pt(it.ops, v), 0);
      if (it.tipo === 'grade' && it.pontuado) return it.linhas.reduce((a, _, i) => a + pt(it.ops, String(dados[id + '_' + i] || '')), 0);
      return 0;
    }
    function respondido(dados, id) {
      const it = ITENS.find(x => x.id === id);
      if (!it) return false;
      if (it.tipo === 'grade') return it.linhas.some((_, i) => dados[id + '_' + i]);
      return !!String(dados[id] || '').trim();
    }
    const P = (dados, ids) => ids.reduce((a, id) => a + pontos(dados, id), 0);
    P.algum = (dados, ids) => ids.some(id => respondido(dados, id));
    function calcular(dados) {
      ITENS.filter(it => it.tipo === 'medida3').forEach(it => {
        const vs = [1, 2, 3].map(k => num(dados[it.id + '_' + k])).filter(v => v !== null);
        const m = vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null;
        dados[it.id] = m === null ? '' : String(Math.round(m * 10) / 10);
        const el = corpo.querySelector(`[data-calc="${CSS_ESC(it.id)}"]`); if (el) el.textContent = m === null ? 'média —' : 'média ' + String(Math.round(m * 10) / 10).replace('.', ',') + ' ' + (it.un || '');
      });
      ITENS.filter(it => it.tipo === 'calc').forEach(it => {
        let r = ''; try { r = it.f(dados, num, P) || ''; } catch (e) { }
        dados[it.id] = r;
        const el = corpo.querySelector(`[data-calc="${CSS_ESC(it.id)}"]`); if (el) el.textContent = r || '—';
      });
      ITENS.filter(it => it.auto === 'idade').forEach(it => {
        const nascIt = ITENS.find(x => x.auto === 'nasc'); const dataIt = ITENS.find(x => x.auto === 'hoje');
        const v = idade(nascIt ? dados[nascIt.id] : '', dataIt ? dados[dataIt.id] : '');
        const el = campo(it.id); if (el && v && el.dataset.manual !== '1') { el.value = v; dados[it.id] = v; }
      });
    }
    const status = raiz.querySelector('#ftStatus');
    let tStatus;
    function temConteudo(dados) {
      const autos = new Set(ITENS.filter(it => it.auto || it.tipo === 'calc').map(it => it.id));
      return Object.keys(dados).some(k => k !== '_toque' && !autos.has(k) && String(dados[k] || '').trim());
    }
    function salvar(forcar) {
      const dados = coletar();
      calcular(dados);
      if (!forcar && localStorage.getItem(KEY) === null && !temConteudo(dados)) return;
      dados.salvoEm = new Date().toISOString();
      try {
        localStorage.setItem(KEY, JSON.stringify(dados));
        registrarHistorico(dados);
        status.textContent = '💾 Salvo automaticamente';
        clearTimeout(tStatus); tStatus = setTimeout(() => status.textContent = '💾 Salvamento automático ativo', 1800);
      } catch (e) { status.style.color = '#7A2929'; status.textContent = '⚠️ Não foi possível salvar (armazenamento cheio).'; }
    }
    function registrarHistorico(dados) {
      if (!pacParam || !cfg.historico) return;
      const ch = 'historico_' + pacParam.toLowerCase();
      const hist = (lerJSON(localStorage.getItem(ch)) || []).filter(Boolean);
      const dataIt = ITENS.find(x => x.auto === 'hoje');
      const dt = (dataIt && /\d{1,2}\/\d{1,2}\/\d{4}/.test(dados[dataIt.id] || '')) ? dados[dataIt.id].match(/\d{1,2}\/\d{1,2}\/\d{4}/)[0] : hojeBR();
      let res = ''; try { res = cfg.historico.resumo ? cfg.historico.resumo(dados) : ''; } catch (e) { }
      res = res || 'Ficha preenchida';
      const ex = hist.find(h => h.jogo === cfg.historico.titulo && h.data === dt);
      if (ex) ex.pontuacao = res; else hist.push({ jogo: cfg.historico.titulo, sessao: hist.length + 1, pontuacao: res, data: dt });
      localStorage.setItem(ch, JSON.stringify(hist));
    }

    let deb;
    raiz.addEventListener('click', e => {
      const c = e.target.closest('.ft-chip');
      if (!c) return;
      if (c.dataset.multi) c.classList.toggle('on');
      else {
        const estava = c.classList.contains('on');
        raiz.querySelectorAll(`.ft-chip[data-id="${CSS_ESC(c.dataset.id)}"]`).forEach(x => x.classList.remove('on'));
        if (!estava) c.classList.add('on');
      }
      const ex = corpo.querySelector(`.ft-extra[data-extra-de="${CSS_ESC(c.dataset.id)}"]`);
      if (ex) ex.style.display = (c.classList.contains('on') && c.dataset.v === ex.dataset.quando) ? '' : 'none';
      salvar(true);
    });
    raiz.addEventListener('input', e => {
      if (e.target.dataset && ITENS.some(it => it.auto === 'idade' && it.id === e.target.dataset.id)) e.target.dataset.manual = '1';
      clearTimeout(deb); deb = setTimeout(() => salvar(e.target.id !== campoNome), 400);
    });
    raiz.querySelector('#ftLimpar').onclick = () => {
      if (!confirm('Apagar tudo o que foi preenchido nesta ficha?')) return;
      localStorage.removeItem(KEY); location.reload();
    };
    const gerar = raiz.querySelector('#ftGerar');
    if (gerar) gerar.onclick = () => {
      const dados = coletar(); calcular(dados);
      const el = campo(cfg.conclusao);
      const txt = textoResumo(dados);
      if (el.value.trim() && !confirm('Substituir o texto que já está na conclusão?')) return;
      el.value = txt; el.style.minHeight = '160px'; salvar(true);
    };
    function textoResumo(dados) {
      const linhas = [];
      cfg.secoes.forEach(sec => {
        if (sec.semResumo) return;
        const partes = [];
        sec.itens.forEach(it => {
          if (it.sub || it.auto || it.id === cfg.conclusao) return;
          let v = '';
          if (it.tipo === 'sn') { v = dados[it.id + '_sn'] || ''; if (dados[it.id + '_obs']) v += (v ? ' (' : '') + dados[it.id + '_obs'] + (v ? ')' : ''); }
          else if (it.tipo === 'grade') v = it.linhas.map((l, i) => { const r = dados[it.id + '_' + i]; return r && !NEGATIVO.test(r) ? `${l}: ${r}` : ''; }).filter(Boolean).join(', ');
          else if (it.tipo === 'medida3') { v = dados[it.id] ? dados[it.id] + ' ' + (it.un || '') + ' (média)' : ''; }
          else if (it.tipo === 'escala') { const o = it.ops.find(o => String(o[0]) === String(dados[it.id])); v = o ? `${o[0]} (${o[1]})` : ''; }
          else { v = dados[it.id] || ''; if (it.tipo === 'medida' && v) v += ' ' + (it.un || ''); }
          const outro = dados[it.id + '__outro'];
          if (outro) v = v ? v + SEP + outro : outro;
          if (String(v).trim()) partes.push(`${it.curto || it.rot.replace(/[?:]$/, '')}: ${String(v).replace(/; /g, ', ').trim()}`);
        });
        if (partes.length) linhas.push(`${sec.t.replace(/^\d+\.\s*/, '')} – ${partes.join('; ')}.`);
      });
      return linhas.join('\n');
    }

    // ficha aberta sem paciente: avisa e oferece ligar a um paciente (ou cadastrar na hora)
    if (!pacParam) {
      const cadastrados = ((lerJSON(localStorage.getItem('fonotech_pacientes')) || []).filter(p => p && p.nome)).map(p => p.nome.trim()).sort((a, b) => a.localeCompare(b, 'pt-BR'));
      const av = document.createElement('div');
      av.className = 'no-print';
      av.style.cssText = 'background:#FFF4E5;border:2px solid #F4B79B;border-radius:14px;padding:12px 14px;margin-bottom:16px;font-size:15px';
      av.innerHTML = `<b>⚠️ Esta ficha ainda não está ligada a um paciente.</b><br><span style="font-size:14px;color:#6E6884">Sem isso ela não aparece em Pacientes. Escolha o paciente ou cadastre o nome digitado.</span>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
          ${cadastrados.length ? `<select id="ftLigar" class="ft-in" style="flex:1;min-width:200px;width:auto"><option value="">Escolher paciente cadastrado…</option>${cadastrados.map(n => `<option>${esc(n)}</option>`).join('')}</select>` : ''}
          <button type="button" class="ft-btn" id="ftCadastrar" style="background:#CDEFE0">➕ Cadastrar o nome digitado</button>
        </div>`;
      raiz.querySelector('#ftDoc').insertBefore(av, raiz.querySelector('#ftCorpo'));
      const ligar = nome => {
        nome = String(nome || '').trim().replace(/\s+/g, ' ');
        if (!nome) return;
        const lista = (lerJSON(localStorage.getItem('fonotech_pacientes')) || []).filter(p => p && p.nome);
        let p = lista.find(x => x.nome.trim().toLowerCase() === nome.toLowerCase());
        if (!p) {
          const nascIt = ITENS.find(x => x.auto === 'nasc'); const nv = nascIt ? (campo(nascIt.id) || {}).value || '' : '';
          const m = String(nv).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
          p = { nome, nascimento: m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : '', responsavel: '', contacto: '', queixa: '' };
          lista.push(p); localStorage.setItem('fonotech_pacientes', JSON.stringify(lista));
        }
        const dados = coletar(); calcular(dados);
        const destino = cfg.base + '__' + p.nome.trim().toLowerCase();
        if (temConteudo(dados)) {
          if (localStorage.getItem(destino) !== null && !confirm(`${p.nome} já tem esta ficha salva. Substituir pela que está na tela?`)) return;
          dados[campoNome] = p.nome.trim(); dados.salvoEm = new Date().toISOString();
          localStorage.setItem(destino, JSON.stringify(dados));
        }
        localStorage.removeItem(cfg.base);
        const u = new URL(location.href); u.searchParams.set('paciente', p.nome.trim());
        location.replace(u.pathname + u.search);
      };
      const sel = av.querySelector('#ftLigar'); if (sel) sel.onchange = () => sel.value && ligar(sel.value);
      av.querySelector('#ftCadastrar').onclick = () => {
        const el = campo(campoNome); const n = el ? el.value.trim() : '';
        if (!n) { alert('Digite o nome do paciente no campo "' + ((ITENS.find(x => x.id === campoNome) || {}).rot || 'Nome') + '" e toque de novo.'); if (el) el.focus(); return; }
        ligar(n);
      };
    }

    // primeiro cálculo; grava se trouxe dados novos do cadastro em ficha já existente
    const inicial = coletar(); calcular(inicial);
    if (localStorage.getItem(KEY) !== null && (preencheu || (cfg.converter && !lerJSON(localStorage.getItem(KEY))._toque))) salvar(true);
    return { salvar, coletar };
  }

  // utilitário para as conversões: HTML antigo → texto
  function htmlParaTexto(h) {
    const div = document.createElement('div');
    div.innerHTML = String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p|li)>/gi, '\n');
    return div.textContent.replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  // Fichas antigas das avaliações (texto livre: { aval_nome, v:[nome, data, campo3, seção1..4] })
  const PADROES_ANTIGOS = ['ABFW / PROC / Prova Fonológica', 'Análise de amostra de fala gravada (SSI-4 / ABrate)', 'Habitual de lábios, língua e mandíbula', 'Via oral exclusiva / SNE / GTT'];
  function converterAvaliacao(titulos, idCampo3, rotulo3) {
    return d => {
      if (!d || !Array.isArray(d.v)) return null;
      const v = d.v;
      const out = { nome: d.aval_nome || v[0] || '', data: v[1] || '' };
      const blocos = [];
      const c3 = String(v[2] || '').trim();
      if (c3 && !PADROES_ANTIGOS.includes(c3)) { if (idCampo3) out[idCampo3] = c3; else blocos.push((rotulo3 || 'Dado') + ': ' + c3); }
      for (let i = 3; i < v.length; i++) {
        const t = htmlParaTexto(v[i]);
        if (!t || (/\.\.\.$/.test(t) && t.length < 160)) continue; // texto de exemplo que já vinha na ficha
        blocos.push((titulos[i - 3] ? titulos[i - 3] + '\n' : '') + t);
      }
      return { dados: out, legado: blocos.join('\n\n') };
    };
  }
  return { montar, htmlParaTexto, idade, converterAvaliacao };
})();
