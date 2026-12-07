// FonoTech: registro das sessões (frequência + anotações de evolução).
// Fica em "sessoes_<nome do paciente>":
//   [{ id, data: "aaaa-mm-dd", presenca, feito, resposta, conduta, criadoEm }]
window.FonoSessoes = (function () {
  const PRESENCA = {
    presente: '✅ Presente',
    falta: '❌ Falta',
    justificada: '🟡 Falta justificada',
    desmarcada: '⚪ Desmarcada pela terapeuta'
  };
  const chave = n => 'sessoes_' + String(n || '').trim().toLowerCase();
  function ler(nome) {
    try { const l = JSON.parse(localStorage.getItem(chave(nome))); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function gravar(nome, lista) {
    lista.sort((a, b) => a.data.localeCompare(b.data) || String(a.criadoEm).localeCompare(String(b.criadoEm)));
    localStorage.setItem(chave(nome), JSON.stringify(lista));
  }
  function salvar(nome, sessao) {
    const lista = ler(nome);
    if (sessao.id) {
      const i = lista.findIndex(s => s.id === sessao.id);
      if (i >= 0) lista[i] = { ...lista[i], ...sessao }; else lista.push(sessao);
    } else {
      lista.push({ ...sessao, id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), criadoEm: new Date().toISOString() });
    }
    gravar(nome, lista);
  }
  function remover(nome, id) { gravar(nome, ler(nome).filter(s => s.id !== id)); }
  const br = iso => { const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : iso; };
  function noPeriodo(lista, de, ate) { return lista.filter(s => (!de || s.data >= de) && (!ate || s.data <= ate)); }
  function frequencia(lista) {
    const presentes = lista.filter(s => s.presenca === 'presente').length;
    const faltas = lista.filter(s => s.presenca === 'falta').length;
    const justificadas = lista.filter(s => s.presenca === 'justificada').length;
    const desmarcadas = lista.filter(s => s.presenca === 'desmarcada').length;
    const base = presentes + faltas + justificadas; // desmarcadas pela terapeuta não contam contra o paciente
    return { presentes, faltas, justificadas, desmarcadas, total: lista.length, pct: base ? Math.round(presentes / base * 100) : null };
  }
  return { PRESENCA, ler, salvar, remover, br, noPeriodo, frequencia };
})();
