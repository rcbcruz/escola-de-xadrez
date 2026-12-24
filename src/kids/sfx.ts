// Sons curtos do Kids, gerados na hora (sem arquivos): lance, captura, estrela, acerto, erro e vitória.
import { Platform } from 'react-native';
import { isCalm } from './motion';

let ctx: AudioContext | null = null;
let on = true;
export const setSfx = (v: boolean) => { on = v; };

function ac(): AudioContext | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const C = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return null;
  if (!ctx) ctx = new C();
  // No iPhone também existe 'interrupted' (ligação, tela bloqueada): só 'running' toca.
  if (ctx!.state !== 'running') ctx!.resume().catch(() => {});
  return ctx;
}
/** O aparelho de som do app (um só: o iPhone limita), para a música de fundo. */
export const audio = ac;
function tone(f: number, dur: number, at = 0, type: OscillatorType = 'sine', vol = 0.12, slide?: number) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + at; const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}

export type Sfx = 'hit' | 'roar' | 'alert' | 'gift' | 'wave' | 'chick' | 'fireworks' | 'balloon' | 'stomp' | 'zap' | 'splash' | 'fire' | 'crack' | 'boo' | 'beam' | 'fly' | 'twister' | 'move' | 'capture' | 'star' | 'ok' | 'bad' | 'win' | 'promo' | 'fall' | 'warp' | 'slide' | 'giggle' | 'pop' | 'magic' | 'whoosh' | 'open' | 'aww' | 'thunder' | 'boss' | 'friend' | 'mate' | 'matebot' | 'rival' | 'draw';
/** Ruído filtrado que cai devagar: um trovão de desenho animado (sem susto: volume baixo). */
/** Ruído curto com filtro (água, fogo, gelo quebrando). */
function noise(at: number, dur: number, vol: number, type: BiquadFilterType, freq: number, to?: number) {
  const c = ac(); if (!c) return;
  const n = Math.floor(c.sampleRate * dur); const buf = c.createBuffer(1, n, c.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = type; const t0 = c.currentTime + at; f.frequency.setValueAtTime(freq, t0); if (to) f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(c.destination); src.start(t0);
}
function rumble(at = 0, dur = 1.3, vol = 0.18) {
  const c = ac(); if (!c) return;
  const n = Math.floor(c.sampleRate * dur); const buf = c.createBuffer(1, n, c.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
  const g = c.createGain(); const t0 = c.currentTime + at; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(c.destination); src.start(t0);
}

/** Vibração curta para cada evento (Android e app de loja; o Safari do iPhone não vibra). */
const BUZZ: Partial<Record<Sfx, number | number[]>> = { thunder: [60, 40, 120], aww: [15, 80, 15], open: [20, 30, 40], capture: 30, star: 15, bad: [12, 60, 12], win: [40, 60, 40, 60, 120], promo: [30, 40, 30], fall: [20, 40, 60], warp: 25 };
function buzz(kind: Sfx) {
  const p = BUZZ[kind]; if (p == null || (kind === 'capture' && !isCalm()) || // com animação, a vibração vem na pancada
     Platform.OS !== 'web' || typeof navigator === 'undefined') return;
  try { (navigator as any).vibrate?.(p); } catch {}
}

/** Musiquinha de cada peça, que lembra o jeito dela andar. */
export function jingle(kind: 'p' | 'r' | 'b' | 'n' | 'q' | 'k') {
  if (!on) return;
  try {
    const N: Record<string, [number, number][]> = {
      p: [[523, 0], [587, 0.14], [659, 0.28]],                 // peão: passinhos para frente
      r: [[392, 0], [392, 0.12], [392, 0.24], [523, 0.36]],    // torre: reto, reto, reto
      b: [[784, 0], [698, 0.1], [659, 0.2], [587, 0.3]],       // bispo: escorrega na diagonal
      n: [[523, 0], [659, 0.12], [784, 0.24], [698, 0.42]],    // cavalo: dois e um, upa
      q: [[523, 0], [659, 0.08], [784, 0.16], [1047, 0.24], [1319, 0.34]], // rainha: brilho para todo lado
      k: [[392, 0], [440, 0.3]],                               // rei: um passinho de cada vez
    };
    N[kind].forEach(([f, t]) => tone(f, 0.16, t, 'triangle', 0.1));
  } catch {}
}

/** Estrela da tela de vitória: cada uma toca mais aguda que a anterior. */
export function chime(i: number) {
  if (!on) return;
  try { const f = [784, 988, 1175][i] ?? 1175; tone(f, 0.18, 0, 'sine', 0.11); tone(f * 1.5, 0.28, 0.08, 'sine', 0.07); tone(f * 2, 0.22, 0.16, 'triangle', 0.04); } catch {}
  try { (navigator as any).vibrate?.(18); } catch {}
}

/** Moedas chegando no selo: uma escadinha curta (até 0,5 s) que sobe com elas, uma nota por moeda. */
export function coinSound(n: number) {
  if (!on) return;
  try { [1175, 1319, 1568, 1760, 2349].slice(-Math.max(1, Math.min(5, n))).forEach((f, i, a) => { const last = i === a.length - 1; tone(f, last ? 0.24 : 0.1, i * 0.08, 'triangle', 0.055); if (last) tone(f * 1.5, 0.2, i * 0.08 + 0.02, 'sine', 0.025); }); } catch {}
}

/** Pancada da captura, com o peso da peça: 0 peão, 1 cavalo ou bispo, 2 torre, 3 rainha. */
export function hitSound(power: number) {
  if (!on) return;
  try { (navigator as any).vibrate?.([25 + power * 20, 30, 15 + power * 15]); } catch {}
  try {
    tone(170 - power * 18, 0.2 + power * 0.06, 0, 'sine', 0.2, 50); noise(0, 0.1 + power * 0.03, 0.22, 'lowpass', 1700, 280);
    tone(1175 + power * 120, 0.09, 0.02, 'triangle', 0.06, 700);
    if (power >= 2) rumble(0.02, 0.5 + power * 0.15, 0.1);
    if (power >= 3) [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.16, 0.12 + i * 0.07, 'triangle', 0.07));
  } catch {}
}

export function sfx(kind: Sfx) {
  if (!on) return;
  buzz(kind);
  try {
    // Capturas de cada conjunto de peças.
    if (kind === 'zap') { tone(1400, 0.08, 0, 'square', 0.05, 300); tone(900, 0.08, 0.07, 'square', 0.05, 200); [1800, 2400, 2000].forEach((f, i) => tone(f, 0.05, 0.16 + i * 0.05, 'triangle', 0.05)); }
    else if (kind === 'splash') { noise(0, 0.5, 0.25, 'bandpass', 1200, 400); tone(600, 0.18, 0.02, 'sine', 0.08, 180); [900, 1200, 1500].forEach((f, i) => tone(f, 0.06, 0.2 + i * 0.07, 'sine', 0.05)); }
    else if (kind === 'fire') { noise(0, 0.7, 0.22, 'lowpass', 1800, 300); tone(140, 0.5, 0, 'sawtooth', 0.04, 70); }
    else if (kind === 'crack') { noise(0, 0.12, 0.25, 'highpass', 3000); [2637, 3136, 2349, 2794].forEach((f, i) => tone(f, 0.12, 0.08 + i * 0.06, 'sine', 0.05)); }
    else if (kind === 'boo') { tone(330, 0.5, 0, 'sine', 0.1, 220); tone(336, 0.5, 0, 'sine', 0.06, 226); tone(880, 0.3, 0.4, 'sine', 0.04, 1600); }
    else if (kind === 'beam') { tone(200, 0.7, 0, 'sine', 0.08, 1600); tone(400, 0.7, 0.05, 'triangle', 0.04, 2400); }
    else if (kind === 'fly') { tone(260, 0.5, 0, 'sawtooth', 0.03, 900); tone(520, 0.4, 0.1, 'sine', 0.05, 1400); }
    else if (kind === 'twister') { noise(0, 0.8, 0.18, 'bandpass', 400, 2400); tone(200, 0.8, 0, 'sine', 0.04, 600); }
    else if (kind === 'gift') { tone(300, 0.2, 0, 'triangle', 0.09, 700); [1568, 1976, 2349, 1976, 2349, 2637].forEach((f, i) => tone(f, 0.14, 0.42 + i * 0.07, 'sine', 0.05)); }
    else if (kind === 'wave') { noise(0, 0.9, 0.2, 'bandpass', 500, 1600); noise(0.45, 0.6, 0.14, 'highpass', 2200, 900); }
    else if (kind === 'chick') { noise(0, 0.08, 0.2, 'highpass', 2600); [2100, 2500, 2200].forEach((f, i) => tone(f, 0.08, 0.12 + i * 0.12, 'sine', 0.07, f * 1.25)); }
    else if (kind === 'fireworks') { tone(400, 0.45, 0, 'sine', 0.06, 1800); noise(0.48, 0.5, 0.24, 'lowpass', 1400, 200); [2637, 3136, 2093, 2794].forEach((f, i) => tone(f, 0.08, 0.6 + i * 0.07, 'triangle', 0.035)); }
    else if (kind === 'balloon') { [0, 0.09, 0.17].forEach((t, i) => { noise(t, 0.06, 0.24, 'highpass', 1200 + i * 500); tone(500 + i * 120, 0.05, t, 'square', 0.04, 120); }); }
    else if (kind === 'stomp') { tone(120, 0.22, 0, 'sine', 0.2, 50); noise(0, 0.14, 0.14, 'lowpass', 500, 120); }
    else if (kind === 'move') tone(520, 0.08, 0, 'triangle', 0.1);
    // O ataque vem antes da pancada: aqui só o vento de quem vem chegando (o impacto toca em `hitSound`).
    else if (kind === 'capture' && !isCalm()) { noise(0, 0.34, 0.12, 'bandpass', 500, 2600); tone(240, 0.32, 0, 'triangle', 0.05, 620); }
    else if (kind === 'hit') { tone(150, 0.2, 0, 'sine', 0.2, 52); noise(0, 0.1, 0.2, 'lowpass', 1500, 300); }
    else if (kind === 'roar') { tone(180, 0.6, 0, 'sawtooth', 0.06, 75); tone(120, 0.6, 0.03, 'square', 0.03, 60); noise(0, 0.6, 0.14, 'lowpass', 900, 250); }
    else if (kind === 'alert') { [[784, 0], [988, 0.11], [784, 0.22]].forEach(([f, t]) => tone(f, 0.12, t, 'triangle', 0.09)); }
    else if (kind === 'capture') { tone(300, 0.12, 0, 'square', 0.06, 160); tone(880, 0.12, 0.05, 'triangle', 0.08, 1320); }
    else if (kind === 'star') { tone(988, 0.1, 0, 'sine', 0.1); tone(1319, 0.16, 0.07, 'sine', 0.1); }
    else if (kind === 'ok') { tone(660, 0.1, 0, 'triangle', 0.1); tone(880, 0.16, 0.08, 'triangle', 0.1); }
    else if (kind === 'bad') tone(220, 0.22, 0, 'sine', 0.1, 170);
    else if (kind === 'promo') [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, i * 0.07, 'triangle', 0.1));
    else if (kind === 'magic') [1047, 1319, 1568, 2093, 1568, 2093].forEach((f, i) => tone(f, 0.18, i * 0.06, 'sine', 0.06));
    else if (kind === 'whoosh') { tone(180, 0.6, 0, 'sawtooth', 0.025, 520); tone(240, 0.6, 0.15, 'sawtooth', 0.02, 120); }
    else if (kind === 'open') { tone(220, 0.25, 0, 'triangle', 0.1, 330); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 0.2 + i * 0.09, 'sine', 0.09)); }
    else if (kind === 'giggle') [880, 1046, 932, 1175, 988].forEach((f, i) => tone(f, 0.07, i * 0.075, 'sine', 0.09, f * 1.12));
    else if (kind === 'thunder') { rumble(0, 1.4, 0.2); tone(70, 0.6, 0, 'sawtooth', 0.04, 45); }
    // Xeque-mate da criança: acorde alegre. Do robô: duas notas graves e macias, sem susto.
    else if (kind === 'mate') [523, 659, 784, 1047].forEach(f => tone(f, 0.55, 0, 'triangle', 0.07));
    else if (kind === 'matebot') { tone(262, 0.4, 0, 'sine', 0.09); tone(196, 0.6, 0.3, 'sine', 0.09); }
    // Jogada do adversário: o mesmo toque da jogada da criança, mais grave.
    else if (kind === 'rival') tone(370, 0.09, 0, 'triangle', 0.1);
    // Empate: duas notas iguais, nem festa nem tristeza.
    else if (kind === 'draw') { tone(440, 0.18, 0, 'triangle', 0.09); tone(440, 0.3, 0.24, 'triangle', 0.09); }
    else if (kind === 'boss') { [[196, 0], [185, 0.28], [175, 0.56], [131, 0.84]].forEach(([f, t]) => tone(f, 0.32, t, 'square', 0.05)); }
    else if (kind === 'friend') { [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.38]].forEach(([f, t]) => tone(f, 0.22, t, 'triangle', 0.1)); }
    else if (kind === 'aww') { tone(523, 0.22, 0, 'triangle', 0.09, 494); tone(440, 0.45, 0.24, 'triangle', 0.09, 392); }
    else if (kind === 'pop') tone(420, 0.09, 0, 'sine', 0.12, 900);
    else if (kind === 'fall') tone(700, 0.55, 0, 'sine', 0.11, 110);
    else if (kind === 'warp') { tone(300, 0.25, 0, 'sine', 0.09, 1200); tone(1200, 0.2, 0.2, 'sine', 0.07, 600); }
    else if (kind === 'slide') tone(1500, 0.25, 0, 'triangle', 0.05, 900);
    else if (kind === 'win') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.4 : 0.13, i * 0.11, 'triangle', 0.11));
  } catch {}
}
