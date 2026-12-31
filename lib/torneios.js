// Torneios continentais acontecem na quarta-feira central de cada ciclo.
// Cada partida ocupa 30 minutos reais e os gols só aparecem quando o minuto
// correspondente da partida simulada é alcançado.
const am = require('./amistosos');
const DUR = 30 * 60 * 1000;
const lista = t => t.split(',').map(x => x.split(':')).map(([n, f]) => [n, +f]);
const CONT = {
  'Eurocopa': lista('França:92,Espanha:92,Inglaterra:89,Portugal:88,Holanda:87,Alemanha:86,Itália:84,Bélgica:83,Croácia:83,Suíça:80,Dinamarca:80,Noruega:79,Áustria:78,Turquia:77,Hungria:75,Sérvia:75,Polônia:75,Suécia:75,Grécia:74,Macedônia do Norte:66,Eslovênia:70,Geórgia:68,Lituânia:58,Moldávia:54,Gibraltar:35,San Marino:30'),
  'Copa América': lista('Argentina:92,Brasil:90,Uruguai:83,Colômbia:82,México:78,Estados Unidos:77,Equador:77,Paraguai:74,Chile:73,Peru:72,Canadá:76,Venezuela:70,Bolívia:65,Panamá:70,Costa Rica:69,Jamaica:66,Honduras:62,Guatemala:58'),
  'Copa da Ásia': lista('Japão:79,Coreia do Sul:76,Irã:76,Austrália:74,Arábia Saudita:68,Uzbequistão:70,Catar:68,Iraque:66,Jordânia:66,Emirados Árabes:64,Omã:62,China:60,Vietnã:58,Tailândia:58,Palestina:60,Síria:58,Índia:52,Camboja:45'),
  'Copa Africana': lista('Marrocos:82,Senegal:79,Nigéria:76,Egito:74,Argélia:75,Costa do Marfim:75,Gana:72,Camarões:72,Tunísia:71,Mali:70,África do Sul:68,Congo:68,Cabo Verde:65,Angola:62,Guiné:64,Zâmbia:60,Madagascar:56'),
  'Copa da Oceania': lista('Nova Zelândia:66,Nova Caledônia:42,Fiji:44,Ilhas Salomão:44,Taiti:42,Vanuatu:40,Papua Nova Guiné:40,Samoa:35'),
};
async function criar(dia, nome, meus, io) {
  const r = am.rng(dia + nome + meus.map(m => m[1]).join()), pool = CONT[nome];
  const mistura = a => a.map(v => [r(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const ng = pool.length >= 16 ? 4 : 2;
  const outros = mistura(pool.filter(p => !meus.some(m => m[1] === p[0]))).slice(0, ng * 4 - meus.length).map(p => p[0]);
  const titulos = (await io.ler('ranking.json', {})).selecoes || [], craques = {}, forca = {};
  for (const n of [...outros, ...meus.map(m => m[1])]) forca[n] = pool.find(p => p[0] === n)?.[1] || 60;
  for (const [, t] of meus) {
    craques[t] = await am.elencoTecnico(io, t, meus.find(m => m[1] === t)?.[0] || '');
    // Técnico de elite + elenco com estrelas: vantagem mensurável, mas
    // insuficiente para apagar a diferença estrutural para as grandes seleções.
    forca[t] += 5 + (craques[t].length ? 4 : 0) + (titulos.find(s => s.nome === t)?.copas > 0 ? 5 : 0);
  }
  const reais = await io.atacantes?.(meus.map(m => m[1])) || {};
  const gols = (t, dif) => Array.from({ length: am.placar(r, Math.min(3.5, Math.max(.45, 1.3 * Math.exp(dif / 42)))) }, () => {
    const c = craques[t]; if (!c?.length || r() > .8) return reais[t]?.length ? reais[t][Math.floor(r() * reais[t].length)] : `Camisa ${[7, 9, 10, 11][Math.floor(r() * 4)]}`;
    let x = r() * c.reduce((s, y) => s + y[1], 0); return (c.find(y => (x -= y[1]) <= 0) || c[0])[0];
  });
  const jogo = (a, b, mata) => {
    const ga = gols(a, forca[a] - forca[b]), gb = gols(b, forca[b] - forca[a]);
    const golsEventos = [
      ...ga.map(nome => ({ min: 1 + Math.floor(r() * 90), lado: 'a', nome })),
      ...gb.map(nome => ({ min: 1 + Math.floor(r() * 90), lado: 'b', nome }))
    ].sort((x, y) => x.min - y.min);
    const j = { a, b, p: [ga.length, gb.length], gols: golsEventos.map(g => g.nome), golsEventos };
    if (mata && ga.length === gb.length) { const v = r() < .5 + (forca[a] - forca[b]) / 200, n = 3 + Math.floor(r() * 2); j.pen = v ? [n + 1, n] : [n, n + 1]; }
    j.venceu = (j.p[0] - j.p[1] || (j.pen ? j.pen[0] - j.pen[1] : 0)) > 0 ? a : b;
    return j;
  };
  // Seleções dos técnicos em grupos diferentes.
  const grupos = Array.from({ length: ng }, (_, i) => meus[i] ? [meus[i][1]] : []);
  for (const g of grupos) while (g.length < 4) g.push(outros.pop());
  const G = grupos.map((times, i) => {
    const tab = Object.fromEntries(times.map(t => [t, { t, pts: 0, v: 0, e: 0, d: 0, saldo: 0 }])), jogos = [];
    for (let x = 0; x < 4; x++) for (let y = x + 1; y < 4; y++) {
      const j = jogo(times[x], times[y]); jogos.push(j);
      j.p.forEach((n, k) => { const s = tab[k ? j.b : j.a], dif = n - j.p[1 - k]; s.saldo += dif; if (dif > 0) { s.v++; s.pts += 3; } else if (dif) s.d++; else { s.e++; s.pts++; } });
    }
    return { nome: 'Grupo ' + 'ABCD'[i], tabela: Object.values(tab).sort((a, b) => b.pts - a.pts || b.saldo - a.saldo || forca[b.t] - forca[a.t]), jogos };
  });
  let vivos = [];
  for (let i = 0; i < ng; i += 2) vivos.push(G[i].tabela[0].t, G[i + 1].tabela[1].t);
  for (let i = 0; i < ng; i += 2) vivos.push(G[i + 1].tabela[0].t, G[i].tabela[1].t);
  const fases = [];
  while (vivos.length > 1) {
    const jogos = []; for (let i = 0; i < vivos.length; i += 2) jogos.push(jogo(vivos[i], vivos[i + 1], true));
    fases.push({ nome: { 8: 'Quartas de final', 4: 'Semifinal', 2: 'Final' }[vivos.length], jogos }); vivos = jogos.map(j => j.venceu);
  }
  const destaques = meus.map(([tecnico, time]) => ({ tecnico, time, fim: vivos[0] === time ? 'CAMPEÃO' : 'caiu: ' + ([...fases].reverse().find(f => f.jogos.some(j => j.a === time || j.b === time))?.nome || 'fase de grupos') }));
  // Horários de Brasília ao longo do dia; a final sai às 20h.
  const hora = x => Date.parse(`${dia}T${x}:00-03:00`);
  G.forEach((g, gi) => g.jogos.forEach((j, i) => { j.h = hora(['07:00', '09:30', '12:00'][[0, 1, 2, 2, 1, 0][i]]); j.id = `${dia}-${nome}-G${gi + 1}-${i + 1}`; }));
  fases.forEach((f, fi) => f.jogos.forEach((j, i) => { j.h = hora({ 'Quartas de final': '14:30', 'Semifinal': '17:00', 'Final': '20:00' }[f.nome]); j.id = `${dia}-${nome}-F${fi + 1}-${i + 1}`; }));
  return { id: dia + nome, v: am.VERSAO, dia, nome, campeao: vivos[0], destaques, grupos: G, fases };
}
function deslocar(dia, dias) { const d = new Date(`${dia}T12:00:00-03:00`); d.setUTCDate(d.getUTCDate() + dias); return d.toISOString().slice(0, 10); }
function diaSemana(dia) { return new Date(`${dia}T12:00:00-03:00`).getUTCDay(); }
function horaSP() { return +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hourCycle: 'h23' }).format(new Date()); }
async function sincronizar(cfg, io) {
  const d = await io.ler('torneios.json', { ultimo: '', edicoes: [] });
  const hoje = new Date(Date.now() - 108e5).toISOString().slice(0, 10), dow = diaSemana(hoje);
  let delta = (3 - dow + 7) % 7;
  if (delta === 0 && horaSP() >= 21) delta = 7;
  const proximaQuarta = deslocar(hoje, delta), existentes = new Set((d.edicoes || []).map(e => e.dia));
  const novas = [];
  // Recupera uma quarta perdida e já deixa a próxima competição preparada
  // para a agenda, sem revelar placares antes dos horários marcados.
  const inicio = d.ultimo ? deslocar(d.ultimo, 1) : deslocar(hoje, -7);
  for (let dia = inicio; dia <= proximaQuarta; dia = deslocar(dia, 1)) {
    if (diaSemana(dia) === 3 && !existentes.has(dia)) novas.push(dia);
  }
  const times = await am.selecoes(cfg, io);
  // Competições que ainda não começaram são refeitas se um treinador mudou de time.
  const comecou = e => [...e.grupos, ...e.fases].some(f => f.jogos.some(j => j.h <= Date.now()));
  const velha = e => e.v !== am.VERSAO || e.destaques.some(x => times.find(m => m[0] === x.tecnico)?.[1] !== x.time);
  const refazer = [...new Set((d.edicoes || []).filter(e => !comecou(e) && velha(e)).map(e => e.dia))]
    .filter(dia => !d.edicoes.some(e => e.dia === dia && comecou(e)));
  d.edicoes = (d.edicoes || []).filter(e => !refazer.includes(e.dia));
  if (!novas.length && !refazer.length) return d;
  for (const dia of [...new Set([...refazer, ...novas])].sort()) {
    const por = {};
    for (const m of times) (por[Object.keys(CONT).find(c => CONT[c].some(p => p[0] === m[1])) || 'Eurocopa'] ||= []).push(m);
    for (const [nome, meus] of Object.entries(por)) d.edicoes.unshift(await criar(dia, nome, meus, io));
    if (!d.ultimo || dia > d.ultimo) d.ultimo = dia;
  }
  d.edicoes = d.edicoes.sort((a, b) => b.dia.localeCompare(a.dia)).slice(0, 10);
  await io.gravar('torneios.json', d);
  return d;
}
function verJogo(j, agora) {
  const decorrido = agora - j.h, status = decorrido < 0 ? 'agendado' : decorrido < DUR ? 'ao_vivo' : 'fim';
  if (!Array.isArray(j.golsEventos)) return {
    ...j, status, min: status === 'fim' ? 90 : Math.max(0, Math.min(90, Math.floor(decorrido / DUR * 90))),
    p: status === 'fim' ? j.p : [0, 0], gols: status === 'fim' ? (j.gols || []) : [],
    pen: status === 'fim' ? j.pen : undefined
  };
  const minuto = Math.max(0, Math.min(90, Math.floor(decorrido / DUR * 90)));
  const eventos = j.golsEventos.filter(g => decorrido >= DUR || (decorrido >= 0 && minuto >= g.min));
  const parcial = ['a', 'b'].map(l => eventos.filter(g => g.lado === l).length);
  return { ...j, status, min: minuto, p: status === 'fim' ? j.p : parcial, gols: eventos.map(g => g.nome), eventos };
}
// Só libera partidas na hora marcada; placares e gols evoluem durante os 30 minutos.
function ver(e, agora = Date.now()) {
  const todos = [...e.grupos, ...e.fases].flatMap(f => f.jogos);
  const completos = j => verJogo(j, agora).status === 'fim';
  const grupos = e.grupos.map(g => {
    const tab = Object.fromEntries(g.tabela.map(x => [x.t, { t: x.t, pts: 0, v: 0, e: 0, d: 0, saldo: 0 }]));
    for (const j of g.jogos.filter(completos).map(j => verJogo(j, agora))) j.p.forEach((n, k) => { const s = tab[k ? j.b : j.a], dif = n - j.p[1 - k]; s.saldo += dif; if (dif > 0) { s.v++; s.pts += 3; } else if (dif) s.d++; else { s.e++; s.pts++; } });
    return { nome: g.nome, tabela: Object.values(tab).sort((a, b) => b.pts - a.pts || b.saldo - a.saldo), jogos: g.jogos.map(j => verJogo(j, agora)) };
  });
  // Um confronto do mata-mata só aparece quando a etapa anterior terminou.
  let pronto = e.grupos.every(g => g.jogos.every(completos));
  const fases = e.fases.map(f => { const x = { nome: f.nome, jogos: f.jogos.map(j => pronto ? verJogo(j, agora) : { a: 'A definir', b: 'A definir', h: j.h, status: 'aguardando' }) }; pronto = pronto && f.jogos.every(completos); return x; });
  const fim = todos.every(completos), futuros = todos.filter(j => agora < j.h + DUR).map(j => agora < j.h ? j.h : agora), proximo = futuros.length ? Math.min(...futuros) : null;
  const fase = fim ? 'encerrado' : [...fases].reverse().find(f => f.jogos.some(j => j.status === 'ao_vivo' || j.status === 'fim'))?.nome || 'Fase de grupos';
  return { ...e, grupos, fases, fase, proximo, campeao: fim ? e.campeao : null, destaques: e.destaques.map(d => ({ ...d, fim: fim ? d.fim : 'na disputa' })) };
}
const publico = d => ({ ...d, edicoes: (d.edicoes || []).map(e => ver(e)) });
const resumo = d => publico(d || {}).edicoes.slice(0, 2).map(e => `\nTORNEIO OFICIAL ${e.nome} de ${e.dia} (${e.fase})${e.campeao ? `: campeão ${e.campeao}` : ''}. Jogos das seleções dos técnicos: ${[...e.grupos, ...e.fases].flatMap(f => f.jogos).filter(j => j.p && e.destaques.some(x => x.time === j.a || x.time === j.b)).map(j => `${j.a} ${j.p[0]}x${j.p[1]} ${j.b}${j.pen ? ' nos pênaltis ' + j.pen.join('x') : ''}${j.gols.length ? ' (' + j.gols.join(', ') + ')' : ''}`).join('; ') || 'ainda não jogaram'}. ${e.campeao ? e.destaques.map(x => `${x.time} ${x.fim}`).join('; ') : ''}`).join('');
module.exports = { sincronizar, resumo, publico, ver, DUR };
