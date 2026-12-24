// Voz e sons: um `speechSynthesis` falso anota o que é falado e cortado, e os osciladores anotam as notas tocadas.
export default async function ({ part, kid, kids, FULL, Chess }) {
  const espioes = () => {
    window.__voz = []; window.__notas = []; let atual = null;
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      get speaking() { return !!atual; }, pending: false, getVoices: () => [],
      speak(u) { atual = u; window.__voz.push(u.text.replace(/([!?]) /g, '$1').trim()); },
      cancel() { if (atual) window.__voz.push('(corta)'); atual = null; },
    } });
    window.__fim = () => { const u = atual; atual = null; u?.onend?.(); };
    const A = window.AudioContext || window.webkitAudioContext; const make = A.prototype.createOscillator;
    A.prototype.createOscillator = function () { const o = make.call(this); const set = o.frequency.setValueAtTime.bind(o.frequency); o.frequency.setValueAtTime = (f, t) => { window.__notas.push(f); return set(f, t); }; return o; };
  };
  const prep = async a => { await a.page.addInitScript(espioes); await a.page.reload(); await a.page.locator('#splash').waitFor({ state: 'detached', timeout: 15000 }); };
  const voz = a => a.page.evaluate(() => window.__voz.slice());
  const limpa = a => a.page.evaluate(() => { window.__voz.length = 0; window.__notas.length = 0; });
  const notas = a => a.page.evaluate(() => window.__notas.slice());
  const fim = async a => { await a.page.evaluate(() => window.__fim()); await a.page.waitForTimeout(200); };
  const casa = async (a, sq) => { const b = await a.board(); const q = b.width / 8; await a.page.mouse.click(b.x + ('abcdefgh'.indexOf(sq[0]) + 0.5) * q, b.y + (8.5 - +sq[1]) * q); };

  await part('voz: instrução inteira, depois o recado; toque e troca de tela calam', { data: kids(kid({ voice: true, seen: ['historia', 'peao'] })) }, async a => {
    await prep(a); await a.tap('Ana', 1000); await limpa(a);
    await a.tap(a.page.getByLabel(/^Jogar: /).first(), 900);
    let v = await voz(a); if (v.length !== 1 || v.includes('(corta)')) throw new Error('a instrução foi cortada: ' + v.join(' / '));
    await fim(a); v = await voz(a); if (v.length !== 2 || !/peça clarinha/.test(v[1])) throw new Error('o recado não veio depois: ' + v.join(' / '));
    const b = await a.board(); await a.page.mouse.click(b.x + 10, b.y + 10); await a.page.waitForTimeout(200);
    v = await voz(a); if (v[2] !== '(corta)') throw new Error('tocar no tabuleiro não calou: ' + v.join(' / '));
    await a.tap(a.label('Ouvir'), 200); await limpa(a); await a.tap(a.label('Voltar'), 600);
    v = await voz(a); if (v[0] !== '(corta)') throw new Error('trocar de tela não calou: ' + v.join(' / '));
  });

  await part('voz: mate da criança soa como vitória, mesmo sem animações', { data: kids({ ...FULL, voice: true, sound: true, calm: true }) }, async a => {
    await prep(a); await a.tap('Ana', 1000);
    await a.tap(a.label('Arena do Xeque-mate'), 900);
    if (await a.page.getByText('Pular', { exact: true }).count()) await a.tap('Pular', 900);
    if (await a.page.getByText('Primeiros mates', { exact: true }).count()) await a.tap('Primeiros mates', 900);
    await a.board(); await limpa(a); await casa(a, 'a1'); await casa(a, 'a8'); await a.page.waitForTimeout(1800);
    const n = await notas(a); if (![523, 659, 784, 1047].every(f => n.includes(f)) || n.includes(185) || n.includes(262)) throw new Error('mate da criança sem som de vitória (com "sem animações"): ' + n.join());
    await a.shot('voz-mate');
  });

  await part('voz: aviso da Faísca na partida fura a fila', { data: kids({ ...FULL, voice: true, sound: true, colorblind: true }) }, async a => {
    await prep(a); await a.tap('Ana', 1000); await a.tap('Liga', 900); await a.tap(a.page.getByText('Bip', { exact: true }).first(), 1200);
    const fen = () => a.page.getByLabel('Tabuleiro', { exact: true }).first().getAttribute('data-fen');
    await a.board(); if (!(await voz(a)).some(t => /Treine|primeira jogada/.test(t))) throw new Error('o cartão da partida não foi falado: ' + (await voz(a)).join(' / '));
    const val = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    let avisou = false;
    for (let i = 0; i < 12 && !avisou; i++) {
      const f = await fen(); const c = new Chess(f);
      // Uma jogada que entrega a rainha ou outra peça; sem nenhuma, avança um peão.
      const ruim = c.moves({ verbose: true }).filter(m => !m.captured && m.piece !== 'p' && m.piece !== 'k').find(m => { c.move(m); const x = c.moves({ verbose: true }).some(r => r.to === m.to && val[m.piece] - val[r.piece] >= 2); c.undo(); return x; });
      const m = ruim ?? c.moves({ verbose: true }).find(x => x.san === 'e4') ?? c.moves({ verbose: true })[0];
      await casa(a, m.from); await a.page.waitForTimeout(100); await limpa(a); await casa(a, m.to); await a.page.waitForTimeout(300);
      if (await a.page.getByText('Seguir assim', { exact: true }).count()) { avisou = true; break; }
      await a.page.waitForTimeout(2500);
    }
    if (!avisou) throw new Error('não consegui provocar o aviso');
    const v = await voz(a); if (!v.some(t => /Quer voltar/.test(t))) throw new Error('o aviso não foi falado: ' + v.join(' / '));
    await a.shot('voz-aviso');
    await a.tap('Voltar jogada', 500); await a.tap('Dica', 700); await a.shot('voz-dica');
  });

  await part('voz: o robô joga mais grave; o mate dele é macio e o "tente de novo" é falado', { data: kids({ ...FULL, voice: true, sound: true, calm: true }) }, async a => {
    await prep(a); await a.tap('Ana', 1000); await a.tap(a.label('Modo livre'), 900);
    await a.tap(a.label('Jogar contra Fischer'), 200); await a.tap(a.label('Rating 2000'), 200); await a.tap(a.label('Ajuda da Faísca'), 300);
    await a.tap('Jogar contra Fischer!', 1200); await limpa(a);
    const fen = () => a.page.evaluate(() => document.querySelector('[data-fen]')?.getAttribute('data-fen') ?? null);
    const worst = f => { const c = new Chess(f); let best = null, top = -1e9; for (const m of c.moves({ verbose: true })) { c.move(m); const s = c.isCheckmate() ? -99 : (c.moves().some(x => x.endsWith('#')) ? 50 : 0) + (m.piece === 'k' ? 2 : 0) + (['f3', 'g4'].includes(m.san) ? 6 : 0) + m.to.charCodeAt(0) * 0.001; c.undo(); if (s > top) { top = s; best = m; } } return best; };
    const t0 = Date.now();
    while (!(await a.page.getByText('Revanche', { exact: true }).count()) && !(await a.page.getByText('Tentar de novo', { exact: true }).count())) {
      if (Date.now() - t0 > 40000) throw new Error('a partida não acabou');
      const f = await fen(); if (!f || f.split(' ')[1] !== 'w' || new Chess(f).isGameOver()) { await a.page.waitForTimeout(150); continue; }
      const m = worst(f); await casa(a, m.from); await a.page.waitForTimeout(80); await casa(a, m.to); await a.page.waitForTimeout(200);
    }
    await a.page.waitForTimeout(600);
    const n = await notas(a); if (!n.includes(370)) throw new Error('a jogada do robô não soou mais grave: ' + n.join());
    if (!n.includes(262) || !n.includes(196)) throw new Error('o mate do robô não soou: ' + n.join());
    await a.shot('voz-fim');
  });
}
