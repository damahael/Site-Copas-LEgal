// Partidas recebidas do mod do Football Life (fl27.json).
const t = (v, n = 60) => String(v ?? '').trim().slice(0, n), num = v => Math.max(0, Math.min(200, Math.floor(+v) || 0));
const vazio = () => ({ jogos: [], grupos: {} });
async function receber(io, c) {
  const d = await io.ler('fl27.json', vazio());
  if (c.tipo === 'grupo') (d.grupos[t(c.torneio)] ||= {})[t(c.grupo, 1)] = (Array.isArray(c.times) ? c.times : []).slice(0, 8).map(x => t(x));
  else if (c.tipo === 'autor') {
    const g = d.jogos.slice(0, 3).flatMap(j => j.gols).find(x => !x.nome);
    if (g) g.nome = t(c.nome);
  } else {
    let j = d.jogos.find(x => x.id === t(c.id));
    if (!j) { j = { id: t(c.id), data: Date.now(), gols: [] }; d.jogos.unshift(j); }
    Object.assign(j, { torneio: t(c.torneio), casa: t(c.casa), fora: t(c.fora), placar: [num(c.gc), num(c.gf)], pen: [num(c.pc), num(c.pf)], min: num(c.min), periodo: num(c.periodo), fim: !!c.fim });
    // Ajusta a lista de gols ao placar (inclusive gol anulado).
    for (const l of [0, 1]) {
      let n = j.gols.filter(g => g.lado === l).length;
      for (; n < j.placar[l]; n++) j.gols.push({ lado: l, min: j.min, nome: '' });
      for (; n > j.placar[l]; n--) j.gols.splice(j.gols.map(g => g.lado).lastIndexOf(l), 1);
    }
    d.jogos = d.jogos.slice(0, 200);
  }
  await io.gravar('fl27.json', d);
  return { ok: true };
}
const resumo = d => {
  const l = (d?.jogos || []).slice(0, 8);
  return l.length ? `\nPARTIDAS OFICIAIS JOGADAS (fatos, prioridade máxima):\n${l.map(j => `${j.torneio}: ${j.casa} ${j.placar[0]} x ${j.placar[1]} ${j.fora}${j.fim ? '' : ` (ao vivo, ${j.min}')`}. Gols: ${j.gols.map(g => `${g.nome || 'autor não informado'} ${g.min}'`).join(', ')}`).join('\n')}` : '';
};
module.exports = { receber, resumo, vazio };
