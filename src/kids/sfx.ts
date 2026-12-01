// Sons curtos do Kids, gerados na hora (sem arquivos): lance, captura, estrela, acerto, erro e vitória.
import { Platform } from 'react-native';

let ctx: AudioContext | null = null;
let on = true;
export const setSfx = (v: boolean) => { on = v; };

function ac(): AudioContext | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const C = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return null;
  if (!ctx) ctx = new C();
  if (ctx!.state === 'suspended') ctx!.resume().catch(() => {});
  return ctx;
}
function tone(f: number, dur: number, at = 0, type: OscillatorType = 'sine', vol = 0.12, slide?: number) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + at; const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}

export function sfx(kind: 'move' | 'capture' | 'star' | 'ok' | 'bad' | 'win' | 'promo') {
  if (!on) return;
  try {
    if (kind === 'move') tone(520, 0.08, 0, 'triangle', 0.1);
    else if (kind === 'capture') { tone(300, 0.12, 0, 'square', 0.06, 160); tone(880, 0.12, 0.05, 'triangle', 0.08, 1320); }
    else if (kind === 'star') { tone(988, 0.1, 0, 'sine', 0.1); tone(1319, 0.16, 0.07, 'sine', 0.1); }
    else if (kind === 'ok') { tone(660, 0.1, 0, 'triangle', 0.1); tone(880, 0.16, 0.08, 'triangle', 0.1); }
    else if (kind === 'bad') tone(220, 0.22, 0, 'sine', 0.1, 170);
    else if (kind === 'promo') [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, i * 0.07, 'triangle', 0.1));
    else if (kind === 'win') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.4 : 0.13, i * 0.11, 'triangle', 0.11));
  } catch {}
}
