/* Web (computador e app da Tela de Início): o Stockfish roda num Web Worker. */
import { useEffect } from 'react';
import { SF19_JS, SF19_WASM, SF_URL, onEngineLine, setRestart, setTransport, setEngineFailed } from './engine';

function boot(js: string, hash: string, timeoutMs: number): Promise<Worker> {
  return new Promise((res, rej) => {
    let w: Worker;
    try { w = new Worker(URL.createObjectURL(new Blob([`importScripts('${js}')`], { type: 'text/javascript' })) + hash); } catch (e) { rej(e); return; }
    const to = setTimeout(() => { w.terminate(); rej(new Error('timeout')); }, timeoutMs);
    w.onmessage = e => { if (String(e.data).includes('uciok')) { clearTimeout(to); res(w); } };
    w.onerror = ev => { ev.preventDefault?.(); clearTimeout(to); w.terminate(); rej(new Error('erro')); };
    w.postMessage('uci');
  });
}

export default function EngineHost() {
  useEffect(() => {
    let w: Worker | null = null; let alive = true;
    const start = async () => {
      try { w = await boot(SF19_JS, '#' + encodeURIComponent(SF19_WASM), 20000); }
      catch { try { w = await boot(SF_URL, '', 20000); } catch { if (alive) setEngineFailed(); return; } }
      if (!alive) { w.terminate(); return; }
      const mine = w;
      mine.onmessage = e => onEngineLine(String(e.data));
      mine.onerror = () => { if (alive && w === mine) { w = null; mine.terminate(); start(); } };
      setTransport(cmd => mine.postMessage(cmd));
    };
    setRestart(() => { try { w?.terminate(); } catch {} w = null; start(); });
    start();
    return () => { alive = false; w?.terminate(); };
  }, []);
  return null;
}
