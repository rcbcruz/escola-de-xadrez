/* Web (computador): o Stockfish roda num Web Worker. */
import { useEffect } from 'react';
import { SF_URL, onEngineLine, setTransport, setEngineFailed } from './engine';

export default function EngineHost() {
  useEffect(() => {
    let ok = false;
    let w: Worker | null = null;
    try {
      w = new Worker(URL.createObjectURL(new Blob([`importScripts('${SF_URL}')`], { type: 'text/javascript' })));
      w.onmessage = e => {
        const d = String(e.data);
        if (!ok && d.includes('uciok')) { ok = true; setTransport(cmd => w!.postMessage(cmd)); }
        else if (ok) onEngineLine(d);
      };
      w.onerror = () => { if (!ok) setEngineFailed(); };
      w.postMessage('uci');
    } catch { setEngineFailed(); }
    const t = setTimeout(() => { if (!ok) setEngineFailed(); }, 20000);
    return () => { clearTimeout(t); w?.terminate(); };
  }, []);
  return null;
}
