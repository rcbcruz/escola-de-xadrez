/* Fila de comandos UCI para o Stockfish. O transporte (Worker na web, WebView no iOS)
   é registrado pelo EngineHost quando o motor fica pronto. */

export type Line = { mp: number; cp?: number; mate?: number; pv: string[]; depth: number };
export type EvalResult = { lines: Line[]; best: string | null };

let send: ((cmd: string) => void) | null = null;
let listener: ((l: string) => void) | null = null;
let readyWaiters: (() => void)[] = [];
let failed = false;
let queue: Promise<unknown> = Promise.resolve();
let currentMultiPv = 1;
let currentSkill = 20;
const stateListeners = new Set<(s: EngineState) => void>();
export type EngineState = 'loading' | 'ready' | 'failed';
let state: EngineState = 'loading';
/** Qual motor carregou (aparece em Ajustes, ajuda a investigar problemas no celular). */
export let engineName = 'carregando';
export function setEngineName(n: string) { engineName = n; }
/** Pedidos urgentes (lance do bot) passam na frente: a análise em andamento é parada e as da fila ficam rasas. */
let urgentWaiting = 0;
let runningUrgent = true;

function setState(s: EngineState) { state = s; stateListeners.forEach(f => f(s)); }
export function engineState() { return state; }
export function onEngineState(f: (s: EngineState) => void) { stateListeners.add(f); return () => { stateListeners.delete(f); }; }

export function setTransport(fn: (cmd: string) => void) {
  send = fn; failed = false;
  fn('uci'); fn('setoption name Hash value 32'); fn('isready');
  currentMultiPv = 1; currentSkill = 20;
  setState('ready');
  const w = readyWaiters; readyWaiters = []; w.forEach(f => f());
}
export function setEngineFailed() { failed = true; setState('failed'); }

/** O EngineHost registra como recriar o motor; usado quando ele trava ou some. */
let restartFn: (() => void) | null = null;
export function setRestart(fn: () => void) { restartFn = fn; }
let abortRun: ((e: Error) => void) | null = null;
let runStarted = 0;
function restart() {
  if (!restartFn) return;
  // Se havia uma análise em andamento, ela é cancelada na hora (e repetida por `evaluate`).
  const ab = abortRun; abortRun = null; if (ab) ab(new Error('motor reiniciado'));
  send = null; listener = null; failed = false; setState('loading');
  restartFn();
}
/** Reinicia o motor se uma análise está parada há tempo demais (por exemplo, o iPhone congelou o app em segundo plano). */
export function checkStuck(maxMs = 8000) { if (abortRun && Date.now() - runStarted > maxMs) restart(); }
/** Chamado pelo EngineHost quando o worker do motor morre: reinicia já, sem esperar o tempo esgotar. */
export function engineCrashed() { restart(); }
export function onEngineLine(l: string) { if (listener) listener(l); }

function waitReady(): Promise<void> {
  if (send) return Promise.resolve();
  if (failed) return Promise.reject(new Error('motor indisponível'));
  return new Promise((res, rej) => {
    readyWaiters.push(res);
    setTimeout(() => rej(new Error('motor não carregou')), 30000);
  });
}

function run(fen: string, depth: number, multipv: number, skill: number, urgent = false): Promise<EvalResult> {
  if (!urgent && urgentWaiting > 0) depth = 1;
  runningUrgent = urgent;
  return new Promise((res, rej) => {
    const lines = new Map<number, Line>();
    // Tempo máximo proporcional à profundidade: lances do bot (rasos) não ficam presos um minuto.
    const limit = depth <= 8 ? 12000 : depth <= 14 ? 30000 : 60000;
    const to = setTimeout(() => { listener = null; abortRun = null; rej(new Error('tempo esgotado')); restart(); }, limit);
    runStarted = Date.now();
    abortRun = e => { clearTimeout(to); listener = null; rej(e); };
    listener = (l: string) => {
      if (l.startsWith('info') && l.includes(' pv ') && l.includes(' score ') && !/ (lower|upper)bound/.test(l)) {
        const d = +(l.match(/ depth (\d+)/)?.[1] ?? 0);
        const mp = +(l.match(/ multipv (\d+)/)?.[1] ?? 1);
        const sc = l.match(/ score (cp|mate) (-?\d+)/);
        const pv = l.split(' pv ')[1]?.trim().split(/\s+/) ?? [];
        if (!sc) return;
        const line: Line = { mp, depth: d, pv };
        if (sc[1] === 'cp') line.cp = +sc[2]; else line.mate = +sc[2];
        lines.set(mp, line);
      } else if (l.startsWith('bestmove')) {
        clearTimeout(to); listener = null; abortRun = null;
        const b = l.split(/\s+/)[1];
        res({ lines: [...lines.values()].sort((a, c) => a.mp - c.mp), best: b && b !== '(none)' ? b : null });
      }
    };
    if (skill !== currentSkill) { send!(`setoption name Skill Level value ${skill}`); currentSkill = skill; }
    if (multipv !== currentMultiPv) { send!(`setoption name MultiPV value ${multipv}`); currentMultiPv = multipv; }
    send!('position fen ' + fen);
    send!('go depth ' + depth);
  });
}

/** Avalia uma posição. Os resultados de "cp" e "mate" vêm do ponto de vista de quem joga. */
export function evaluate(fen: string, depth = 14, multipv = 1, skill = 20, urgent = false): Promise<EvalResult> {
  // Se o motor travar ou morrer no meio, tenta mais uma vez com o motor reiniciado.
  const once = () => waitReady().then(() => run(fen, depth, multipv, skill, urgent));
  if (urgent) { urgentWaiting++; if (abortRun && !runningUrgent && send) send('stop'); }
  let p = queue.then(() => once().catch(() => once()));
  if (urgent) p = p.finally(() => { urgentWaiting--; });
  queue = p.catch(() => undefined);
  return p;
}

/** Resolve com null se a promessa demorar mais que `ms`. */
export function within<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p.catch(() => null), new Promise<null>(r => setTimeout(() => r(null), ms))]);
}

/** Stockfish 19 lite (WASM, um núcleo): forte, leve (≈1,7 MB) e roda no iPhone e no navegador. */
export const SF19_JS = 'https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/stockfish-19-lite-single.js';
export const SF19_WASM = 'https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/stockfish-19-lite-single.wasm';
/** Reserva: Stockfish 10 em asm.js, para aparelhos sem WebAssembly. */
export const SF_URL = 'https://cdn.jsdelivr.net/npm/stockfish@10.0.2/src/stockfish.asm.js';
