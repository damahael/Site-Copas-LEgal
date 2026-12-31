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
    return c;
  }

  function cartaoTorneio(nome, dia, fase, j) {
    const c = el('article', 'cal-jogo cal-continental');
    const horario = Number.isFinite(Number(j.h)) ? hora(j.h) : 'resultado histórico';
    const h = el('div', 'cal-horario', `${data(dia)} · ${horario} · ${nome} · ${fase}`);
    const score = Array.isArray(j.p) ? j.p : [0, 0];
    const p = placar({
      a: j.a, b: j.b, fim: j.status === 'fim', placar: score,
      eventos: [{ min: String(j.min || 0) }], competicao: nome, fase
    });
    const meio = p.querySelector('.av-meio');
    if (j.status === 'agendado') {
      meio.children[0].textContent = 'AGENDADO';
      meio.children[0].className = 'cal-agendado';
      meio.children[1].textContent = horario;
    } else if (j.status === 'ao_vivo') {
      meio.children[0].textContent = `● AO VIVO · ${j.min || 0}'`;
      meio.children[0].className = 'av-vivo';
    } else if (j.status === 'aguardando') {
      meio.children[0].textContent = 'AGUARDANDO';
      meio.children[0].className = 'cal-agendado';
      meio.children[1].textContent = '—';
    } else {
      meio.children[0].textContent = 'ENCERRADO';
      meio.children[0].className = 'av-fim';
    }
    meio.children[2].textContent = j.pen ? `Pênaltis ${j.pen.join(' x ')}` : `${nome} · ${fase}`;
    c.append(h, p);
    if (j.gols?.length) c.append(el('small', 'cal-gols', '⚽ ' + j.gols.join(', ')));
    return c;
  }

  function blocoDia(titulo, subtitulo, jogos, vazio) {
    const s = el('section', 'cal-dia');
    s.append(el('h2', null, titulo));
    if (subtitulo) s.append(el('p', 'cal-sub', subtitulo));
    if (jogos.length) s.append(...jogos);
    else s.append(el('p', 'cal-vazio', vazio || 'Nenhuma partida nesta data.'));
    return s;
  }

  async function desenharCalendario() {
    const [a, t] = await Promise.all([
      fetch('/api/amistosos', { cache: 'no-store' }).then(r => r.json()),
      fetch('/api/torneios', { cache: 'no-store' }).then(r => r.json())
    ]);
    const hojeISO = hoje();
    const segunda = inicioSemana(hojeISO);
    const sexta = mover(segunda, 4);
    const sabado = mover(segunda, 5);
    const domingo = mover(segunda, 6);
    const amistosos = (a.calendario || []).filter(j => j.dia >= segunda && j.dia <= sexta).sort((x, y) => x.inicio - y.inicio);
    const edicoes = (t.edicoes || []).filter(e => e.dia >= segunda && e.dia <= sexta).sort((x, y) => x.dia.localeCompare(y.dia));

    area.replaceChildren();
    area.append(el('div', 'cal-ciclo', `CICLO DA SELEÇÃO · ${data(segunda)} a ${data(sexta)}\nSegunda a sexta equivalem a quatro anos. Quarta é o centro dos torneios continentais; sábado e domingo ficam reservados à Copa do Mundo.`));

    const dias = [];
    // Hoje e dias passados primeiro (do mais novo ao mais antigo); depois os próximos
    const ordem = [0, 1, 2, 3, 4].map(i => mover(segunda, i));
    for (const dia of [...ordem.filter(d => d <= hojeISO).reverse(), ...ordem.filter(d => d > hojeISO)]) {
      const jogos = amistosos.filter(j => j.dia === dia).reverse().map(cartaoAmistoso);
      const torneiosDoDia = edicoes.filter(e => e.dia === dia);
      for (const e of torneiosDoDia) {
        const destaques = new Set((e.destaques || []).map(x => x.time));
        const partidas = [...(e.grupos || []), ...(e.fases || [])].flatMap(f => (f.jogos || []).map(j => ({ fase: f.nome, jogo: j })))
          .filter(x => destaques.has(x.jogo.a) || destaques.has(x.jogo.b) || x.fase === 'Final');
        jogos.push(...partidas.reverse().map(x => cartaoTorneio(e.nome, e.dia, x.fase, x.jogo)));
        if (e.campeao) jogos.push(el('p', 'cal-campeao', `🏆 ${e.nome}: campeã ${e.campeao}`));
      }
      dias.push(blocoDia(`${rotuloDia(dia)} · ${data(dia)}`, dia === hojeISO ? 'Hoje' : '', jogos, dia < hojeISO ? 'Sem partidas registradas neste dia.' : 'Os jogos deste dia ainda serão publicados no calendário.'));
    }
    area.append(...dias);
    area.append(blocoDia('Copa do Mundo · fim de semana', `Sábado ${data(sabado)} e domingo ${data(domingo)}`, [], 'Janela reservada para a Copa do Mundo. Os amistosos da semana terminam na sexta-feira.'));
    const historico = (a.historico || []).filter(j => j.dia < segunda);
    if (historico.length) area.append(blocoDia('Resultados anteriores', 'Últimos amistosos encerrados antes do ciclo atual.', [...historico].sort((x, y) => y.inicio - x.inicio).slice(0, 6).map(cartaoAmistoso), ''));
  }

  async function desenharResumo() {
    let espera = 30000;
    if (!document.hidden) try {
      const d = await (await fetch('/api/amistosos', { cache: 'no-store' })).json();
      const l = d.hoje || [];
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
