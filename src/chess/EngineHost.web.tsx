/* Web (computador e app da Tela de Início): o Stockfish roda num Web Worker. */
import { useEffect } from 'react';
import { SF19_JS, SF19_WASM, SF_URL, checkStuck, engineCrashed, setEngineName, onEngineLine, setRestart, setTransport, setEngineFailed } from './engine';

/** Pasta do site (ex.: https://rcbcruz.github.io/escola-de-xadrez/), descoberta pelo endereço do pacote do app. */
function siteBase(): string {
  const s = Array.from(document.scripts).map(x => x.src).find(u => u.includes('/_expo/'));
  return s ? s.slice(0, s.indexOf('_expo/')) : location.origin + '/';
}

/** O motor servido pelo próprio site. A página baixa os arquivos (assim o service worker guarda tudo e funciona sem internet)
 *  e entrega ao worker como blobs. */
let local: { js: string; wasm: string } | null = null;
async function localEngine(): Promise<{ js: string; wasm: string }> {
  if (local) return local;
  const b = siteBase() + 'engine/stockfish-19-lite-single';
  const [js, wasm] = await Promise.all([
    fetch(b + '.js').then(r => { if (!r.ok) throw new Error('js'); return r.text(); }),
    fetch(b + '.wasm').then(r => { if (!r.ok) throw new Error('wasm'); return r.arrayBuffer(); }),
  ]);
  const wasmUrl = URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' }));
  // O Stockfish procura o .wasm no "#" do endereço do worker; o Safari do iPhone não aceita "#" em endereços blob:.
  // Por isso o endereço do .wasm vai escrito direto no código.
  const HASH = 'self.location.hash.substr(1).split(",")';
  const patched = js.includes(HASH) ? js.replace(HASH, JSON.stringify([wasmUrl])) : js;
  local = { js: URL.createObjectURL(new Blob([patched], { type: 'text/javascript' })), wasm: js.includes(HASH) ? '' : wasmUrl };
  return local;
}

function boot(js: string, hash: string, timeoutMs: number, direct = false): Promise<Worker> {
  return new Promise((res, rej) => {
    let w: Worker;
    try { w = new Worker(direct ? js + hash : URL.createObjectURL(new Blob([`importScripts('${js}')`], { type: 'text/javascript' })) + hash); } catch (e) { rej(e); return; }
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
      try { const l = await localEngine(); w = await boot(l.js, l.wasm ? '#' + encodeURIComponent(l.wasm) : '', 20000, true); setEngineName('Stockfish 19 (do site)'); }
      catch {
        try { w = await boot(SF19_JS, '#' + encodeURIComponent(SF19_WASM), 20000); setEngineName('Stockfish 19 (jsDelivr)'); }
        catch { try { w = await boot(SF_URL, '', 20000); setEngineName('Stockfish 10 (reserva)'); } catch { if (alive) { setEngineName('indisponível'); setEngineFailed(); } return; } }
      }
      if (!alive) { w.terminate(); return; }
      const mine = w;
      mine.onmessage = e => onEngineLine(String(e.data));
      mine.onerror = () => { if (alive && w === mine) { mine.terminate(); engineCrashed(); } };
      setTransport(cmd => mine.postMessage(cmd));
    };
    setRestart(() => { try { w?.terminate(); } catch {} w = null; start(); });
    start();
    // Ao voltar para o app (o iPhone pode ter congelado o motor), reinicia se uma análise ficou parada.
    const vis = () => { if (document.visibilityState === 'visible') setTimeout(() => checkStuck(4000), 1500); };
    document.addEventListener('visibilitychange', vis);
    return () => { alive = false; w?.terminate(); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return null;
}
