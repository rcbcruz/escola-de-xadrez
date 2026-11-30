// Transforma a versão web num app instalável que funciona sem internet:
// metadados da Tela de Início, manifest, e um service worker que guarda o app e o Stockfish no aparelho.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const BASE = '/escola-de-xadrez/';
const DIST = 'dist';
const file = join(DIST, 'index.html');
let html = readFileSync(file, 'utf8');

html = html.replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no" />');
const head = `
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="rcpolgar" />
    <meta name="theme-color" content="#0e1f18" />
    <link rel="apple-touch-icon" href="${BASE}apple-touch-icon.png" />
    <link rel="manifest" href="${BASE}manifest.webmanifest" />
    <style>html,body{background:#0e1f18;overscroll-behavior:none;-webkit-tap-highlight-color:transparent;overflow:hidden}
      /* No app da Tela de Início do iPhone (barra de status translúcida), height:100% fica mais curto que a tela e o rodapé sobe. Fixar o #root nas quatro bordas ocupa a tela inteira. */
      #root{position:fixed;top:0;right:0;bottom:0;left:0;height:auto}</style>
    <script>
      window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.__installPrompt = e; window.dispatchEvent(new Event('rc-install')); });
      if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('${BASE}sw.js', { scope: '${BASE}' }).catch(function () {}); });
    </script>
  </head>`;
html = html.replace('</head>', head);
writeFileSync(file, html);

writeFileSync(join(DIST, 'manifest.webmanifest'), JSON.stringify({
  id: BASE,
  name: 'rcpolgar xadrez',
  short_name: 'rcpolgar',
  description: 'Treino de xadrez: revisão das suas partidas, táticas, finais, aberturas e um plano para subir de rating.',
  lang: 'pt-BR',
  start_url: BASE,
  scope: BASE,
  display: 'standalone',
  orientation: 'any',
  background_color: '#0e1f18',
  theme_color: '#0e1f18',
  icons: [
    { src: `${BASE}icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `${BASE}icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: `${BASE}icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));

// Lista de tudo o que o app precisa para abrir sem internet.
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(DIST).filter(p => !/(^|\/)(sw\.js|metadata\.json|COPYING\.txt)$/.test(p));
const hash = createHash('sha256');
for (const p of files.sort()) hash.update(p).update(readFileSync(p));
const version = 'rc-' + hash.digest('hex').slice(0, 12);
const urls = files.map(p => BASE + relative(DIST, p).split('\\').join('/')).map(u => (u.endsWith('/index.html') ? u.slice(0, -'index.html'.length) : u));

writeFileSync(join(DIST, 'sw.js'), `// Gerado por scripts/pwa.mjs. Guarda o app e o motor no aparelho; sem internet, abre do cache.
const VERSION = ${JSON.stringify(version)};
const BASE = ${JSON.stringify(BASE)};
const FILES = ${JSON.stringify(urls, null, 0)};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return; // chess.com, Lichess etc. vão direto à internet
  if (req.mode === 'navigate') {
    // Página: tenta a versão nova; sem internet, usa a guardada.
    e.respondWith(fetch(req).catch(() => caches.match(BASE)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  })));
});
`);
console.log(`PWA: index.html, manifest e service worker (${urls.length} arquivos, ${version}) prontos.`);
