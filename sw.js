// FonoTech: guarda os arquivos no aparelho para funcionar sem internet.
// Quando houver internet, cada página é atualizada em segundo plano.
const CACHE = 'fonotech-202612191825';
const FILES = [
 "./",
 "./abfw.html",
 "./anamnese_linguagem_infantil.html",
 "./anamneses.html",
 "./associacao_visual.html",
 "./avaliacao_afasia.html",
 "./avaliacao_disfagia.html",
 "./avaliacao_gagueira.html",
 "./avaliacao_linguagem.html",
 "./avaliacao_mo.html",
 "./avaliacao_voz.html",
 "./avaliacoes.html",
 "./backup.html",
 "./balao_estourado.html",
 "./caca_fonemas.html",
 "./confias.html",
 "./consciencia.html",
 "./construtor_frases.html",
 "./conversa_real.html",
 "./correcao_frases.html",
 "./declaracao_atendimento.html",
 "./decodificacao.html",
 "./devolutiva.html",
 "./detetive_ortografico.html",
 "./documentos.html",
 "./eco_ou_nao.html",
 "./emoji_tradutor.html",
 "./escalada_do_r.html",
 "./espelho_magico.html",
 "./evolucoes.html",
 "./fabrica_historias.html",
 "./fabrica_palavras.html",
 "./fluencia.html",
 "./formando_frases.html",
 "./frase_correta.html",
 "./ginastica_orofacial.html",
 "./index.html",
 "./jogo_escrita.html",
 "./jogo_forca.html",
 "./jogo_logica.html",
 "./jogo_memoria.html",
 "./jogo_sequencia_logica.html",
 "./jogos.html",
 "./leitura_orofacial.html",
 "./lince.html",
 "./maratona_bochecha.html",
 "./missao_plutao.html",
 "./pacientes.html",
 "./parecer.html",
 "./planejamento.html",
 "./proc.html",
 "./protocolo_abfw_vocabulario.html",
 "./protocolo_mbgr.html",
 "./protocolo_mbgr_historia.html",
 "./protocolo_proc.html",
 "./radio_misteriosa.html",
 "./receituario.html",
 "./rede_social_fake.html",
 "./relatorios.html",
 "./rotina_diaria.html",
 "./semaforo_fala.html",
 "./tcle.html",
 "./vocabulario.html",
 "./style.css",
 "./paleta.css",
 "./jogos_lista.js",
 "./anamnese_adulto.html",
 "./prancha.html",
 "./avaliacao_salvar.js",
 "./sessoes.js",
 "./grafico_evolucao.js",
 "./paciente_atual.js",
 "./paciente.html",
 "./historico_jogos.js",
 "./fichas.js",
 "./fichas_soltas.js",
 "./jogo_base.css",
 "./jogo_util.js",
 "./voz_jogo.js",
 "./voz_jogo.css",
 "./voz_clara.html",
 "./voz_lisa.html",
 "./inicio_suave.html",
 "./volume_medida.html",
 "./folego_fala.html",
 "./iniciativa_util.js",
 "./mais.html",
 "./cade_achou.html",
 "./que_engracado.html",
 "./escolhe_comigo.html",
 "./trem_palavras.html",
 "./me_da.html",
 "./teatro_voz.html",
 "./voz_leve.html",
 "./cenas_dialogo.html",
 "./siga_comando.html",
 "./imita_comigo.html",
 "./arruma_agrupa.html",
 "./faz_de_conta.html",
 "./pragmatica.html",
 "./narrativa.html",
 "./eu_quero.html",
 "./banco_palavras.js",
 "./ficha_toque.js",
 "./manifest.webmanifest",
 "./icons/apple-touch-icon.png",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/icon-maskable-512.png",
 "./imagem/ajuda.jpeg",
 "./imagem/brinquedo.jpeg",
 "./imagem/brinquedo_longe.jpeg",
 "./imagem/continuar.jpeg",
 "./imagem/%C3%A1gua.jpeg",
 "./imagem/fluencia_circo.svg",
 "./imagem/fluencia_aniversario.svg",
 "./materiais.html",
 "./materiais/figuras_vocabulario.html",
 "./materiais/sequencia_logica.html",
 "./materiais/vocabulario_cartoes.html",
 "./materiais/pragmatica_cartoes.html",
 "./materiais/cartoes_kit.js",
 "./materiais/cartoes_kit.css",
 "./materiais/capas/sequencia_logica.jpg",
 "./materiais/capas/vocabulario_cartoes.jpg",
 "./materiais/capas/pragmatica_cartoes.jpg",
 "./materiais/missao_em_casa.html",
 "./materiais/missao_r.html",
 "./materiais/pintura_s_ch.html",
 "./materiais/som_do_j.html",
 "./materiais/tabuleiro_narracao.html",
 "./materiais/tabuleiro_s_ch.html",
 "./materiais/capas/figuras_vocabulario.jpg",
 "./materiais/capas/missao_em_casa.jpg",
 "./materiais/capas/missao_r.jpg",
 "./materiais/capas/pintura_s_ch.jpg",
 "./materiais/capas/som_do_j.jpg",
 "./materiais/capas/tabuleiro_narracao.jpg",
 "./materiais/capas/tabuleiro_s_ch.jpg"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fonotech-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !isFont) return;
  // Páginas: com internet, abre sempre a versão mais nova (espera até 4 s); sem internet, usa a cópia guardada.
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then(async cache => {
      const rede = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res && res.ok) cache.put(req.url, res.clone()); return res; }).catch(() => null);
      const limite = new Promise(r => setTimeout(() => r(null), 4000));
      const res = await Promise.race([rede, limite]);
      if (res && res.ok) return res;
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) { e.waitUntil(rede); return cached; }
      return (await rede) || (await cache.match('./index.html')) || Response.error();
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(req, { ignoreSearch: !isFont });
    const fresh = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (cached) { e.waitUntil(fresh); return cached; }
    const res = await fresh;
    if (res) return res;
    if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
    return Response.error();
  }));
});
