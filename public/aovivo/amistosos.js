(() => {
  const { placar, el } = window.AoVivo;
  const hist = document.getElementById('am-hist');
  const bloco = document.getElementById('aovivo-bloco');
  const area = hist || el('div', 'am-resumo');
  if (!hist && bloco) bloco.after(area);

  const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  const data = iso => iso.split('-').reverse().join('/');
  const hoje = () => {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  };
  const mover = (iso, dias) => {
    const d = new Date(`${iso}T12:00:00-03:00`);
    d.setUTCDate(d.getUTCDate() + dias);
    return d.toISOString().slice(0, 10);
  };
  const rotuloDia = iso => new Date(`${iso}T12:00:00-03:00`).toLocaleDateString('pt-BR', { weekday: 'long', timeZone: 'America/Sao_Paulo' });
  const inicioSemana = iso => {
    const dow = new Date(`${iso}T12:00:00-03:00`).getUTCDay();
    return mover(iso, dow === 0 ? -6 : 1 - dow);
  };

  // Escalações e notas: estáveis por partida e coerentes com os gols e o placar.
  const DUPLAS = [[/fedo/i, ['Johnny Schorros', 'Everto Camargo Mascarado']], [/andrey/i, ['Esqueleto de Barras', 'Everto Camargo']]];
  let elencos = {};
  const abertas = new Set();
  function escalar(j, lado) {
    const time = j[lado], { elenco = [], site = [] } = elencos[time] || {};
    const tecnico = j.tecnicos ? j.tecnicos[time] : lado === 'a' ? j.tecnico : '';
    const craques = DUPLAS.find(([re]) => re.test(tecnico || ''))?.[1] || [];
    const gols = (j.lances || []).filter(g => g.lado === lado).map(g => g.nome);
    const frente = [...new Set([...craques, ...gols])];
    const goleiro = elenco.find(n => !frente.includes(n)) || 'Camisa 1';
    const resto = [...new Set([...elenco, ...site])].filter(n => n !== goleiro && !frente.includes(n));
    for (let n = 2; resto.length + frente.length < 10; n++) if (!frente.includes(`Camisa ${n}`) && !resto.includes(`Camisa ${n}`)) resto.push(`Camisa ${n}`);
    const nomes = [goleiro, ...resto.slice(0, Math.max(0, 10 - frente.length)), ...frente];
    const i = lado === 'a' ? 0 : 1, saldo = Math.sign(j.placar[i] - j.placar[1 - i]), sofridos = j.placar[1 - i];
    return nomes.map((nome, pos) => {
      const marcou = gols.filter(g => g === nome).length;
      const defesa = pos < 5 && !frente.includes(nome) ? (sofridos ? -.25 * sofridos : .6) : 0;
      const nota = 5.6 + semente(`${j.id}|${lado}|${nome}`) % 17 / 10 + marcou + saldo * .4 + defesa;
      return { nome, marcou, nota: Math.max(3, Math.min(10, nota)) };
    });
  }
  function escalacoes(j) {
    const comNotas = j.status === 'fim' || j.status === 'ao_vivo';
    const c = el('div', 'esc');
    for (const lado of ['a', 'b']) {
      const col = el('section'), ul = el('ul');
      col.append(el('h4', null, j[lado]));
      for (const p of escalar(j, lado)) {
        const li = el('li');
        li.append(el('span', null, p.nome + (p.marcou ? ' ' + '⚽'.repeat(p.marcou) : '')));
        if (comNotas) li.append(el('b', p.nota >= 7 ? 'boa' : p.nota < 5.5 ? 'ruim' : 'media', p.nota.toFixed(1).replace('.', ',')));
        ul.append(li);
      }
      col.append(ul); c.append(col);
    }
    return c;
  }

  function cartaoAmistoso(j) {
    const c = el('article', 'cal-jogo');
    const p = placar({ a: j.a, b: j.b, fim: j.status === 'fim', placar: j.placar, eventos: [{ min: String(j.min) }], competicao: 'Amistoso', fase: j.tecnico });
    const meio = p.querySelector('.av-meio');
    if (j.status === 'agendado') {
      meio.children[0].textContent = 'AGENDADO';
      meio.children[0].className = 'cal-agendado';
      meio.children[1].textContent = hora(j.inicio);
      meio.children[2].textContent = 'Amistoso · ' + j.tecnico;
    } else if (j.status === 'ao_vivo') {
      meio.children[0].textContent = `● AO VIVO · ${j.min}'`;
      meio.children[0].className = 'av-vivo';
      meio.children[2].textContent = `Amistoso · ${j.tecnico}`;
    } else {
      meio.children[0].textContent = 'ENCERRADO';
      meio.children[0].className = 'av-fim';
      meio.children[2].textContent = `Amistoso · ${j.tecnico}`;
    }
    c.append(el('div', 'cal-horario', `${data(j.dia)} · ${hora(j.inicio)}`), p);
    if (j.gols.length) {
      const gols = el('div', 'am-gols');
      for (const lado of ['a', 'b']) gols.append(el('div', null, j.gols.filter(g => g.lado === lado).map(g => `⚽ ${g.nome} ${g.min}'`).join('\n')));
      c.append(gols);
    }
    const det = el('details', 'esc-det');
    det.open = abertas.has(j.id);
    det.ontoggle = () => det.open ? abertas.add(j.id) : abertas.delete(j.id);
    det.append(el('summary', null, j.status === 'agendado' ? 'Ver escalações' : 'Ver escalações e notas'), escalacoes({ ...j, lances: j.gols }));
    c.append(det);
    return c;
  }

  const antigo = (j, times) => !!times?.[j.tecnico] && times[j.tecnico] !== j.a;

  // Calendário em grade; o detalhe abre ao clicar na partida.
  const janela = el('dialog', 'cal-janela');
  let aberta = null;
  janela.onclick = e => { if (e.target === janela) janela.close(); };
  janela.onclose = () => { aberta = null; };
  const semente = t => [...t].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  // Estatísticas simuladas, estáveis por partida e coerentes com o placar.
  function estatisticas(j) {
    const n = semente(j.id), f = Math.min(1, (j.min || 0) / 90), dif = j.placar[0] - j.placar[1];
    const posse = Math.max(32, Math.min(68, 50 + (n % 17) - 8 + dif * 2));
    const par = (base, k) => [0, 1].map(i => Math.round((base + ((n >>> (k + i * 3)) % 6)) * f));
    const noGol = par(2, 2).map((v, i) => v + j.placar[i]);
    return [['Posse de bola', [posse, 100 - posse], '%'], ['Finalizações', par(5, 4).map((v, i) => v + noGol[i])], ['No gol', noGol], ['Escanteios', par(2, 6)], ['Faltas', par(8, 8)], ['Cartões amarelos', par(0, 10).map(v => Math.min(4, v))]];
  }
  function enredo(j) {
    const [x, y] = j.placar, venc = x > y ? j.a : y > x ? j.b : j.pen ? (j.pen[0] > j.pen[1] ? j.a : j.b) : null;
    if (!j.lances.length && x + y) return `${venc ? venc + ' venceu' : 'Empate'}: ${x} a ${y}.`;
    if (!j.lances.length) return `${j.a} e ${j.b} não saíram do zero${j.pen ? `, e ${venc} levou nos pênaltis` : ''}.`;
    const p = [0, 0]; let virou = false, atras = null;
    for (const g of j.lances) { p[g.lado === 'a' ? 0 : 1]++; const lider = p[0] > p[1] ? j.a : p[1] > p[0] ? j.b : null; if (lider) { if (atras && atras !== lider) virou = true; atras = lider; } }
    const g = j.lances[0], u = j.lances[j.lances.length - 1];
    let t = `${g.nome} abriu o placar aos ${g.min}' para ${g.lado === 'a' ? j.a : j.b}. `;
    if (j.lances.length > 1) t += `O último gol foi de ${u.nome}, aos ${u.min}'. `;
    return t + (!venc ? `Tudo igual no fim: ${x} a ${y}.` : j.pen ? `Empate no tempo normal e vitória de ${venc} nos pênaltis.` : `${venc} venceu${virou ? ' de virada' : ''} por ${Math.max(x, y)} a ${Math.min(x, y)}.`);
  }
  const situacao = j => j.status === 'ao_vivo' ? `Ao vivo ${j.min}'` : j.status === 'fim' ? 'Encerrado' : j.status === 'aguardando' ? 'A definir' : hora(j.inicio);
  const montarPlacar = j => placar({ a: j.a, b: j.b, fim: j.status === 'fim', placar: j.placar, eventos: [{ min: String(j.min || 0) }], competicao: j.comp, fase: j.fase });
  function preencher(j) {
    const x = el('button', 'cal-fechar', 'Fechar'); x.onclick = () => janela.close();
    janela.replaceChildren(x, el('p', 'cal-horario', `${data(j.dia)} · ${j.comp} · ${situacao(j)}`), montarPlacar(j));
    if (j.status === 'aguardando') return janela.append(el('p', null, 'Os times ainda não foram definidos.'));
    if (j.status === 'agendado') return janela.append(el('p', null, 'A partida ainda não começou.'), el('h3', null, 'Escalações prováveis'), escalacoes(j));
    const gols = el('div', 'am-gols');
    for (const l of ['a', 'b']) gols.append(el('div', null, j.lances.filter(g => g.lado === l).map(g => `⚽ ${g.nome} ${g.min}'`).join('\n')));
    janela.append(gols);
    if (j.status === 'fim') janela.append(el('h3', null, 'Resumo'), el('p', null, enredo(j)));
    janela.append(el('h3', null, 'Escalações e notas'), escalacoes(j), el('h3', null, 'Estatísticas'));
    for (const [nome, v, un = ''] of estatisticas(j)) {
      const linha = el('div', 'cal-estat'), barra = el('i');
      barra.style.setProperty('--a', `${v[0] + v[1] ? v[0] / (v[0] + v[1]) * 100 : 50}%`);
      linha.append(el('b', null, v[0] + un), el('span', null, nome), el('b', null, v[1] + un), barra);
      janela.append(linha);
    }
  }
  function cartaoGrade(j) {
    const c = el('button', `cal-card${j.status === 'ao_vivo' ? ' vivo' : ''}`);
    const imgs = montarPlacar(j).querySelectorAll('img');
    c.append(el('small', null, `${j.comp} · ${data(j.dia).slice(0, 5)}`), el('em', null, situacao(j)));
    [j.a, j.b].forEach((time, i) => {
      const l = el('span'); if (imgs[i]) l.append(imgs[i].cloneNode());
      l.append(el('span', null, time), el('b', null, j.status === 'fim' || j.status === 'ao_vivo' ? String(j.placar[i]) : ''));
      c.append(l);
    });
    c.onclick = () => { aberta = j.id; preencher(j); janela.showModal(); };
    if (aberta === j.id) preencher(j);
    return c;
  }
  async function desenharCalendario() {
    const [a, t] = await Promise.all(['/api/amistosos', '/api/torneios'].map(u => fetch(u, { cache: 'no-store' }).then(r => r.json())));
    const seg = inicioSemana(hoje()), sex = mover(seg, 4);
    elencos = { ...a.elencos, ...t.elencos };
    const lista = (a.calendario || []).map(j => ({ ...j, comp: 'Amistoso', lances: j.gols, antigo: antigo(j, a.times) }));
    for (const e of t.edicoes || []) {
      const destaques = new Set((e.destaques || []).map(x => x.time));
      for (const f of [...(e.grupos || []), ...(e.fases || [])]) (f.jogos || []).forEach((j, i) => {
        if (!destaques.has(j.a) && !destaques.has(j.b) && f.nome !== 'Final') return;
        const lances = j.eventos || [];
        const tecnicos = Object.fromEntries((e.destaques || []).map(x => [x.time, x.tecnico]));
        const saiu = (e.destaques || []).some(x => (x.time === j.a || x.time === j.b) && a.times && a.times[x.tecnico] !== x.time);
        lista.push({ ...j, tecnicos, antigo: saiu, id: `${e.id}-${f.nome}-${i}`, dia: e.dia, inicio: j.h || Date.parse(`${e.dia}T12:00:00-03:00`), comp: `${e.nome} · ${f.nome}`, placar: j.p || [0, 0], lances });
      });
    }
    lista.sort((x, y) => x.inicio - y.inicio);
    if (!janela.isConnected) document.body.append(janela);
    const secao = (titulo, jogos) => {
      if (!jogos.length) return;
      const g = el('div', 'cal-grade'); g.append(...jogos.map(cartaoGrade));
      area.append(el('h2', null, titulo), g);
    };
    area.replaceChildren();
    secao('Ao vivo', lista.filter(j => j.status === 'ao_vivo'));
    secao('Esta semana', lista.filter(j => j.status !== 'ao_vivo' && !(j.antigo && j.status === 'fim') && j.dia >= seg && j.dia <= sex));
    secao('Resultados anteriores', lista.filter(j => j.status === 'fim' && (j.dia < seg || j.antigo)).reverse().slice(0, 8));
    for (const e of t.edicoes || []) if (e.campeao && e.dia >= seg) area.append(el('p', 'cal-campeao', `🏆 ${e.nome}: campeã ${e.campeao}`));
  }

  async function desenharResumo() {
    let espera = 30000;
    if (!document.hidden) try {
      const d = await (await fetch('/api/amistosos', { cache: 'no-store' })).json();
      elencos = d.elencos || {};
      // Jogos já encerrados da seleção antiga ficam só no histórico do calendário.
      const l = (d.hoje || []).filter(j => !(j.status === 'fim' && antigo(j, d.times)));
      area.replaceChildren(...l.map(cartaoAmistoso));
      if (!l.length) area.textContent = 'Não há amistosos programados para hoje.';
      if (l.length) {
        const a = el('a', 'av-ver', 'Ver calendário completo das seleções →');
        a.href = '/aovivo/historico.html';
        area.append(a);
      }
      if (l.some(j => j.status === 'ao_vivo' || (j.inicio > d.agora && j.inicio - d.agora < 30000))) espera = 3000;
    } catch {
      area.textContent = 'Não foi possível carregar os amistosos.';
    }
    setTimeout(desenharResumo, espera);
  }

  if (hist) {
    const atualizar = async () => {
      if (!document.hidden) try { await desenharCalendario(); } catch { area.textContent = 'Não foi possível carregar o calendário.'; }
      setTimeout(atualizar, 7000);
    };
    atualizar();
  } else {
    desenharResumo();
  }
})();
