// O mestre comenta nas partidas da Liga, do jeito dele (na 3ª pessoa: nada de falas inventadas na boca do jogador).
// Com treinador (`coach`), a dica pode apontar a peça ou a casa; nos chefões, só lembra o jeito de jogar.
import { Chess } from 'chess.js';
import { Comment, freeCapture, pieceName, VALUE } from './arena';
import { mentorById, MentorId, withArt } from './mentors';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** A mesma posição com a vez do outro lado (para ver o que o adversário ameaça). */
const otherSide = (c: Chess) => { const f = c.fen().split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-'; try { return new Chess(f.join(' ')); } catch { return null; } };
const mateIn1 = (c: Chess) => c.moves({ verbose: true }).some(m => { c.move(m); const ok = c.isCheckmate(); c.undo(); return ok; });
/** Peças menores ainda na casa de origem. */
const asleep = (c: Chess, col: 'w' | 'b') => (col === 'w' ? ['b1', 'g1', 'c1', 'f1'] : ['b8', 'g8', 'c8', 'f8']).filter(sq => { const p = c.get(sq as any); return p && p.color === col && (p.type === 'n' || p.type === 'b'); }).length;
const castled = (c: Chess, col: 'w' | 'b') => { for (const row of c.board()) for (const p of row) if (p && p.type === 'k' && p.color === col) return ['g1', 'c1', 'g8', 'c8'].includes(p.square); return false; };
const material = (c: Chess, col: 'w' | 'b') => c.board().flat().reduce((a, p) => a + (p && p.color === col ? VALUE[p.type] : 0), 0);
const pieces = (c: Chess) => c.board().flat().filter(p => p && p.type !== 'p' && p.type !== 'k').length;

/** Dica do mestre na vez da criança (ela joga com as brancas). */
export function mentorComment(c: Chess, id: MentorId, coach: boolean): Comment | null {
  const m = mentorById(id); if (!m || c.isGameOver()) return null;
  const me = c.turn(); const by = id;
  const opp = otherSide(c);
  const threat = opp && !c.inCheck() ? freeCapture(opp) : null; // o que o robô captura de graça se a criança não fizer nada
  const mine = freeCapture(c); // o que a criança captura de graça
  const n = c.moveNumber();
  const say = (text: string, tone?: Comment['tone'], arrow?: Comment['arrow']): Comment => ({ text, tone, arrow, by });
  const W = cap(withArt(m));
  switch (id) {
    case 'judit': {
      const checks = c.moves({ verbose: true }).filter(x => x.san.includes('+') || x.san.includes('#'));
      if (coach && mateIn1(c)) return say(`${W} olhava os xeques primeiro… e aqui tem um xeque-mate! Procure.`, 'ok');
      if (coach && checks.length) return say(`${W} sempre olhava os xeques primeiro: você tem ${checks.length === 1 ? 'um xeque' : `${checks.length} xeques`}. Algum ajuda no ataque?`);
      if (coach && threat && threat.gain >= 3) return say(`Até ${withArt(m)} protegia o próprio rei antes de atacar: ${pieceName(threat.captured!)} em ${threat.to} está atacad${threat.captured === 'r' || threat.captured === 'q' ? 'a' : 'o'}!`, 'bad', { from: threat.from, to: threat.to });
      return say(`${W} trazia mais uma peça para perto do rei do adversário. Qual peça sua pode chegar mais perto?`);
    }
    case 'kasparov': {
      const zz = asleep(c, me);
      if (n <= 12 && zz > 0) return say(`${W} tiraria mais uma peça de casa: ainda ${zz === 1 ? 'tem 1 peça dormindo' : `tem ${zz} peças dormindo`} na primeira fileira.`);
      if (n <= 16 && !castled(c, me) && c.moves().some(x => x.startsWith('O-O'))) return say(`Hora do roque, como ${withArt(m)}: rei seguro e torre pronta para o ataque!`);
      if (coach && mine && mine.gain >= 2) return say(`Iniciativa! ${W} não deixaria passar: tem peça para capturar.`, 'ok');
      return say(`${W} procurava jogadas que ameaçam alguma coisa. Qual peça do robô você pode atacar?`);
    }
    case 'mequinho': {
      if (threat && threat.gain >= 2) return coach
        ? say(`${W} primeiro defendia: ${pieceName(threat.captured!)} em ${threat.to} está atacad${threat.captured === 'r' || threat.captured === 'q' ? 'a' : 'o'}!`, 'bad', { from: threat.from, to: threat.to })
        : say(`${W} primeiro defendia. Alguma peça sua está atacada?`);
      if (coach && mine && mine.gain >= 2) return say(`Contra-ataque, como ${withArt(m)}: o robô deixou ${pieceName(mine.captured!)} sem proteção!`, 'ok');
      return say(`Antes de mexer, ${withArt(m)} conferia: minhas peças estão protegidas?`);
    }
    case 'magnus': {
      const diff = material(c, me) - material(c, me === 'w' ? 'b' : 'w');
      if (pieces(c) <= 4) return say(`No final, ${withArt(m)} leva o rei para o meio e empurra os peões para virar rainha.`);
      if (diff >= 3) return say(`Você está ganhando! ${W} trocaria peças: com menos peças no tabuleiro, fica mais fácil vencer.`, 'ok');
      if (diff <= -3) return say(`Calma, como ${withArt(m)}: proteja tudo e espere o robô errar.`);
      return say(`Calma e plano: ${withArt(m)} coloca as peças no centro antes de atacar.`);
    }
    case 'fischer': {
      if (threat && threat.gain >= 2) return coach
        ? say(`${W} não deixava nada de graça: proteja ${pieceName(threat.captured!)} em ${threat.to}.`, 'bad', { from: threat.from, to: threat.to })
        : say(`${W} não deixava nada de graça. Confira as suas peças!`);
      if (coach && mine && mine.gain >= 2) return say(`Peça de graça! ${W} nunca deixava passar.`, 'ok');
      if (n <= 6) return say(`${W} ocupava o centro com peões e peças. E você?`);
      return say(`Jogada clara: ${withArt(m)} olhava cada peça antes de mexer.`);
    }
  }
}
