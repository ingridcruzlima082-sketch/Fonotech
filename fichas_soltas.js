// FonoTech: fichas que não estão ligadas a um paciente cadastrado.
// Acontece quando a ficha é preenchida sem escolher o paciente antes: ela fica
// guardada com o nome digitado, mas esse nome não está no cadastro, então não
// aparece em Pacientes. Aqui elas são encontradas e podem ser cadastradas.
window.FonoSoltas = (function () {
  const FICHAS = [
    ['anamnese_linguagem_infantil_dados', 'Anamnese de Linguagem Infantil', 'campo_nome', ['campo_nasc']],
    ['anamnese_adulto_dados', 'Anamnese – Adulto', 'ad_nome', ['s0_b0_i1']],
    ['ficha_mbgr_simplificado_v1', 'MBGR – Exame', 'nome', ['nasc', 'mbgr_nasc']],
    ['ficha_mbgr_historia', 'MBGR – História clínica', 'nome', ['nasc']],
    ['ficha_abfw_vocabulario_dados_v4', 'ABFW Vocabulário', 'abfw_nome', ['abfw_nasc']],
    ['ficha_proc_hage_zorzi', 'PROC Detalhado', 'p_nome', ['p_nasc']],
    ['ficha_avaliacao_linguagem', 'Avaliação de Linguagem', 'nome', ['nasc']],
    ['ficha_avaliacao_voz', 'Avaliação Vocal', 'nome', ['nasc']],
    ['ficha_avaliacao_gagueira', 'Fluência e Gagueira', 'nome', ['nasc']],
    ['ficha_avaliacao_mo', 'Motricidade Orofacial', 'nome', ['nasc']],
    ['ficha_avaliacao_disfagia', 'Disfagia', 'nome', ['nasc']],
    ['ficha_avaliacao_afasia', 'Afasias', 'nome', ['nasc']]
  ];
  const lerJSON = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  const cadastro = () => (lerJSON(localStorage.getItem('fonotech_pacientes')) || []).filter(p => p && p.nome);
  const cadastrado = n => cadastro().some(p => p.nome.trim().toLowerCase() === String(n || '').trim().toLowerCase());
  const titulo = n => String(n || '').trim().replace(/\s+/g, ' ').replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());

  function nomeDe(d, campo) {
    if (!d) return '';
    for (const k of [campo, 'nome', 'aval_nome', 'p_nome', 'campo_nome', 'ad_nome', 'abfw_nome', 'mbgr_nome', 'input_0']) {
      const v = d[k]; if (typeof v === 'string' && v.trim() && !/<|>/.test(v)) return v.trim();
    }
    return '';
  }
  function nascDe(d, campos) {
    if (!d) return '';
    for (const k of [...campos, 'nasc', 'input_1']) {
      const v = String(d[k] || '').trim();
      let m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      m = v.match(/^(\d{4})-(\d{2})-(\d{2})$/); if (m) return v;
    }
    return '';
  }
  function dataDe(d) {
    const s = d && d.salvoEm; if (s) { const x = new Date(s); if (!isNaN(x)) return x.toLocaleDateString('pt-BR'); }
    for (const k of ['data', 'dataAtual', 'p_data', 'abfw_data', 'mbgr_data', 'input_3']) { const v = d && d[k]; if (typeof v === 'string' && /\d{1,2}\/\d{1,2}\/\d{4}/.test(v)) return v.match(/\d{1,2}\/\d{1,2}\/\d{4}/)[0]; }
    return '';
  }

  // Lista de pessoas com fichas e sem cadastro: [{ nome, nasc, fichas: [{ chave, base, ficha, data, avulsa }] }]
  function encontrar() {
    const porNome = {};
    const add = (nome, item, nasc) => {
      const k = nome ? nome.toLowerCase() : '(sem nome)';
      const g = porNome[k] = porNome[k] || { nome: nome ? titulo(nome) : '', nasc: '', fichas: [] };
      g.fichas.push(item); if (nasc && !g.nasc) g.nasc = nasc;
    };
    FICHAS.forEach(([base, ficha, campo, nascs]) => {
      // ficha sem paciente (preenchida sem escolher o paciente)
      const av = lerJSON(localStorage.getItem(base));
      if (av && Object.keys(av).some(k => k !== '_toque' && k !== 'salvoEm' && String(av[k] || '').trim())) {
        const n = nomeDe(av, campo);
        if (!n || !cadastrado(n)) add(n, { chave: base, base, ficha, data: dataDe(av), avulsa: true }, nascDe(av, nascs));
      }
      // fichas guardadas com um nome que não está no cadastro
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(base + '__')) continue;
        const sufixo = k.slice(base.length + 2);
        const d = lerJSON(localStorage.getItem(k));
        const n = nomeDe(d, campo) || sufixo;
        if (cadastrado(sufixo) || cadastrado(n) || cadastrado(sufixo.replace(/ \(\d{2}-\d{2}-\d{4}\)$/, ''))) continue;
        add(n, { chave: k, base, ficha, data: dataDe(d), avulsa: false }, nascDe(d, nascs));
      }
    });
    return Object.values(porNome).sort((a, b) => (a.nome || 'zzz').localeCompare(b.nome || 'zzz', 'pt-BR'));
  }

  // Cadastra o paciente (se ainda não existir) e liga as fichas a ele
  function cadastrar(nome, fichas, nasc) {
    nome = titulo(nome);
    if (!nome) return false;
    const lista = cadastro();
    if (!lista.some(p => p.nome.trim().toLowerCase() === nome.toLowerCase()))
      lista.push({ nome, nascimento: nasc || '', responsavel: '', contacto: '', queixa: '' });
    localStorage.setItem('fonotech_pacientes', JSON.stringify(lista));
    const alvo = lista.find(p => p.nome.trim().toLowerCase() === nome.toLowerCase()).nome.trim().toLowerCase();
    (fichas || []).forEach(f => {
      const destino = f.base + '__' + alvo;
      if (f.chave === destino) return;
      const txt = localStorage.getItem(f.chave);
      if (txt === null) return;
      // se o paciente já tem essa ficha, guarda a outra sem apagar nada
      const livre = localStorage.getItem(destino) === null ? destino : destino + ' (' + new Date().toLocaleDateString('pt-BR').replace(/\//g, '-') + ')';
      localStorage.setItem(livre, txt);
      localStorage.removeItem(f.chave);
    });
    return lista.find(p => p.nome.trim().toLowerCase() === nome.toLowerCase()).nome.trim();
  }
  // Cadastra sozinho quem tem nome nas fichas; devolve os nomes cadastrados
  function automatico() {
    const novos = [];
    encontrar().filter(g => g.nome).forEach(g => {
      const ja = cadastrado(g.nome);
      const n = cadastrar(g.nome, g.fichas, g.nasc);
      if (n && !ja) novos.push(n);
    });
    return novos;
  }
  // Fichas preenchidas de um paciente: [{ ficha, data }]
  function doPaciente(nome) {
    const k = String(nome || '').trim().toLowerCase();
    const out = [];
    FICHAS.forEach(([base, ficha]) => {
      for (let i = 0; i < localStorage.length; i++) {
        const ch = localStorage.key(i);
        if (ch === base + '__' + k || (ch && ch.startsWith(base + '__' + k + ' ('))) out.push({ ficha, data: dataDe(lerJSON(localStorage.getItem(ch))) });
      }
    });
    return out;
  }
  return { encontrar, cadastrar, automatico, doPaciente, FICHAS, cadastrado, titulo };
})();
