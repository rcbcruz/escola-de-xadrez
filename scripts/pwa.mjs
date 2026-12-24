// Transforma a versão web num app instalável que funciona sem internet:
// metadados da Tela de Início, manifest, e um service worker que guarda o app e o Stockfish no aparelho.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const BASE = '/escola-de-xadrez/';
const DIST = 'dist';
const SITE = 'https://rcbcruz.github.io';
const KIDS_ABOUT = 'Um jogo que ensina xadrez brincando, uma peça de cada vez. De 4 a 12 anos, sem anúncios e sem compras.';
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
      if ('serviceWorker' in navigator) window.addEventListener('load', function () { var had = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('${BASE}sw.js', { scope: '${BASE}' }).catch(function () {}); navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) { had = false; location.reload(); } }); });
    </script>
  </head>`;
html = html.replace('</head>', head);

// Tela de abertura animada (um cavalo pulando em L num tabuleiro de madeira) até o app carregar,
// e o ajuste de altura do app da Tela de Início do iPhone.
const K = 'M20.5 44.5 L26.5 33.5 L18.5 35 Q12 35.8 11.6 30.6 L12 27.6 L24.6 14.6 L28.4 7.6 L33.4 12 Q49 15.4 49 32.6 L49 44.5 Z';
let cells = '';
for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) cells += `<rect x="${c * 30}" y="${r * 30}" width="30" height="30" fill="${(r + c) % 2 ? '#a97a50' : '#ecd6ac'}"/>`;
const splash = `
    <div id="splash" aria-label="Carregando o rcpolgar">
      <div class="sp-board">
        <svg width="120" height="120" viewBox="0 0 120 120">${cells}</svg>
        <div class="sp-k"><div class="sp-lift"><svg width="30" height="30" viewBox="0 0 64 64"><rect x="14.5" y="48.5" width="35" height="7" rx="3.5" fill="#0e1f18"/><path d="${K}" fill="#0e1f18" stroke="#ffd25e" stroke-width="3.5" stroke-linejoin="round"/><circle cx="25" cy="21.6" r="2.4" fill="#ffd25e"/></svg></div></div>
      </div>
      <div class="sp-word">rcpolgar</div>
      <div class="sp-sub">arrumando as peças…</div>
    </div>
    <style>
      #splash{position:fixed;inset:0;z-index:9999;background:#0e1f18;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;transition:opacity .4s ease, transform .4s ease;font-family:-apple-system,system-ui,'Segoe UI',sans-serif}
      #splash.out{opacity:0;transform:scale(1.04);pointer-events:none}
      .sp-board{position:relative;width:120px;height:120px;border-radius:10px;overflow:hidden;box-shadow:0 0 0 4px #1c3429, 0 18px 40px rgba(0,0,0,.45)}
      .sp-k{position:absolute;left:0;top:0;width:30px;height:30px;animation:sp-hop 2.4s cubic-bezier(.5,0,.3,1) infinite}
      .sp-lift{animation:sp-lift 2.4s ease-in-out infinite}
      @keyframes sp-hop{0%,14%{transform:translate(0,90px)}25%,39%{transform:translate(30px,30px)}50%,64%{transform:translate(90px,0)}75%,89%{transform:translate(60px,60px)}100%{transform:translate(0,90px)}}
      @keyframes sp-lift{0%,14%,25%,39%,50%,64%,75%,89%,100%{transform:scale(1)}19%,44%,69%,94%{transform:scale(1.35)}}
      .sp-word{color:#eeede3;font-weight:800;font-size:26px;letter-spacing:.5px;font-stretch:125%}
      .sp-sub{color:#a2b2a6;font-size:14px;margin-top:-10px}
      @media (prefers-reduced-motion: reduce){.sp-k,.sp-lift{animation:none;transform:translate(30px,30px)}}
    </style>
    <script>
      window.__t0 = Date.now();
      window.__hideSplash = function () {
        var s = document.getElementById('splash'); if (!s || s.classList.contains('out')) return;
        setTimeout(function () { s.classList.add('out'); setTimeout(function () { s.remove(); }, 450); }, Math.max(0, 1300 - (Date.now() - window.__t0)));
      };
      setTimeout(function () { window.__hideSplash(); }, 12000);
      // App da Tela de Início do iPhone (barra de status translúcida): o iOS calcula 100% e "bottom:0" com uma altura menor
      // que a tela (falta a altura da barra de status), e sobra uma faixa embaixo. Como o app começa no topo da tela,
      // a altura certa é sempre a da tela inteira: fixamos em pixels.
      function fitIOS() {
        var r = document.getElementById('root'); if (!r || !navigator.standalone) return;
        var portrait = window.matchMedia('(orientation: portrait)').matches;
        var h = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
        var de = document.documentElement;
        de.style.height = h + 'px'; document.body.style.height = h + 'px';
        r.style.bottom = 'auto'; r.style.height = h + 'px';
        window.__fit = { h: h, inner: window.innerHeight, client: de.clientHeight };
      }
      fitIOS();
      document.addEventListener('DOMContentLoaded', fitIOS);
      window.addEventListener('resize', fitIOS);
      window.addEventListener('orientationchange', function () { setTimeout(fitIOS, 250); });
    </script>
  </body>`;
html = html.replace('</body>', splash);
writeFileSync(file, html);

// Xequinho separado: /xequinho/ abre só a parte infantil, com nome, cores, ícone e abertura próprios.
const letters = [['X', '#ff6b6b'], ['e', '#ffc93c'], ['q', '#5cb86a'], ['u', '#7cc8ff'], ['i', '#9b7fe0'], ['n', '#ff9a3d'], ['h', '#ff6b8a'], ['o', '#ffc93c']]
  .map(([c, col], i) => `<span style="color:${col};animation-delay:${i * 0.09}s">${c}</span>`).join('');
const kidsSplash = `
    <div id="splash" aria-label="Carregando o Xequinho">
      <div class="xq-star">★</div>
      <div class="xq-word">${letters}</div>
      <div class="xq-sub">acordando as peças…</div>
    </div>
    <style>
      #splash{position:fixed;inset:0;z-index:9999;background:linear-gradient(#7cc8ff,#bfe6ff);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;transition:opacity .4s ease, transform .4s ease;font-family:Fredoka,'Arial Rounded MT Bold',system-ui,sans-serif}
      #splash.out{opacity:0;transform:scale(1.04);pointer-events:none}
      .xq-star{font-size:64px;color:#ffc93c;-webkit-text-stroke:3px #26324d;animation:xq-spin 2.4s ease-in-out infinite}
      .xq-word{font-size:52px;font-weight:800;letter-spacing:1px;-webkit-text-stroke:3px #26324d;paint-order:stroke fill}
      .xq-word span{display:inline-block;animation:xq-hop 1.6s ease-in-out infinite}
      .xq-sub{color:#26324d;font-size:16px;font-weight:600}
      @keyframes xq-hop{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-12px)}}
      @keyframes xq-spin{0%,100%{transform:rotate(-12deg) scale(1)}50%{transform:rotate(12deg) scale(1.12)}}
      @media (prefers-reduced-motion: reduce){.xq-word span,.xq-star{animation:none}}
    </style>
    <script>`;
let kids = html
  .replace('<head>', '<head>\n    <script>window.__XEQUINHO__ = true;</script>')
  .replace(/<title>[^<]*<\/title>/, '<title>Xequinho</title>')
  .replace('content="rcpolgar"', 'content="Xequinho"')
  .replace('<meta name="theme-color" content="#0e1f18" />', '<meta name="theme-color" content="#7cc8ff" />')
  // Cartão que aparece ao mandar o link no WhatsApp e nas redes.
  .replace('</head>', `    <meta name="description" content="${KIDS_ABOUT}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Xequinho" />
    <meta property="og:title" content="Xequinho: xadrez para crianças" />
    <meta property="og:description" content="${KIDS_ABOUT}" />
    <meta property="og:url" content="${SITE}${BASE}xequinho/" />
    <meta property="og:image" content="${SITE}${BASE}xequinho-og.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="pt_BR" />
    <meta name="twitter:card" content="summary_large_image" />
  </head>`)
  .replace(`${BASE}apple-touch-icon.png`, `${BASE}xequinho-touch.png`)
  .replace(`${BASE}manifest.webmanifest`, `${BASE}xequinho.webmanifest`)
  .replace('html,body{background:#0e1f18;', 'html,body{background:#7cc8ff;');
kids = kids.slice(0, kids.indexOf('<div id="splash"')) + kidsSplash.trimStart() + kids.slice(kids.indexOf('<script>', kids.indexOf('<div id="splash"')) + '<script>'.length);
mkdirSync(join(DIST, 'xequinho'), { recursive: true });
writeFileSync(join(DIST, 'xequinho', 'index.html'), kids);
writeFileSync(join(DIST, 'xequinho.webmanifest'), JSON.stringify({
  id: BASE + 'xequinho/',
  name: 'Xequinho',
  short_name: 'Xequinho',
  description: 'Xadrez para crianças: uma aventura num reino mágico, uma peça de cada vez.',
  lang: 'pt-BR',
  start_url: BASE + 'xequinho/',
  scope: BASE + 'xequinho/',
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#7cc8ff',
  theme_color: '#7cc8ff',
  icons: [
    { src: `${BASE}xequinho-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `${BASE}xequinho-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: `${BASE}xequinho-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));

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
    const home = url.pathname.startsWith(BASE + 'xequinho') ? BASE + 'xequinho/' : BASE;
    e.respondWith(fetch(req).catch(() => caches.match(home)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  })));
});
`);
console.log(`PWA: index.html, manifest e service worker (${urls.length} arquivos, ${version}) prontos.`);
