import { Chess, Move } from 'chess.js';

export type GameRec = {
  id: string; pgn: string; white: string; black: string; whiteElo?: string; blackElo?: string;
  result: string; date: string; timeControl?: string; timeClass?: string; url?: string; endTime?: number;
  source: 'chesscom' | 'pgn' | 'sample' | 'bot'; termination?: string;
};
export type Parsed = { rec: GameRec; sans: string[]; moves: Move[]; fens: string[]; clocks: (string | null)[] };

function hash(s: string) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

export function recFromPgn(pgn: string, source: GameRec['source'] = 'pgn', extra: Partial<GameRec> = {}): GameRec | null {
  const c = new Chess();
  try { c.loadPgn(pgn); } catch { return null; }
  if (!c.history().length) return null;
  const h = c.getHeaders() as Record<string, string>;
  const date = (h.UTCDate || h.Date || '').replace(/\?/g, '').replace(/\.$/, '');
  return {
    id: extra.id || h.Link || hash(pgn),
    pgn, white: h.White || 'Brancas', black: h.Black || 'Pretas', whiteElo: h.WhiteElo, blackElo: h.BlackElo,
    result: h.Result || '*', date, timeControl: h.TimeControl, url: h.Link, termination: h.Termination,
    source, ...extra,
  };
}

export function splitPgn(txt: string): string[] {
  return txt.replace(/\r/g, '').split(/\n\s*\n(?=\[Event )/).map(s => s.trim()).filter(s => s.length > 8);
}

export function parseGame(rec: GameRec): Parsed | null {
  const c = new Chess();
  try { c.loadPgn(rec.pgn); } catch { return null; }
  const moves = c.history({ verbose: true }) as Move[];
  const comments = new Map((c.getComments() || []).map(x => [x.fen, x.comment || '']));
  const fens = [moves.length ? moves[0].before : c.fen()];
  const clocks: (string | null)[] = [];
  for (const m of moves) {
    fens.push(m.after);
    const cm = comments.get(m.after) || '';
    const k = cm.match(/\[%clk ([\d:.]+)\]/);
    clocks.push(k ? k[1].replace(/\.\d+$/, '').replace(/^0:/, '') : null);
  }
  return { rec, sans: moves.map(m => m.san), moves, fens, clocks };
}

export function resultFor(rec: GameRec, side: 'w' | 'b' | null): 'win' | 'loss' | 'draw' | null {
  if (!side) return null;
  if (rec.result === '1/2-1/2') return 'draw';
  if (rec.result === '1-0') return side === 'w' ? 'win' : 'loss';
  if (rec.result === '0-1') return side === 'b' ? 'win' : 'loss';
  return null;
}
export function sideOf(rec: GameRec, user: string): 'w' | 'b' | null {
  const u = user.trim().toLowerCase(); if (!u) return null;
  if (rec.white.toLowerCase() === u) return 'w';
  if (rec.black.toLowerCase() === u) return 'b';
  return null;
}
export function timeLabel(rec: GameRec): string {
  const tc = rec.timeControl; if (!tc || tc === '-') return '';
  if (tc.includes('/')) return 'Diária';
  const [base, inc] = tc.split('+').map(Number);
  const m = Math.round(base / 60);
  const kind = rec.timeClass === 'bullet' || base < 180 ? 'Bullet' : rec.timeClass === 'blitz' || base < 600 ? 'Blitz' : 'Rápida';
  return `${kind} ${m >= 1 ? m : base + 's'}${inc ? '+' + inc : ''}`;
}
export function fmtDate(d: string) {
  const m = d.match(/(\d{4})\.(\d{2})\.(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : d;
}
