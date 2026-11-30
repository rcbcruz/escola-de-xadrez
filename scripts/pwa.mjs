// Ajusta o index.html da versão web para funcionar como app na Tela de Início do iPhone.
import { readFileSync, writeFileSync } from 'node:fs';

const BASE = '/escola-de-xadrez/';
const file = 'dist/index.html';
let html = readFileSync(file, 'utf8');

html = html.replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no" />');
const head = `
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="rcpolgar" />
    <link rel="apple-touch-icon" href="${BASE}apple-touch-icon.png" />
    <meta name="theme-color" content="#121a2b" />
    <link rel="manifest" href="${BASE}manifest.webmanifest" />
    <style>html,body{background:#121a2b;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}</style>
  </head>`;
html = html.replace('</head>', head);
writeFileSync(file, html);

writeFileSync('dist/manifest.webmanifest', JSON.stringify({
  name: 'rcpolgar xadrez',
  short_name: 'rcpolgar',
  lang: 'pt-BR',
  start_url: BASE,
  scope: BASE,
  display: 'standalone',
  background_color: '#121a2b',
  theme_color: '#121a2b',
  icons: [
    { src: `${BASE}icon-192.png`, sizes: '192x192', type: 'image/png' },
    { src: `${BASE}icon-512.png`, sizes: '512x512', type: 'image/png' },
  ],
}, null, 2));
console.log('PWA: index.html e manifest prontos.');
