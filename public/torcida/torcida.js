(() => {
  const raiz = document.getElementById('torcida');
  if (!raiz) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const botao = (c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const hash = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const num = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',').replace(',0', '') + ' mil' : String(n);
  const ICONES = { responder: 'M4 5h16v11H10l-5 4v-4H4z', repost: 'M7 7h10v8m0 0l-3-3m3 3l3-3M17 17H7V9m0 0L4 12m3-3l3 3', curtir: 'M12 20S3.5 14.5 3.5 8.8C3.5 4.5 9.5 3 12 7c2.500-4 8.500-2.500 8.500 1.800C20.500 14.500 12 20 12 20z', ver: 'M5 20v-7m5 7V4m5 16v-10m5 10v-13' };
  let votos = {}; try { votos = JSON.parse(localStorage.getItem('votos')) || {}; } catch {}
  const posts = new Map(), marcas = {};
  let desvio = 0, csrf, tela = { nome: 'feed' }, primeira = true, novos = 0;
  const agora = () => Date.now() + desvio;
  const idade = t => { const m = Math.max(0, Math.floor((agora() - t) / 60000)); return m < 1 ? 'agora' : m < 60 ? m + ' min' : m < 1440 ? Math.floor(m / 60) + ' h' : Math.floor(m / 1440) + ' d'; };

  // Transforma o texto das conversas em publicações com respostas
  function montar(chave, linhas, inicio) {
    const lista = [];
    linhas.forEach((l, i) => {
      const p = { id: `c-${chave}-${i}`, arroba: l.arroba, autor: l.autor.replace(' ✓', ''), selo: l.autor.includes('✓'), texto: l.texto, t: inicio - i * 420000, curtidas: hash(l.texto) % 2400, respostas: [] };
      if (l.resposta && lista.length) lista.at(-1).respostas.push({ ...p, t: lista.at(-1).t + 60000 });
      else lista.push(p);
    });
    return lista;
  }
  const base = {};
  Object.entries(window.CONVERSAS || {}).forEach(([k, txt], n) => {
    base[k] = montar(k, txt.split('\n').map(l => { const [a, autor, ...r] = l.split('|'); return { resposta: a[0] === '>', arroba: a.replace('>', ''), autor, texto: r.join('|') }; }), Date.now() - (n * 4 + 2) * 60000);
  });
  const assuntos = {};
  function doAssunto(item) {
    const k = norm(item.tema);
    if (!assuntos[k]) {
      const curtos = Object.keys(base).filter(c => k.includes(c) || (k.length > 5 && c.includes(k)));
      const daIA = item.posts?.length ? montar('ia' + k, item.posts.map(x => ({ arroba: String(x.arroba || 'torcedor').replace('@', ''), autor: String(x.autor || 'Torcedor'), texto: String(x.texto || '') })), agora() - 60000) : [];
      const lista = [...daIA, ...curtos.flatMap(c => base[c])];
      const faltam = Math.max(0, 12 - lista.length);
      (window.gerarPosts?.(item) || []).slice(0, faltam).forEach((g, i) => {
        const t = agora() - 180000 - i * 540000;
        lista.push({ ...g, id: `g-${k}-${i}`, t, curtidas: hash(g.texto) % 900, respostas: g.respostas.map((r, n) => ({ ...r, id: `g-${k}-${i}-${n}`, para: g.arroba, t: t + (n + 1) * 60000, curtidas: hash(r.texto + i) % 90 })) });
      });
      assuntos[k] = lista;
    }
    const extras = [...posts.values()].filter(p => p.t <= agora() && norm(p.texto).includes(k));
    return [...extras, ...assuntos[k]].sort((a, b) => b.t - a.t);
  }

  function avatar(p) {
    const a = el('i', 'tw-foto', p.autor.trim()[0].toUpperCase());
    a.style.background = `hsl(${hash(p.arroba) % 360} 55% 45%)`;
    return a;
  }
  function texto(t) {
    const p = el('p', 'tw-texto');
    t.split(/([#@][\p{L}\p{N}_]+)/u).forEach((x, i) => p.append(i % 2 ? el('span', 'tw-link', x) : x));
    return p;
  }
  function acao(tipo, valor, f) {
    const b = botao('tw-acao ' + tipo, null, e => { e.stopPropagation(); f?.(b); });
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[tipo]}"/></svg><span></span>`;
    b.setAttribute('aria-label', tipo);
    b.lastChild.textContent = valor ? num(valor) : '';
    return b;
  }
  const respostasDe = p => (p.respostas || []).filter(r => !(r.t > agora()));
  function cartao(p, resposta) {
    const a = el('article', 'tw-post'), c = el('div', 'tw-corpo'), h = el('div', 'tw-cab');
    h.append(el('b', null, p.autor));
    if (p.selo) h.append(el('i', 'tw-selo', '✓'));
    h.append(el('span', null, `@${p.arroba} · ${idade(p.t || agora())}`));
    c.append(h, texto((p.para ? '@' + p.para + ' ' : '') + p.texto));
    if (p.enquete) c.append(enquete(p));
    const m = marcas[p.id || p.texto] ||= {}, curt = Math.floor((p.curtidas || 0) * Math.min(1, .1 + (agora() - (p.t || 0)) / 1800000));
    const barra = el('div', 'tw-barra');
    const alterna = (tipo, total) => {
      const b = acao(tipo, total + (m[tipo] ? 1 : 0), x => { m[tipo] = !m[tipo]; x.classList.toggle('on', m[tipo]); x.lastChild.textContent = num(total + (m[tipo] ? 1 : 0)); });
      b.classList.toggle('on', !!m[tipo]);
      return b;
    };
    barra.append(acao('responder', respostasDe(p).length, () => abrirPost(p)), alterna('repost', Math.floor(curt / 6)), alterna('curtir', curt), acao('ver', curt * 23 + hash(p.texto) % 300));
    c.append(barra);
    a.append(avatar(p), c);
    if (!resposta) a.onclick = () => abrirPost(p);
    return a;
  }
  function enquete(p) {
    const box = el('div', 'tw-enquete'), soma = p.enquete.reduce((s, x) => s + (+x[1] || 0), 0) || 1;
    for (const [opcao, total] of p.enquete) {
      const b = botao('', null, e => { e.stopPropagation(); votos[p.id] = opcao; try { localStorage.setItem('votos', JSON.stringify(votos)); } catch {} desenhar(); });
      const pct = Math.round((+total || 0) / soma * 100);
      b.append(el('span', null, opcao));
      if (votos[p.id]) { b.style.setProperty('--p', pct + '%'); b.append(el('span', null, pct + '%')); }
      if (votos[p.id] === opcao) b.className = 'meu';
      box.append(b);
    }
    return box;
  }

  const topo = el('header', 'tw-topo'), rolo = el('div', 'tw-rolo'), feed = el('div'), pilula = botao('tw-novos', '', () => { novos = 0; pilula.hidden = true; desenhar(); rolo.scrollTo({ top: 0, behavior: 'smooth' }); });
  const titulo = el('h2'), voltar = botao('tw-voltar', '←', () => ir(tela.antes || { nome: 'feed' })), fechar = botao('tw-fechar', '✕', () => alternar(false));
  voltar.setAttribute('aria-label', 'Voltar'); fechar.setAttribute('aria-label', 'Fechar');
  const abas = el('nav', 'tw-nav'), btnFeed = botao('', 'Para você', () => ir({ nome: 'feed' })), btnTrends = botao('', 'Assuntos', () => ir({ nome: 'trends' }));
  abas.append(btnFeed, btnTrends);
  const linha = el('div', 'tw-linha'); linha.append(voltar, titulo, fechar);
  topo.append(linha, abas);
  pilula.hidden = true;
  rolo.append(feed);
  raiz.append(topo, pilula, rolo);

  const abrir = botao('tw-abrir', '𝕏', () => alternar(true)), pops = el('div', 'tw-pops');
  abrir.setAttribute('aria-label', 'Abrir o Twitter das Copas');
  const alternar = sim => { raiz.classList.toggle('aberto', sim); abrir.hidden = sim; pops.hidden = sim; };
  document.body.append(pops, raiz, abrir);
  addEventListener('keydown', e => e.key === 'Escape' && alternar(false));

  function ir(nova) { tela = nova; desenhar(); rolo.scrollTop = 0; }
  function abrirPost(p) { if (tela.nome !== 'post') ir({ nome: 'post', p, antes: tela }); }
  async function desenhar() {
    const n = tela.nome;
    voltar.hidden = n === 'feed' || n === 'trends';
    abas.hidden = !voltar.hidden;
    titulo.textContent = n === 'post' ? 'Post' : n === 'assunto' ? tela.item.tema : 'Início';
    btnFeed.classList.toggle('ativo', n === 'feed'); btnTrends.classList.toggle('ativo', n === 'trends');
    compor.hidden = !(csrf && (n === 'feed' || n === 'post'));
    pilula.hidden = n !== 'feed' || !novos;
    if (n === 'post') feed.replaceChildren(cartao(tela.p, true), ...respostasDe(tela.p).map(r => cartao(r, true)));
    else if (n === 'assunto') feed.replaceChildren(el('p', 'tw-resumo', tela.item.resumo || ''), ...doAssunto(tela.item).map(p => cartao(p)));
    else if (n === 'feed') {
      const todos = [...posts.values(), ...(posts.size < 12 ? Object.values(base).flat() : [])].filter(p => p.t <= agora()).sort((a, b) => b.t - a.t).slice(0, 90);
      feed.replaceChildren(...todos.flatMap(p => [cartao(p), ...respostasDe(p).slice(0, 2).map(r => { const x = cartao(r, true); x.classList.add('tw-resp'); x.onclick = () => abrirPost(p); return x; })]));
    } else {
      feed.replaceChildren(el('p', 'tw-resumo', 'Carregando assuntos…'));
      try {
        const d = await (await fetch('/api/trends', { cache: 'no-store' })).json();
        if (tela.nome !== 'trends') return;
        feed.replaceChildren(...(d.lista || []).map((x, i) => {
          const b = botao('tw-trend', null, () => ir({ nome: 'assunto', item: x, antes: { nome: 'trends' } }));
          b.append(el('small', null, `${i + 1} · ${x.categoria} · Assunto do momento`), el('strong', null, x.tema), el('small', null, num(+x.tweets || 0) + ' posts'));
          return b;
        }));
      } catch { feed.replaceChildren(el('p', 'tw-resumo', 'Não foi possível carregar os assuntos. Tente novamente.')); }
    }
  }

  const compor = el('div', 'tw-compor'), campo = el('textarea'), ops = el('input'), info = el('small');
  campo.placeholder = 'O que está acontecendo?';
  ops.placeholder = 'Enquete: opções separadas por ;';
  const enviar = botao('', 'Postar', async () => {
    if (!campo.value.trim()) return;
    enviar.disabled = true; info.textContent = 'Enviando…';
    try {
      const r = await fetch('/api/admin/torcida', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, body: JSON.stringify({ acao: 'comentar', texto: campo.value, alvo: tela.nome === 'post' ? tela.p.texto : '', opcoes: ops.value.split(';') }) });
      if (!r.ok) throw new Error();
      const p = await r.json(); posts.set(p.id, p);
      campo.value = ops.value = info.textContent = ''; ir({ nome: 'feed' });
    } catch { info.textContent = 'Não deu para enviar. Tente de novo.'; }
    enviar.disabled = false;
  });
  compor.append(campo, ops, enviar, info);
  compor.hidden = true;
  rolo.prepend(compor);

  function popup(p) {
    const d = el('div', 'tw-pop');
    d.append(cartao(p, true));
    d.onclick = () => { d.remove(); alternar(true); abrirPost(p); };
    pops.replaceChildren(d);
    setTimeout(() => d.remove(), 6000);
  }
  const espera = new Map();
  function soltar() {
    const prontos = [...espera.values()].filter(p => p.t <= agora()).sort((a, b) => a.t - b.t);
    prontos.forEach(p => { espera.delete(p.id); posts.set(p.id, p); });
    if (!prontos.length) return;
    if (primeira) { primeira = false; if (tela.nome === 'feed') desenhar(); return; }
    // Como no Twitter: se a pessoa está lendo, avisa em vez de mover a tela
    if (tela.nome === 'feed') {
      if (rolo.scrollTop < 40) desenhar();
      else { novos += prontos.length; pilula.textContent = `↑ Mostrar ${novos} posts novos`; pilula.hidden = false; }
    }
    if (!document.hidden && !raiz.classList.contains('aberto')) popup(prontos.at(-1));
  }
  async function buscar() {
    if (document.hidden) return;
    try {
      const d = await (await fetch('/api/torcida/feed', { cache: 'no-store' })).json();
      desvio = d.agora - Date.now();
      d.posts.forEach(p => { if (!posts.has(p.id)) espera.set(p.id, p); });
      soltar();
    } catch {}
  }

  window.Twitter = { abrirAssunto(item) { alternar(true); ir({ nome: 'assunto', item, antes: { nome: 'trends' } }); } };
  desenhar();
  fetch('/api/admin/status').then(r => r.json()).then(s => { if (s.logado) { csrf = s.csrf; desenhar(); } }).catch(() => {});
  buscar(); setInterval(buscar, 20000); setInterval(soltar, 2000);
})();
