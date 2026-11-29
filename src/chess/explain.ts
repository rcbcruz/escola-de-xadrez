import { Chess, Move } from 'chess.js';
import { CLS, Cls } from '../theme';
import { LESSONS } from '../data/lessons';
import { MATE, PNAME, PNOUN, VAL, fmtEval, material, numbered, pt, pvSan } from './core';
import { Parsed } from './game';
import { PosEval, Review } from './review';

type LineInfo = { sans: string[]; fens: string[]; moves: Move[]; startPly: number };
export type Explanation = {
  headline: string;
  body: string;
  bestSan: string | null;
  bestLine: LineInfo | null;
  replyLine: LineInfo | null;
};

const isMate = (cp: number) => Math.abs(cp) >= MATE - 1000;
const mateN = (cp: number) => Math.max(1, Math.round((MATE - Math.abs(cp)) / 10));
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function amount(v: number): string {
  if (v >= 8) return 'a dama ou material equivalente';
  if (v >= 5) return 'uma torre';
  if (v >= 4) return 'uma peça e um peão';
  if (v >= 3) return 'uma peça';
  if (v === 2) return 'dois peões';
  return 'um peão';
}

/** O que o lance faz, em linguagem simples. */
export function describe(m: Move, ply: number): string {
  const back = m.color === 'w' ? '1' : '8';
  if (m.san.includes('#')) return 'Xeque-mate!';
  const bits: string[] = [];
  if (m.flags.includes('k') || m.flags.includes('q')) bits.push('Roque: o rei vai para um lugar seguro e a torre entra no jogo.');
  else if (m.promotion) bits.push(`Promove o peão a ${PNOUN[m.promotion]}.`);
  else if (m.captured) bits.push(`Captura ${PNAME[m.captured]} em ${m.to}.`);
  else if ((m.piece === 'n' || m.piece === 'b') && m.from[1] === back && ply < 24) bits.push(`Desenvolve ${PNAME[m.piece]} para ${m.to}.`);
  else if (m.piece === 'p' && ['d4', 'e4', 'd5', 'e5', 'c4', 'c5'].includes(m.to) && ply < 16) bits.push('Disputa o centro.');
  if (m.san.includes('+')) bits.push('Dá xeque.');
  return bits.join(' ');
}

function lessonComment(sans: string[], i: number): string | null {
  for (const L of LESSONS) {
    const ln = L.linha.replace(/\d+\.(\.\.)?/g, ' ').split(/\s+/).filter(Boolean);
    if (ln.length > i && ln.slice(0, i + 1).every((s, k) => s === sans[k])) return L.com[i] || null;
  }
  return null;
}

function attackedTargets(fen: string, from: string, victim: 'w' | 'b', minVal = 3): string[] {
  const c = new Chess(fen); const out: { name: string; v: number; def: boolean }[] = [];
  const enemy = victim === 'w' ? 'b' : 'w';
  for (const row of c.board()) for (const sq of row) {
    if (!sq || sq.color !== victim) continue;
    if (sq.type !== 'k' && VAL[sq.type] < minVal) continue;
    if (!c.attackers(sq.square, enemy).includes(from as any)) continue;
    const def = c.attackers(sq.square, victim).length > 0;
    if (minVal < 3 && sq.type === 'p' && def) continue; // peão defendido não é alvo real
    out.push({ name: sq.type === 'k' ? 'o rei' : `${PNAME[sq.type]} de ${sq.square}`, v: sq.type === 'k' ? 100 : VAL[sq.type], def });
  }
  return out.sort((x, y) => Number(x.def) - Number(y.def) || y.v - x.v).map(x => x.name);
}

/**
 * Explica um lance qualquer a partir das avaliações antes e depois dele.
 * fen: posição antes do lance; before/after: avaliações (ponto de vista das brancas) com a melhor variante.
 */
export function explainMove(args: { fen: string; move: Move; ply: number; cls: Cls; before: PosEval; after: PosEval; openingName?: string; bookComment?: string | null }): Explanation {
  const { fen, move: m, ply, cls, before, after } = args;
  const s = m.color; const sign = s === 'w' ? 1 : -1;
  const bB = sign * before.cp, bA = sign * after.cp;
  const bestLine = before.best ? { ...pvSan(fen, before.pv.length ? before.pv : [before.best], 8), startPly: ply } : null;
  const bestSan = bestLine?.sans[0] ?? null;
  const replyLine = after.pv.length ? { ...pvSan(m.after, after.pv, 8), startPly: ply + 1 } : null;
  const headline = `${pt(m.san)} ${CLS[cls].title}`;
  const said = describe(m, ply);
  let body = '';

  if (cls === 'book') {
    body = [args.openingName ? `Lance conhecido da teoria (${args.openingName}).` : 'Lance conhecido da teoria de aberturas.', args.bookComment || said].filter(Boolean).join(' ');
  } else if (cls === 'brilliant') {
    body = `Sacrifício! Você entrega material com ${pt(m.san)}, mas o motor confirma que a posição continua ${bA > 150 ? 'ganha' : 'boa'} para você. Esse tipo de lance é o mais difícil de encontrar.`;
  } else if (cls === 'great') {
    body = `${said ? said + ' ' : ''}Era o único lance bom aqui: as alternativas jogavam fora boa parte da vantagem.`.trim();
  } else if (cls === 'best' || cls === 'excellent' || cls === 'good') {
    body = said || (cls === 'best' ? 'Exatamente o que o motor jogaria.' : 'Lance sólido.');
    if (cls !== 'best' && bestSan) {
      if (isMate(bB) && bB > 0 && !(isMate(bA) && bA > 0)) body += ` Havia xeque-mate em ${mateN(bB)} com ${pt(bestSan)}.`;
      else body += ` O melhor era ${pt(bestSan)}.`;
    }
  } else {
    const bits: string[] = [];
    const oppReply = replyLine?.moves[0];
    if (isMate(bA) && bA < 0) {
      bits.push(`Isso permite xeque-mate em ${mateN(bA)}: ${numbered(replyLine?.sans.slice(0, mateN(bA) * 2 - 1) ?? [], ply + 1)}.`);
    } else if (isMate(bB) && bB > 0 && bestSan) {
      bits.push(`Você tinha xeque-mate em ${mateN(bB)} começando com ${pt(bestSan)}.`);
    } else {
      if (replyLine && oppReply) {
        const m0 = material(fen, s);
        const endIdx = Math.min(replyLine.fens.length, 4) - 1;
        const net = (endIdx >= 0 ? material(replyLine.fens[endIdx], s) : material(m.after, s)) - m0;
        if (net <= -1) {
          if (oppReply.captured && oppReply.to === m.to) bits.push(`${cap(PNAME[m.piece])} em ${m.to} fica sem defesa: ${pt(oppReply.san)} ganha ${amount(-net)}.`);
          else if (oppReply.captured) bits.push(`Isso deixa ${PNAME[oppReply.captured]} de ${oppReply.to} sem defesa: ${pt(oppReply.san)} ganha ${amount(-net)}.`);
          else {
            const t = attackedTargets(replyLine.fens[0], oppReply.to, s);
            if (t.length >= 2) bits.push(`Isso permite um garfo: ${pt(oppReply.san)} ataca ${t.slice(0, 2).join(' e ')} ao mesmo tempo.`);
            else bits.push(`Depois de ${pt(oppReply.san)}, você perde ${amount(-net)}.`);
          }
        } else if (oppReply.san.includes('+') && bA < -150) {
          bits.push(`Depois de ${pt(oppReply.san)}, o seu rei fica sob ataque.`);
        } else {
          const t = attackedTargets(replyLine.fens[0], oppReply.to, s, 1).filter(x => x !== 'o rei');
          bits.push(`O adversário responde ${pt(oppReply.san)}${t.length ? `, atacando ${t.slice(0, 2).join(' e ')}` : ''}${oppReply.san.includes('+') ? ' com xeque' : ''}.`);
        }
      }
      if (bestLine && bestSan) {
        const m0 = material(fen, s);
        const k = Math.min(bestLine.fens.length, 5) - 1;
        const gain = k >= 0 ? material(bestLine.fens[k], s) - m0 : 0;
        if (cls === 'miss' && gain >= 1) bits.push(`O adversário tinha deixado uma chance: ${pt(bestSan)} ganhava ${amount(gain)}.`);
        else if (gain >= 1 && !bits.length) bits.push(`O melhor era ${pt(bestSan)}, ganhando ${amount(gain)}.`);
        else bits.push(`O melhor era ${pt(bestSan)}.`);
      }
      if (bits.length === 1 && bestSan) {
        const hint = m.piece === 'q' && ply < 16 ? 'Tirar a dama cedo costuma custar tempo de desenvolvimento.'
          : m.piece === 'k' && !m.flags.includes('k') && !m.flags.includes('q') && ply < 40 ? 'Mexer o rei sem rocar deixa ele exposto e tira o direito ao roque.'
          : m.piece === 'p' && ['f', 'g', 'h'].includes(m.from[0]) && ply > 10 && ply < 50 ? 'Avançar os peões da frente do seu rei abre caminho para o ataque adversário.'
          : '';
        if (hint) bits.push(hint);
      }
    }
    bits.push(`A avaliação foi de ${fmtEval(before.cp)} para ${fmtEval(after.cp)}.`);
    body = bits.join(' ');
  }
  return { headline, body, bestSan, bestLine, replyLine };
}

/** Explicação de um lance de uma partida revisada. */
export function explain(p: Parsed, r: Review, i: number): Explanation {
  const mv = r.moves[i];
  return explainMove({
    fen: p.fens[i], move: p.moves[i], ply: i, cls: mv.cls, before: r.evals[i], after: r.evals[i + 1],
    openingName: r.opening?.name, bookComment: mv.cls === 'book' ? lessonComment(p.sans, i) : null,
  });
}
