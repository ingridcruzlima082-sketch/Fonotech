// FonoTech: uma ficha por paciente (anamnese e protocolos).
// Antes, cada formulário guardava tudo numa chave só, e preencher para um
// paciente novo apagava o anterior. Agora a chave leva o nome do paciente:
//   "<chave_do_formulario>__<nome do paciente>"
// Fichas antigas (sem paciente) que já têm o nome preenchido são movidas
// automaticamente para a ficha desse paciente.
window.FonoFicha = (function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lerJSON = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  const pacientes = () => (lerJSON(localStorage.getItem('fonotech_pacientes')) || []).map(p => p && p.nome && p.nome.trim()).filter(Boolean);
  const nomeCadastrado = n => { n = String(n || '').trim(); return pacientes().find(p => p.toLowerCase() === n.toLowerCase()) || n; };

  // valor do campo "nome" dentro dos dados salvos
  function nomeNosDados(dados, campoNome) {
    if (!dados) return '';
    if (dados[campoNome] !== undefined) return String(dados[campoNome] || '').trim();
    const el = document.getElementById(campoNome);
    if (!el) return '';
    const idx = [...document.querySelectorAll('.salvavel')].indexOf(el);
    return idx >= 0 ? String(dados['input_' + idx] || '').trim() : '';
  }

  function chave(cfg) {
    const base = cfg.base, campoNome = cfg.campoNome;
    const pref = base + '__';
    const url = new URL(location.href);
    const paciente = nomeCadastrado(url.searchParams.get('paciente') || '');

    // 1) ficha antiga sem paciente, com nome preenchido → vai para a ficha do paciente
    const avulsaTxt = localStorage.getItem(base);
    const avulsa = lerJSON(avulsaTxt);
    if (avulsa) {
      const n = nomeCadastrado(nomeNosDados(avulsa, campoNome));
      if (n && localStorage.getItem(pref + n.toLowerCase()) === null) {
        localStorage.setItem(pref + n.toLowerCase(), avulsaTxt);
        localStorage.removeItem(base);
      }
    }
    const temAvulsa = localStorage.getItem(base) !== null;
    const key = paciente ? pref + paciente.toLowerCase() : base;

    // 2) fichas já salvas deste formulário
    const salvas = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(pref)) {
        const d = lerJSON(localStorage.getItem(k));
        salvas.push(nomeCadastrado(nomeNosDados(d, campoNome)) || nomeCadastrado(k.slice(pref.length)));
      }
    }
    salvas.sort((a, b) => a.localeCompare(b, 'pt-BR'));

    // 3) barra do paciente no topo
    const barra = document.createElement('div');
    barra.className = 'no-print';
    barra.style.cssText = 'max-width:1000px;margin:16px auto 0;background:#FFFFFF;border:2px solid #BFE3D2;border-radius:14px;padding:12px 16px;font-family:inherit;color:#4A4063';
    const ir = n => { const u = new URL(location.href); if (n) u.searchParams.set('paciente', n); else u.searchParams.delete('paciente'); return u.pathname.split('/').pop() + u.search; };
    barra.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
        <strong>👤 Paciente:</strong>
        <input id="fichaPaciente" list="fichaPacLista" autocomplete="off" placeholder="Escolha ou digite o paciente" value="${esc(paciente)}" style="padding:8px 10px;border-radius:10px;border:1.5px solid #BFE3D2;font-size:15px;min-width:230px">
        <datalist id="fichaPacLista">${pacientes().map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>
        <button type="button" id="fichaAbrir" style="padding:8px 14px;border:0;border-radius:10px;background:#E8D5F5;color:#4A4063;font-weight:700;cursor:pointer">Abrir ficha</button>
        ${paciente ? `<a href="${esc(ir(''))}" style="font-size:13px;color:#4A4063">trocar / ficha avulsa</a>` : ''}
      </div>
      ${paciente
        ? `<div style="margin-top:8px;font-size:14px">✅ Você está na ficha de <strong>${esc(paciente)}</strong>. Tudo o que preencher fica salvo só para este paciente.</div>`
        : cfg.semAviso ? '' : `<div style="margin-top:8px;font-size:14px;background:#F9E5DC;border-radius:8px;padding:8px 10px">⚠️ <strong>Escolha o paciente e clique em "Abrir ficha"</strong> antes de preencher. Sem paciente, esta é uma ficha avulsa: ela é substituída na próxima vez que alguém preencher sem paciente.</div>`}
      ${paciente && temAvulsa
        ? `<div style="margin-top:8px;font-size:14px">Existe uma <strong>ficha avulsa</strong> (preenchida sem paciente). <button type="button" id="fichaVincular" style="padding:5px 10px;border:1px solid #CBB3E6;border-radius:8px;background:#FFFFFF;color:#4A4063;cursor:pointer;font-weight:700">Trazer a ficha avulsa para ${esc(paciente)}</button></div>`
        : ''}
      ${salvas.length
        ? `<div style="margin-top:8px;font-size:13px">Fichas salvas: ${salvas.map(n => `<a href="${esc(ir(n))}" style="display:inline-block;margin:2px 4px 2px 0;padding:3px 10px;border-radius:999px;background:${n.toLowerCase() === paciente.toLowerCase() ? '#C9AEE6;color:#4A4063;font-weight:700' : '#E8D5F5;color:#4A4063'};text-decoration:none">${esc(n)}</a>`).join('')}</div>`
        : ''}`;
    document.body.insertBefore(barra, document.body.firstChild);

    const abrir = () => {
      const n = nomeCadastrado(barra.querySelector('#fichaPaciente').value);
      if (!n) { alert('Escolha ou digite o nome do paciente.'); return; }
      location.href = ir(n);
    };
    barra.querySelector('#fichaAbrir').onclick = abrir;
    barra.querySelector('#fichaPaciente').addEventListener('keydown', e => { if (e.key === 'Enter') abrir(); });
    const vinc = barra.querySelector('#fichaVincular');
    if (vinc) vinc.onclick = () => {
      if (localStorage.getItem(key) !== null && !confirm(`${paciente} já tem uma ficha salva. Substituir pela ficha avulsa?`)) return;
      localStorage.setItem(key, localStorage.getItem(base));
      localStorage.removeItem(base);
      location.reload();
    };

    // 4) ficha nova de um paciente: preenche o nome automaticamente
    if (paciente) {
      addEventListener('load', () => setTimeout(() => {
        const el = document.getElementById(campoNome);
        if (el && !String(el.value || '').trim()) {
          el.value = paciente;
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, 50));
    }
    return key;
  }

  return { chave };
})();
