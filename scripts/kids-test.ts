// Confere as fases do Kids: par mínimo das coletas, rodadas de fuga possíveis, quiz e mates.
import { Chess } from 'chess.js';
import { WORLDS } from '../src/kids/data';
import { afterMove, Board, danger, heroMoves } from '../src/kids/engine';
let bad = 0; const fail = (m: string) => { console.log('ERRO', m); bad++; };
for (const w of WORLDS) for (const l of w.levels) {
  if (l.type === 'collect') {
    const start: Board = { size: l.size, hero: l.hero, stars: l.stars ?? [], enemies: l.enemies ?? [], rocks: l.rocks ?? [], guards: l.guards ?? [], holes: l.holes, portals: l.portals, ice: l.ice, start: l.hero.at };
    if (start.hero.kind === 'k' && danger(start).has(start.hero.at)) fail(l.id + ' rei começa atacado');
    const key = (b: Board) => b.hero.kind + b.hero.at + '|' + b.stars.join() + '|' + b.enemies.map(e => e.at).join();
    let frontier = [start]; const seen = new Set([key(start)]); let depth = 0; let best = -1;
    while (frontier.length && depth < 12 && best < 0) {
      depth++; const next: Board[] = [];
      for (const b of frontier) for (const to of heroMoves(b)) {
        const nb: Board = afterMove(b, to);
        if (nb.hero.kind === 'k' && danger(nb).has(to)) continue;
        if (!nb.stars.length && !nb.enemies.length) { best = depth; break; }
        const k = key(nb); if (!seen.has(k)) { seen.add(k); next.push(nb); }
      }
      frontier = next;
    }
    if (best < 0) fail(l.id + ' impossível'); else if (best !== l.par) fail(`${l.id} par ${l.par}, mínimo ${best}`); else console.log('ok', l.id, 'mínimo', best);
  }
  if (l.type === 'escape') l.rounds.forEach((r, i) => {
    const b: Board = { size: l.size, hero: r.hero, stars: [], enemies: r.enemies, rocks: r.rocks ?? [], guards: [] };
    if (!danger(b).has(r.hero.at)) fail(`${l.id}.${i} herói não está atacado`);
    const ms = heroMoves(b); const safe = ms.filter(to => !danger(b, to).has(to));
    if (!safe.length) fail(`${l.id}.${i} sem casa segura`); else console.log('ok', `${l.id}.${i}`, `${safe.length}/${ms.length} seguras`);
  });
  if (l.type === 'quiz') l.items.forEach((q, i) => { const c = new Chess(q.fen); if (c.inCheck() !== q.check) fail(`${l.id}.${i} resposta errada`); });
  if (l.type === 'move') l.items.forEach((q, i) => { const c = new Chess(q.fen); const ok = c.moves().filter(s => q.accept.includes(s)); if (!ok.length) fail(`${l.id}.${i} lance aceito não é legal`); else console.log('ok', `${l.id}.${i}`, ok.join(' ')); });
  if (l.type === 'mate') l.fens.forEach((f, i) => {
    const c = new Chess(f); const m = c.moves().filter(s => { const d = new Chess(f); d.move(s); return d.isCheckmate(); });
    if (!m.length) fail(`${l.id}.${i} sem mate`); else console.log('ok', `${l.id}.${i}`, m.join(' '));
  });
}
console.log(bad ? `${bad} problema(s)` : 'tudo certo'); process.exit(bad ? 1 : 0);
