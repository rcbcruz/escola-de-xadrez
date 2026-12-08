// Publica as gravações do Estúdio de voz: node scripts/voz-import.mjs caminho/xequinho-vozes.zip
// Copia os áudios para public/voz/ e atualiza public/voz/index.json (código da fala → arquivo).
import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { unzipSync } from 'fflate';

const zip = process.argv[2];
if (!zip) { console.log('uso: node scripts/voz-import.mjs arquivo.zip'); process.exit(1); }
const dir = 'public/voz'; mkdirSync(dir, { recursive: true });
const idxPath = `${dir}/index.json`;
const index = existsSync(idxPath) ? JSON.parse(readFileSync(idxPath, 'utf8')) : {};
const files = unzipSync(new Uint8Array(readFileSync(zip)));
let n = 0;
for (const [name, data] of Object.entries(files)) {
  const m = /^([0-9a-z]{7})\.(m4a|webm|ogg|mp3)$/.exec(name.split('/').pop());
  if (!m) continue;
  const [, id] = m; const file = m[0];
  if (index[id] && index[id] !== file && existsSync(`${dir}/${index[id]}`)) unlinkSync(`${dir}/${index[id]}`);
  writeFileSync(`${dir}/${file}`, data); index[id] = file; n++;
}
writeFileSync(idxPath, JSON.stringify(index, null, 0) + '\n');
console.log(`${n} gravações publicadas em ${dir} (${Object.keys(index).length} no total).`);
