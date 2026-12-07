// FonoTech: paciente em atendimento.
// Quando você abre a Ficha do Paciente, o nome fica guardado nesta aba
// e é preenchido automaticamente nos jogos, avaliações e documentos.
(function () {
  if (window.FonoAtual) return;
  const CHAVE = 'fonotech_paciente_atual';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = window.FonoAtual = {
    get() { try { return sessionStorage.getItem(CHAVE) || ''; } catch (e) { return ''; } },
    set(n) { try { n ? sessionStorage.setItem(CHAVE, n) : sessionStorage.removeItem(CHAVE); } catch (e) { } }
  };
  // campos de nome do paciente usados nas telas do FonoTech
  const SELETOR = 'input[id^="nomePaciente"], input#pacienteJogo, input#p1, input#pn, input[id="nomePacienteABFW"], input[id^="nomePac"]';

  function preencher() {
    const n = F.get();
    if (!n) return;
    document.querySelectorAll(SELETOR).forEach(el => {
      if (!String(el.value || '').trim()) {
        el.value = n;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  }

  function selo() {
    const n = F.get();
    if (!n || /paciente\.html$/.test(location.pathname) || document.getElementById('seloPaciente')) return;
    const a = document.createElement('div');
    a.id = 'seloPaciente';
    a.className = 'no-print';
    a.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:50;background:#E8D5F5;color:#4A4063;border-radius:999px;padding:8px 8px 8px 14px;font:600 14px/1.2 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.2);display:flex;align-items:center;gap:8px';
    a.innerHTML = `<a href="paciente.html?paciente=${encodeURIComponent(n)}" style="color:#4A4063;text-decoration:none">👤 ${esc(n)}</a><button type="button" title="Encerrar atendimento" style="border:0;background:#F7F1FA;color:#4A4063;border-radius:999px;width:24px;height:24px;cursor:pointer;font-weight:700">✕</button>`;
    a.querySelector('button').onclick = () => { if (confirm('Encerrar o atendimento de ' + n + ' nesta aba?')) { F.set(''); a.remove(); } };
    document.body.appendChild(a);
  }

  const go = () => { preencher(); selo(); setTimeout(preencher, 120); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
