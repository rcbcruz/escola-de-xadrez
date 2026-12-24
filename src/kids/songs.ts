// Músicas dos eventos, em partitura simples: o app toca na hora com sininhos (`music.ts`), sem arquivo de áudio.
// Só melodias de domínio público, anotadas a partir da canção tradicional. Só dados (sem som): o `test:kids` confere os compassos.
import type { SeasonId } from './season';

export type Song = {
  name: string; /** Autor e ano, para conferir o domínio público. */ from: string;
  /** Batidas por minuto e batidas por compasso. */ bpm: number; bar: number;
  /** Notas: `E5` = 1 batida, `/` = meia, `.` = uma e meia, `-` = 2, `--` = 3, `---` = 4, `_` = silêncio. `|` separa compassos. */ tune: string;
  /** Acordes, um por compasso ou dois (`C+G`), na mesma ordem. */ chords: string;
  /** Guizos marcando o tempo. */ bells?: boolean;
};

const JINGLE_VERSE = 'G4 E5 D5 C5 | G4-- G4/ G4/ | G4 E5 D5 C5 | A4--- | A4 F5 E5 D5 | B4--- | G5 G5 F5 D5 | E5--- | G4 E5 D5 C5 | G4--- | G4 E5 D5 C5 | A4-- A4 | A4 F5 E5 D5 | G5 G5 G5 G5 | A5 G5 F5 D5 | C5- G5- ';
const JINGLE_CHORUS = 'E5 E5 E5- | E5 E5 E5- | E5 G5 C5. D5/ | E5--- | F5 F5 F5. F5/ | F5 E5 E5 E5/ E5/ | E5 D5 D5 E5 | D5- G5- | E5 E5 E5- | E5 E5 E5- | E5 G5 C5. D5/ | E5--- | F5 F5 F5. F5/ | F5 E5 E5 E5/ E5/ | G5 G5 F5 D5 | C5---';
const DECK_A = 'G5. F5/ E5 D5 | C5 D5 E5 C5 | D5/ E5/ F5/ D5/ E5. D5/ | C5 B4 C5-';

export const SONGS: Partial<Record<SeasonId, Song[]>> = {
  natal: [
    { name: 'Jingle Bells', from: 'James Pierpont, 1857', bpm: 184, bar: 4, bells: true, tune: `${JINGLE_VERSE}| ${JINGLE_CHORUS}`,
      chords: 'C C C F F G G C C C C F F G G C C C C C F C D G C C C C F C G C' },
    { name: 'Deck the Halls', from: 'melodia galesa do século 16', bpm: 150, bar: 4, bells: true,
      tune: `${DECK_A} | ${DECK_A} | D5. E5/ F5 D5 | E5. F5/ G5 D5 | E5/ F#5/ G5 A5/ B5/ C6 | B5 A5 G5- | G5. F5/ E5 D5 | C5 D5 E5 C5 | A5/ A5/ A5/ A5/ G5. F5/ | E5 D5 C5-`,
      chords: 'C C G+C G+C C C G+C G+C G C+G C+D G C C F+C G+C' },
    { name: 'Noite Feliz', from: 'Franz Xaver Gruber, 1818', bpm: 96, bar: 3,
      tune: 'G4. A4/ G4 | E4-- | G4. A4/ G4 | E4-- | D5- D5 | B4-- | C5- C5 | G4-- | A4- A4 | C5. B4/ A4 | G4. A4/ G4 | E4-- | A4- A4 | C5. B4/ A4 | G4. A4/ G4 | E4-- | D5- D5 | F5. D5/ B4 | C5-- | E5-- | C5. G4/ E4 | G4. F4/ D4 | C4-- | C4--',
      chords: 'C C C C G G C C F F C C F F C C G G C C C G C C' },
  ],
};

const LEN: Record<string, number> = { '': 1, '/': 0.5, '.': 1.5, '-': 2, '--': 3, '---': 4 };
const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
/** `sino` = melodia, `baixo` e `harpa` = acompanhamento, `guizo` = marcação. `t` e `d` em segundos, `v` = volume (0 a 1). */
export type Note = { t: number; d: number; midi: number; v: number; k: 'sino' | 'baixo' | 'harpa' | 'guizo' };

/** Compassos da melodia: [nota MIDI ou null, batidas]. */
export function bars(s: Song): [number | null, number][][] {
  return s.tune.split('|').map(b => b.trim().split(/\s+/).map(x => {
    const m = x.match(/^(_|([A-G])(#?)(\d))(\/|\.|-{0,3})$/); if (!m) throw new Error(`nota estranha: ${x}`);
    return [m[1] === '_' ? null : 12 * (+m[4] + 1) + SEMI[m[2]] + (m[3] ? 1 : 0), LEN[m[5]]];
  }));
}
/** A música inteira em notas com hora marcada, em ordem. */
export function notesOf(s: Song): { notes: Note[]; length: number } {
  const beat = 60 / s.bpm; const out: Note[] = []; const cs = s.chords.split(' '); let t = 0;
  bars(s).forEach((b, i) => {
    let at = 0; for (const [midi, n] of b) { if (midi !== null) out.push({ t: t + at * beat, d: n * beat, midi, v: at === 0 ? 1 : 0.85, k: 'sino' }); at += n; }
    // Acompanhamento: baixo na primeira batida de cada acorde e o acorde quebrado nas outras.
    const parts = cs[i].split('+'); const each = s.bar / parts.length;
    parts.forEach((c, p) => {
      const root = 36 + SEMI[c[0]] + (SEMI[c[0]] < 5 ? 12 : 0); const start = t + p * each * beat; // todos os acordes usados são maiores
      out.push({ t: start, d: each * beat, midi: root, v: 0.6, k: 'baixo' });
      for (let n = 1; n < each; n++) out.push({ t: start + n * beat, d: beat, midi: root + 12 + [4, 7, 4][(n - 1) % 3], v: 0.4, k: 'harpa' });
    });
    if (s.bells) for (let n = 0; n < s.bar; n++) out.push({ t: t + n * beat, d: 0.06, midi: 0, v: n % 2 ? 0.7 : 1, k: 'guizo' });
    t += s.bar * beat;
  });
  return { notes: out.sort((a, b) => a.t - b.t), length: t };
}
