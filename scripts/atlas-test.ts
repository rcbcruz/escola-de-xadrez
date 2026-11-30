// Confere se todas as linhas do atlas são legais e se os ids e lições existem.
import { Chess } from 'chess.js';
import { ATLAS } from '../src/data/atlas';
import { LESSONS } from '../src/data/lessons';
let bad = 0; const ids = new Set<string>();
for (const a of ATLAS) {
  if (ids.has(a.id)) { console.log('id repetido', a.id); bad++; } ids.add(a.id);
  if (a.licao && !LESSONS.some(l => l.id === a.licao)) { console.log('lição inexistente', a.id, a.licao); bad++; }
  const c = new Chess();
  for (const m of a.lances.split(' ')) { try { c.move(m); } catch { console.log('ilegal', a.id, m); bad++; break; } }
}
console.log(`${ATLAS.length} aberturas, ${bad} problema(s)`);
process.exit(bad ? 1 : 0);
