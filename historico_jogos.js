// FonoTech: salva o desempenho dos jogos no histórico do paciente.
// Grava nos dois lugares que o sistema já usa:
//  - "historico_<nome>"          → aparece em Relatórios
//  - "fonotech_historico_jogos"  → aparece em Evoluções
(function () {
  if (window.FonoHist && window.FonoHist.iniciar) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hoje = () => new Date().toLocaleDateString('pt-BR');
  const setOriginal = Storage.prototype.setItem;

  const F = window.FonoHist = {
    _interno: false,
    ler(chave) {
      try { return JSON.parse(localStorage.getItem(chave)) || []; } catch (e) { return []; }
    },
    gravar(chave, valor) {
      F._interno = true;
      try { setOriginal.call(localStorage, chave, JSON.stringify(valor)); } finally { F._interno = false; }
    },
    pacientes() {
      return F.ler('fonotech_pacientes').map(p => p && p.nome).filter(Boolean);
    },
    // Lista de pacientes cadastrados para o campo de nome (pode também digitar)
    datalist(id) {
      return `<datalist id="${id}">${F.pacientes().map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>`;
    },
    // Usa o nome exatamente como está no cadastro, se existir
    nomeCadastrado(nome) {
      nome = String(nome || '').trim();
      const achou = F.pacientes().find(n => n.trim().toLowerCase() === nome.toLowerCase());
      return achou || nome;
    },
    salvar(nome, atividade, desempenho) {
      nome = F.nomeCadastrado(nome);
      if (!nome) return { ok: false, msg: 'Informe o nome do paciente antes de salvar.' };
      try {
        const chave = 'historico_' + nome.toLowerCase();
        const hist = F.ler(chave);
        hist.push({ jogo: atividade, sessao: hist.length + 1, pontuacao: desempenho, data: hoje() });
        F.gravar(chave, hist);
        const geral = F.ler('fonotech_historico_jogos');
        geral.push({ paciente: nome, atividade, desempenho, data: hoje() });
        F.gravar('fonotech_historico_jogos', geral);
      } catch (e) {
        return { ok: false, msg: 'Não foi possível salvar neste aparelho.' };
      }
      const cad = F.pacientes().some(n => n === nome);
      return { ok: true, msg: `Salvo no histórico de ${nome}.` + (cad ? '' : ' (Atenção: esse nome não está no cadastro de pacientes.)') };
    },

    // ---------- Sessão de jogo: conta acertos e erros ----------
    // iniciar(nomeDoJogo, paciente) no começo;
    // tentar(item, acertou) a cada resposta (vale a 1ª tentativa de cada item);
    // item(item, acertou) para marcar o resultado final de um item;
    // concluir() no fim: salva e devolve um aviso em HTML para mostrar na tela.
    _s: null,
    iniciar(jogo, paciente) {
      F._s = { jogo, paciente: String(paciente || '').trim(), itens: new Map(), errosTent: 0, salvo: false, inicio: Date.now(), extras: {} };
    },
    tentar(item, ok) {
      const s = F._s; if (!s) return;
      item = String(item);
      if (!s.itens.has(item)) s.itens.set(item, !!ok);
      if (!ok) s.errosTent++;
    },
    item(item, ok) {
      const s = F._s; if (!s) return;
      s.itens.set(String(item), !!ok);
    },
    minutos() {
      return F._s ? Math.max(1, Math.round((Date.now() - F._s.inicio) / 60000)) : 0;
    },
    resumo(extra) {
      const s = F._s; if (!s) return '';
      const total = s.itens.size;
      const ac = [...s.itens.values()].filter(Boolean).length;
      const err = [...s.itens.entries()].filter(([, v]) => !v).map(([k]) => k);
      let t = total ? `${ac}/${total} acertos de primeira (${Math.round(ac / total * 100)}%)` : 'Sessão realizada';
      if (s.errosTent) t += ` · ${s.errosTent} tentativa(s) errada(s)`;
      if (err.length) t += ` · Itens com erro: ${err.slice(0, 20).join(', ')}${err.length > 20 ? '…' : ''}`;
      if (extra) t += ' · ' + extra;
      return t;
    },
    concluir(extra, textoPronto) {
      const s = F._s;
      if (!s) return '';
      if (s.salvo) return '';
      const desempenho = textoPronto || F.resumo(extra);
      const r = F.salvar(s.paciente, s.jogo, desempenho);
      s.salvo = r.ok;
      return `<div style="margin:16px auto 0;max-width:560px;padding:12px 16px;border-radius:12px;background:${r.ok ? '#CDD98D' : '#ffd5c8'};color:#4A4063;font-weight:600;text-align:left">${r.ok ? '💾 ' : '⚠️ '}${esc(r.msg)}<br><span style="font-weight:400;font-size:14px">${esc(desempenho)}</span></div>`;
    },
    // Botão "Encerrar e salvar" para atividades sem pontuação automática
    botaoSalvar(onde, montarTexto, rotulo) {
      const box = document.createElement('div');
      box.style.cssText = 'margin-top:18px;text-align:center';
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = rotulo || '💾 Encerrar e salvar no histórico';
      b.style.cssText = 'padding:12px 22px;border:0;border-radius:12px;background:#E8D5F5;color:#4A4063;font-weight:700;font-size:15px;cursor:pointer';
      const msg = document.createElement('div');
      b.onclick = () => {
        if (F._s && F._s.salvo) { if (!confirm('Esta sessão já foi salva. Salvar de novo?')) return; F._s.salvo = false; }
        msg.innerHTML = F.concluir(null, montarTexto ? montarTexto() : null);
      };
      box.appendChild(b); box.appendChild(msg);
      (typeof onde === 'string' ? document.getElementById(onde) : onde).appendChild(box);
    }
  };

  // Jogos antigos que gravam só em "historico_<nome>" passam a aparecer
  // também em Evoluções ("fonotech_historico_jogos").
  Storage.prototype.setItem = function (k, v) {
    let novos = [];
    if (this === localStorage && !F._interno && typeof k === 'string' && k.startsWith('historico_')) {
      const antes = F.ler(k);
      let depois = null;
      try { depois = JSON.parse(v); } catch (e) { }
      if (Array.isArray(depois) && depois.length > antes.length) novos = depois.slice(antes.length).filter(e => e && e.jogo);
    }
    setOriginal.call(this, k, v);
    if (novos.length) {
      let nome = F.nomeCadastrado(k.slice('historico_'.length));
      if (nome === nome.toLowerCase()) nome = nome.replace(/(^|\s)\S/g, c => c.toUpperCase());
      const geral = F.ler('fonotech_historico_jogos');
      novos.forEach(e => geral.push({ paciente: nome, atividade: e.jogo, desempenho: e.pontuacao || '', data: e.data || hoje() }));
      F.gravar('fonotech_historico_jogos', geral);
    }
  };

  // Campo do paciente: mostra a lista de pacientes cadastrados
  document.addEventListener('DOMContentLoaded', () => {
    const campos = document.querySelectorAll('input[id^="nomePaciente"], input#pacienteJogo');
    if (!campos.length || !F.pacientes().length) return;
    const dl = document.createElement('div');
    dl.innerHTML = F.datalist('fonoPacientesLista');
    document.body.appendChild(dl);
    campos.forEach(c => { c.setAttribute('list', 'fonoPacientesLista'); c.setAttribute('autocomplete', 'off'); if (/^Digite|^Nome completo/.test(c.placeholder)) c.placeholder = 'Escolha ou digite o paciente'; });
  });
})();
