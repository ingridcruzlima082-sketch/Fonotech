// FonoTech: salva o desempenho dos jogos no histórico do paciente.
// Grava nos dois lugares que o sistema já usa:
//  - "historico_<nome>"          → aparece em Relatórios
//  - "fonotech_historico_jogos"  → aparece em Evoluções
window.FonoHist = {
  ler(chave) {
    try { return JSON.parse(localStorage.getItem(chave)) || []; } catch (e) { return []; }
  },
  pacientes() {
    return this.ler('fonotech_pacientes').map(p => p && p.nome).filter(Boolean);
  },
  // Lista de pacientes cadastrados para o campo de nome (pode também digitar)
  datalist(id) {
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    return `<datalist id="${id}">${this.pacientes().map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>`;
  },
  // Usa o nome exatamente como está no cadastro, se existir
  nomeCadastrado(nome) {
    nome = String(nome || '').trim();
    const achou = this.pacientes().find(n => n.trim().toLowerCase() === nome.toLowerCase());
    return achou || nome;
  },
  salvar(nome, atividade, desempenho) {
    nome = this.nomeCadastrado(nome);
    if (!nome) return { ok: false, msg: 'Informe o nome do paciente antes de salvar.' };
    const data = new Date().toLocaleDateString('pt-BR');
    try {
      const chave = 'historico_' + nome.toLowerCase();
      const hist = this.ler(chave);
      hist.push({ jogo: atividade, sessao: hist.length + 1, pontuacao: desempenho, data });
      localStorage.setItem(chave, JSON.stringify(hist));

      const geral = this.ler('fonotech_historico_jogos');
      geral.push({ paciente: nome, atividade, desempenho, data });
      localStorage.setItem('fonotech_historico_jogos', JSON.stringify(geral));
    } catch (e) {
      return { ok: false, msg: 'Não foi possível salvar neste aparelho.' };
    }
    const cad = this.pacientes().some(n => n === nome);
    return { ok: true, msg: `Salvo no histórico de ${nome}.` + (cad ? '' : ' (Atenção: esse nome não está no cadastro de pacientes.)') };
  }
};
