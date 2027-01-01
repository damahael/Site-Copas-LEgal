// Partidas recebidas do mod do Football Life (fl27.json).
const t = (v, n = 60) => String(v ?? '').trim().slice(0, n);
const num = v => Math.max(0, Math.min(200, Math.floor(+v) || 0));
const vazio = () => ({ jogos: [], grupos: {} });

async function receber(io, c) {
  c = c && typeof c === 'object' ? c : {};
  const d = await io.ler('fl27.json', vazio());
  if (!Array.isArray(d.jogos)) d.jogos = [];
  if (!d.grupos || typeof d.grupos !== 'object') d.grupos = {};

  if (c.tipo === 'grupo') {
    const torneio = t(c.torneio) || 'Amistoso';
    const letra = t(c.grupo, 1).toUpperCase();
    if (!letra) return { ok: false, erro: 'Grupo inválido.' };
    (d.grupos[torneio] ||= {})[letra] = (Array.isArray(c.times) ? c.times : []).slice(0, 8).map(x => t(x)).filter(Boolean);
  } else if (c.tipo === 'autor') {
    // Dá nome ao gol sem autor mais recente (das 3 partidas mais recentes).
    const g = d.jogos.slice(0, 3).flatMap(j => j.gols || []).find(x => !x.nome);
    if (g) g.nome = t(c.nome);
    else return { ok: false, erro: 'Nenhum gol sem autor para nomear.' };
  } else if (c.tipo === 'jogo') {
    const id = t(c.id);
    const casa = t(c.casa), fora = t(c.fora);
    if (!id || !casa || !fora) return { ok: false, erro: 'Partida sem id, mandante ou visitante.' };
    let j = d.jogos.find(x => x.id === id);
    if (!j) { j = { id, data: Date.now(), gols: [] }; d.jogos.unshift(j); }
    if (!Array.isArray(j.gols)) j.gols = [];
    Object.assign(j, {
      torneio: t(c.torneio) || 'Amistoso',
      casa, fora,
      placar: [num(c.gc), num(c.gf)],
      pen: [num(c.pc), num(c.pf)],
      min: num(c.min),
      periodo: num(c.periodo),
      fim: !!c.fim,
      atualizado: Date.now(),
    });
    // Ajusta a lista de gols ao placar (inclusive gol anulado).
    // O minuto do gol novo é o minuto atual da partida, que é quando o placar mudou.
    for (const l of [0, 1]) {
      let n = j.gols.filter(g => g.lado === l).length;
      for (; n < j.placar[l]; n++) j.gols.push({ lado: l, min: j.min, nome: '' });
      for (; n > j.placar[l]; n--) j.gols.splice(j.gols.map(g => g.lado).lastIndexOf(l), 1);
    }
    // Mantém a partida sempre no topo quando é atualizada.
    d.jogos = [j, ...d.jogos.filter(x => x !== j)].slice(0, 200);
  } else {
    return { ok: false, erro: 'Tipo de evento desconhecido.' };
  }

  await io.gravar('fl27.json', d);
  return { ok: true };
}

const resumo = d => {
  const l = (d?.jogos || []).slice(0, 8);
  return l.length ? `\nPARTIDAS OFICIAIS JOGADAS (fatos, prioridade máxima):\n${l.map(j => `${j.torneio}: ${j.casa} ${j.placar[0]} x ${j.placar[1]} ${j.fora}${j.fim ? '' : ` (ao vivo, ${j.min}')`}. Gols: ${j.gols.map(g => `${g.nome || 'autor não informado'} ${g.min}'`).join(', ')}`).join('\n')}` : '';
};

module.exports = { receber, resumo, vazio };
