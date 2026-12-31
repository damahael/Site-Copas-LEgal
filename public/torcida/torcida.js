(() => {
  const raiz = document.getElementById('torcida');
  if (!raiz) return;
  const el = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  };
  const lerVotos = () => { try { return JSON.parse(localStorage.getItem('votos')) || {}; } catch { return {}; } };
  const votos = lerVotos(), vistos = new Set(), fila = new Map(), timeline = [], vivos = new Set();
  let desvio = 0, csrf, alvo = '', primeira = true, tela = 'feed', tendenciaAtual = null;

  const aviso = el('p', 'tw-aviso', 'Carregando…');
  const feed = el('div', 'tw-feed');
  const tendencias = el('section', 'tw-trends');
  tendencias.hidden = true;
  const nav = el('nav', 'tw-nav');
  const btnFeed = el('button', 'ativo', 'Feed original');
  const btnTrends = el('button', '', 'Assuntos em alta');
  btnFeed.type = btnTrends.type = 'button';
  nav.append(btnFeed, btnTrends);
  raiz.append(el('h2', null, 'Twitter das Copas'), nav, aviso, feed, tendencias);

  const pops = el('div', 'tw-pops');
  pops.setAttribute('aria-hidden', 'true');
  document.body.append(pops);
  const abrir = el('button', 'tw-abrir', '💬 Twitter das Copas');
  const fechar = el('button', 'tw-fechar', '✕');
  abrir.type = fechar.type = 'button';
  fechar.setAttribute('aria-label', 'Fechar');
  const alternar = sim => { raiz.classList.toggle('aberto', sim); abrir.hidden = sim; pops.hidden = sim; };
  abrir.onclick = () => alternar(true);
  fechar.onclick = () => alternar(false);
  document.body.append(raiz, abrir);
  raiz.prepend(fechar);

  const agora = () => Date.now() + desvio;
  const idade = t => {
    const m = Math.floor((agora() - t) / 60000);
    return m < 1 ? 'agora' : m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h` : `${Math.floor(m / 1440)} d`;
  };
  const bichos = ['🐶','🐱','🦊','🐸','🐵','🐔','🦆','🐴','🦄','🐢','🐙','🦖','🐧','🐼','🦜','🐊','🌵','🍕','⚽','🤖','👽','🎃','🍉','🧉'];
  function cabeca(p) {
    const h = el('div', 'tw-cab');
    const hash = [...p.arroba].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const foto = el('i', 'tw-foto', bichos[hash % bichos.length]);
    foto.style.background = `hsl(${hash % 360} 65% 78%)`;
    foto.setAttribute('aria-hidden', 'true');
    h.append(foto, el('b', null, p.autor), el('span', null, ' @' + p.arroba));
    return h;
  }
  const curtidas = p => Math.floor((p.curtidas || 0) * (1 - Math.exp(-Math.max(0, agora() - p.t) / 900000)));
  function botaoCurtir(p) {
    const b = el('button');
    let on = false;
    const atualizar = () => { b.textContent = (on ? '♥ ' : '♡ ') + (curtidas(p) + (on ? 1 : 0)); };
    b.onclick = () => { on = !on; atualizar(); };
    atualizar();
    vivos.add({ n: b, f: atualizar });
    return b;
  }
  function cartao(p) {
    const artigo = el('article', 'tw-post lado-' + p.lado);
    const h = cabeca(p), hora = el('time', null, ' · ' + idade(p.t));
    hora.dataset.t = p.t;
    h.append(hora);
    artigo.append(h, el('p', null, p.texto));
    if (p.enquete) artigo.append(enquete(p));
    const barra = el('div', 'tw-barra'), respostas = el('div', 'tw-respostas'), ver = el('button');
    respostas.hidden = p.arroba !== 'voce';
    ver.onclick = () => { respostas.hidden = !respostas.hidden; };
    barra.append(botaoCurtir(p), ver);
    const falta = [...(p.respostas || [])];
    const atualizar = () => {
      while (falta.length && !(falta[0].t > agora())) {
        const x = falta.shift(), d = el('div');
        d.append(cabeca(x), el('p', null, (x.para ? '@' + x.para + ' ' : '') + x.texto));
        if (x.t) d.append(botaoCurtir(x));
        respostas.append(d);
      }
      ver.textContent = '💬 ' + respostas.children.length;
      ver.hidden = !respostas.children.length;
    };
    atualizar();
    vivos.add({ n: ver, f: atualizar });
    if (csrf) {
      const responder = el('button', null, '↩ Responder');
      responder.onclick = () => { alvo = p.texto; info.textContent = 'Respondendo: ' + p.texto.slice(0, 50) + '…'; campo.focus(); };
      barra.append(responder);
    }
    artigo.append(barra, respostas);
    return artigo;
  }
  function enquete(p) {
    const box = el('div', 'tw-enquete');
    for (const [opcao, total] of p.enquete) {
      const b = el('button', '', `${opcao} · ${Number(total) || 0}%`);
      const pct = Math.min(100, Math.max(0, Number(total) || 0));
      b.style.setProperty('--p', pct + '%');
      b.onclick = () => { votos[p.id] = opcao; try { localStorage.setItem('votos', JSON.stringify(votos)); } catch {} };
      if (votos[p.id] === opcao) b.classList.add('meu');
      box.append(b);
    }
    return box;
  }
  function popup(p) {
    const d = el('div', 'tw-pop lado-' + p.lado);
    d.append(cabeca(p), el('p', null, p.texto));
    d.onclick = () => { d.remove(); alternar(true); };
    pops.append(d);
    while (pops.children.length > 2) pops.firstChild.remove();
    setTimeout(() => d.remove(), 7000);
  }
  function renderFeed(lista = timeline) {
    feed.replaceChildren();
    const visiveis = lista.filter(p => p.t <= agora()).sort((a, b) => b.t - a.t).slice(0, 60);
    if (!visiveis.length) feed.append(el('p', 'tw-vazio', 'Ainda não há publicações sobre este assunto.'));
    else feed.append(...visiveis.map(cartao));
  }
  function entrar(p, anima) {
    if (vistos.has(p.id)) return;
    vistos.add(p.id);
    timeline.unshift(p);
    timeline.sort((a, b) => b.t - a.t);
    if (timeline.length > 150) timeline.length = 150;
    if (tela === 'feed' && p.t <= agora()) {
      const c = cartao(p);
      if (anima) { c.classList.add('novo'); popup(p); }
      feed.prepend(c);
      while (feed.children.length > 60) feed.lastChild.remove();
    } else if (tela === 'assunto' && tendenciaAtual && p.t <= agora() && postsDoAssunto(tendenciaAtual).some(x => x.id === p.id)) {
      renderAssunto(tendenciaAtual);
    }
  }
  function soltar() {
    const prontos = [...fila.values()].filter(p => p.t <= agora()).sort((a, b) => a.t - b.t);
    prontos.forEach(p => fila.delete(p.id));
    (primeira ? prontos.slice(-30) : prontos).forEach(p => entrar(p, !primeira && !document.hidden && agora() - p.t < 30000));
    if (timeline.length) { primeira = false; aviso.textContent = ''; }
  }
  async function buscar() {
    if (document.hidden) return;
    try {
      const d = await (await fetch('/api/torcida/feed', { cache: 'no-store' })).json();
      desvio = d.agora - Date.now();
      d.posts.forEach(p => { if (!vistos.has(p.id)) fila.set(p.id, p); });
      soltar();
      if (!timeline.length) aviso.textContent = 'A torcida está chegando…';
    } catch { aviso.textContent = 'Não foi possível carregar os comentários.'; }
  }
  const normalizar = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function postsDoAssunto(item) {
    const tema = normalizar(item.tema).replace(/^#/, '');
    const categoria = normalizar(item.categoria);
    const resumo = normalizar(item.resumo);
    const termos = [...new Set((tema + ' ' + categoria).split(/[^a-z0-9]+/).filter(x => x.length > 2))];
    const palavrasResumo = resumo.split(/[^a-z0-9]+/).filter(t => t.length > 4);
    return timeline.filter(p => p.t <= agora()).filter(p => {
      const texto = normalizar(`${p.texto} ${p.autor} ${p.arroba}`);
      return termos.some(t => texto.includes(t)) || (palavrasResumo.length && palavrasResumo.some(t => texto.includes(t)));
    });
  }
  function renderAssunto(item) {
    feed.replaceChildren();
    const resumo = el('div', 'tw-assunto-aberto');
    resumo.append(el('strong', null, item.tema), el('small', null, item.categoria || 'Em alta'), el('p', null, item.resumo || 'Assunto em acompanhamento pela torcida.'));
    const relacionados = postsDoAssunto(item);
    feed.append(resumo);
    if (!relacionados.length) feed.append(el('p', 'tw-vazio', 'Ainda não há posts diretamente relacionados. O assunto está em alta e será acompanhado conforme novas mensagens entrarem no feed.'));
    else feed.append(...relacionados.slice(0, 50).map(cartao));
  }
  function verAssunto(item) {
    tendenciaAtual = item;
    tela = 'assunto';
    feed.hidden = false;
    tendencias.hidden = true;
    btnFeed.classList.add('ativo');
    btnTrends.classList.remove('ativo');
    aviso.textContent = `${item.tema} · publicações relacionadas`;
    renderAssunto(item);
  }
  async function carregarTrends() {
    tendencias.replaceChildren(el('p', 'tw-vazio', 'Atualizando assuntos em alta…'));
    try {
      const d = await (await fetch('/api/trends', { cache: 'no-store' })).json();
      const header = el('div', 'tw-trends-intro', 'Assuntos em alta no universo das Copas e no futebol internacional');
      const stamp = el('small', 'tw-trends-atualizado', 'Atualizados dinamicamente · ' + new Date(d.q || Date.now()).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
      const voltar = el('button', 'tw-voltar', '← Voltar para o feed original');
      voltar.type = 'button';
      voltar.onclick = voltarFeed;
      tendencias.replaceChildren(header, stamp, voltar);
      for (const item of d.lista || []) {
        const b = el('button', 'tw-trend');
        b.type = 'button';
        b.append(el('strong', null, item.tema), el('span', null, item.categoria), el('small', null, `${Number(item.tweets || 0).toLocaleString('pt-BR')} publicações`), el('p', null, item.resumo || 'Assunto em acompanhamento.'));
        b.onclick = () => verAssunto(item);
        tendencias.append(b);
      }
      if (!(d.lista || []).length) tendencias.append(el('p', 'tw-vazio', 'Ainda não há assuntos em alta disponíveis.'));
    } catch { tendencias.replaceChildren(el('p', 'tw-vazio', 'Não foi possível carregar os assuntos em alta.')); }
  }
  function voltarFeed() {
    tela = 'feed';
    tendenciaAtual = null;
    feed.hidden = false;
    tendencias.hidden = true;
    btnFeed.classList.add('ativo');
    btnTrends.classList.remove('ativo');
    aviso.textContent = '';
    renderFeed(timeline);
  }
  btnFeed.onclick = voltarFeed;
  btnTrends.onclick = async () => {
    tela = 'trends';
    feed.hidden = true;
    tendencias.hidden = false;
    btnFeed.classList.remove('ativo');
    btnTrends.classList.add('ativo');
    aviso.textContent = '';
    await carregarTrends();
  };

  const caixa = el('div', 'tw-compor'), campo = el('textarea'), ops = el('input');
  const enviar = el('button', null, 'Publicar'), info = el('small');
  campo.placeholder = 'Comente ou pergunte algo à torcida';
  ops.placeholder = 'Enquete (opcional): opções separadas por ;';
  enviar.onclick = async () => {
    if (!campo.value.trim()) return;
    enviar.disabled = true; info.textContent = 'Enviando…';
    try {
      const r = await fetch('/api/admin/torcida', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, body: JSON.stringify({ acao: 'comentar', texto: campo.value, alvo, opcoes: ops.value.split(';') }) });
      if (!r.ok) throw new Error('Não foi possível publicar.');
      entrar(await r.json(), true);
      campo.value = ops.value = alvo = '';
      info.textContent = '';
    } catch { info.textContent = 'Não deu para enviar. Tente de novo.'; }
    enviar.disabled = false;
  };
  setInterval(() => vivos.forEach(v => v.n.isConnected ? v.f() : vivos.delete(v)), 4000);

  fetch('/api/admin/status').then(r => r.json()).then(st => {
    if (st.logado) { csrf = st.csrf; caixa.append(campo, ops, enviar, info); raiz.insertBefore(caixa, aviso); }
  }).catch(() => {}).finally(() => {
    buscar();
    setInterval(buscar, 20000);
    setInterval(soltar, 1000);
    setInterval(() => feed.querySelectorAll('time').forEach(q => { q.textContent = ' · ' + idade(+q.dataset.t); }), 30000);
  });
})();
