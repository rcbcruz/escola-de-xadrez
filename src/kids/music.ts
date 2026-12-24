// Música de fundo dos eventos: uma caixinha de música feita na hora (WebAudio), baixinha, que nunca atrapalha a fala nem a partida.
import { talking } from './ui';
import { audio } from './sfx';
import { hz, Note, notesOf, Song } from './songs';

const GAP = 3; // silêncio entre uma música e outra, em segundos
const AHEAD = 0.9; // quanto deixar agendado: folga para o celular ocupado
/** Volume geral e, com alguém falando, bem mais baixo. */
export const LEVEL = 0.7, DUCK = 0.15;

/** Toca uma nota em `at`. `out` = para onde vai o som (separado para o teste gravar). */
export function ring(c: BaseAudioContext, out: AudioNode, n: Note, at: number) {
  if (n.k === 'guizo') {
    const len = Math.floor(c.sampleRate * 0.07); const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    const s = c.createBufferSource(); s.buffer = buf; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6500;
    const g = c.createGain(); g.gain.value = 0.05 * n.v; s.connect(f); f.connect(g); g.connect(out); s.start(at); return;
  }
  // Sininho: a nota e dois harmônicos que somem antes dela.
  const f = hz(n.midi); const long = n.k === 'sino' ? Math.min(1.6, n.d + 0.7) : n.k === 'baixo' ? Math.min(1.4, n.d + 0.2) : 0.5;
  const parts: [number, number, number][] = n.k === 'sino' ? [[1, 0.13, 1], [2, 0.045, 0.55], [4, 0.014, 0.25]] : n.k === 'baixo' ? [[1, 0.12, 1], [2, 0.03, 0.6]] : [[1, 0.055, 1], [2, 0.012, 0.5]];
  for (const [mul, vol, part] of parts) {
    const o = c.createOscillator(); const g = c.createGain(); o.type = n.k === 'baixo' ? 'triangle' : 'sine'; o.frequency.value = f * mul;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol * n.v, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + long * part);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + long * part + 0.03);
  }
}

let songs: Song[] = []; let song = 0; let notes: Note[] = []; let length = 0; let next = 0; let start = 0;
let timer: ReturnType<typeof setInterval> | null = null; let master: GainNode | null = null;
const load = (i: number) => { song = i % songs.length; const n = notesOf(songs[song]); notes = n.notes; length = n.length; next = 0; };
/** O iPhone só libera o som num toque. */
const unlock = () => { audio(); };

function tick() {
  const c = audio(); if (!c || !master || c.state !== 'running') return;
  const now = c.currentTime;
  master.gain.setTargetAtTime(talking() ? DUCK : LEVEL, now, 0.12);
  if (next >= notes.length && now + AHEAD > start + length + GAP) { start += length + GAP; load(song + 1); }
  // Voltou de uma pausa ou o celular travou: continua daqui, sem correr atrás das notas perdidas.
  if (next < notes.length && start + notes[next].t < now - 0.05) start = now + 0.08 - notes[next].t;
  while (next < notes.length && start + notes[next].t < now + AHEAD) { ring(c, master, notes[next], start + notes[next].t); next++; }
}
/** Começa (ou continua de onde parou) a lista de músicas; `null` abaixa e para. */
export function setMusic(list: Song[] | null) {
  if (!list?.length) {
    if (timer) { clearInterval(timer); timer = null; }
    if (master) { const m = master; master = null; const c = m.context; m.gain.cancelScheduledValues(c.currentTime); m.gain.setTargetAtTime(0, c.currentTime, 0.15); setTimeout(() => m.disconnect(), 1200); }
    if (typeof window !== 'undefined') { window.removeEventListener?.('touchend', unlock); window.removeEventListener?.('click', unlock); }
    return;
  }
  if (timer) return;
  const c = audio(); if (!c) return;
  if (songs !== list) { songs = list; load(0); }
  master = c.createGain(); master.gain.value = 0; master.connect(c.destination);
  start = c.currentTime + 0.4 - (notes[next]?.t ?? length);
  window.addEventListener('touchend', unlock); window.addEventListener('click', unlock);
  timer = setInterval(tick, 200); tick();
}
/** Para os testes: o que está tocando. */
export const nowPlaying = () => (timer && songs.length ? songs[song].name : null);
