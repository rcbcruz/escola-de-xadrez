import { GameRec, recFromPgn } from '../chess/game';

const BASE = 'https://api.chess.com/pub/player/';

export async function fetchArchives(user: string): Promise<string[]> {
  const r = await fetch(BASE + encodeURIComponent(user.trim().toLowerCase()) + '/games/archives');
  if (r.status === 404) throw new Error('Usuário não encontrado no chess.com.');
  if (!r.ok) throw new Error('O chess.com não respondeu. Tente de novo em instantes.');
  const j = await r.json();
  return (j.archives || []).slice().reverse();
}

export async function fetchMonth(url: string): Promise<GameRec[]> {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Não consegui baixar as partidas deste mês.');
  const j = await r.json();
  const out: GameRec[] = [];
  for (const g of (j.games || []).slice().reverse()) {
    if (!g.pgn || (g.rules && g.rules !== 'chess')) continue;
    const rec = recFromPgn(g.pgn, 'chesscom', {
      id: g.url || g.uuid, url: g.url, timeClass: g.time_class, endTime: g.end_time,
      whiteElo: g.white?.rating ? String(g.white.rating) : undefined,
      blackElo: g.black?.rating ? String(g.black.rating) : undefined,
    });
    if (rec) out.push(rec);
  }
  return out;
}

export function monthLabel(url: string) {
  const m = url.match(/(\d{4})\/(\d{2})$/);
  if (!m) return url;
  const names = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  return `${names[+m[2] - 1]} de ${m[1]}`;
}
