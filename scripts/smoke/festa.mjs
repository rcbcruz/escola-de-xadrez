// Festa: a medalha sai na hora da vitória e paga uma vez só, os botões já nascem à vista, e o que paga e conta nas missões.
export default async function ({ part, kid, kids, FULL, childMove, Chess, PHONE }) {
  const saved = a => a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0]);
  const pill = async a => (await a.page.getByLabel(/moedas, abrir a Loja/).last().textContent()).trim();
  const must = (ok, msg) => { if (!ok) throw new Error(msg); };
  /** O botão está inteiro na tela, sem rolar. */
  const inView = async (a, what) => { const b = await a.page.getByText(what).last().boundingBox(); const h = a.page.viewportSize().height; must(b && b.y >= 0 && b.y + b.height <= h, `botão fora da tela: ${what} ${JSON.stringify(b)}`); };
  const NEW = () => kid({ seen: ['historia', 'peao'], coins: 0 });
  /** Passo a passo: o peão pega as três estrelas da coluna do meio. */
  const winP1 = async a => {
    await a.tap('Ana', 1200); await a.tap(a.page.getByLabel(/^Jogar: /).first(), 2200); const b = await a.board(); const q = b.width / 5;
    for (const row of [2, 3, 4]) { await a.page.mouse.click(b.x + 2.5 * q, b.y + (5.5 - row) * q); if (row < 4) await a.page.waitForTimeout(900); }
    await a.page.getByText(/^Próxima: /).waitFor({ timeout: 8000 });
  };
  const fen = a => a.page.evaluate(() => document.querySelector('[data-fen]')?.getAttribute('data-fen') ?? null);
  const click = async (a, sq) => { const b = await a.board(); const q = b.width / 8; await a.page.mouse.click(b.x + ('abcdefgh'.indexOf(sq[0]) + 0.5) * q, b.y + (8.5 - +sq[1]) * q); };
  const has = (a, t) => a.page.getByText(t).count();
  /** Robôs sempre distraídos (sorteio fixo) e, se pedir, a data do evento: a partida acaba logo e sempre igual. */
  const easy = async (a, day) => {
    await a.page.addInitScript(d => { Math.random = () => 0.01; if (!d) return; const R = Date, off = new R(d).getTime() - R.now(); window.Date = class extends R { constructor(...x) { super(...(x.length ? x : [R.now() + off])); } static now() { return R.now() + off; } }; }, day ?? null);
    await a.page.reload(); await a.page.locator('#splash').waitFor({ state: 'detached', timeout: 15000 });
  };
  const play = async (a, end) => {
    let t0 = Date.now(), n = 0;
    while (!(await has(a, end))) {
      must(Date.now() - t0 < 30000 && n < 90, `a partida não acabou (${n} jogadas): ${await fen(a)}`);
      if (await has(a, 'Seguir assim')) { await a.tap('Seguir assim', 150); continue; }
      const f = await fen(a); if (!f || f.split(' ')[1] !== 'w' || new Chess(f).isGameOver()) { await a.page.waitForTimeout(60); continue; }
      const m = childMove(f); await click(a, m.from); await a.page.waitForTimeout(60); await click(a, m.to); await a.page.waitForTimeout(120);
      if (m.promotion) { const p = a.page.getByLabel('Rainha', { exact: true }); if (await p.count()) await p.first().click(); }
      if ((await fen(a)) !== f) { n++; t0 = Date.now(); }
    }
    return n;
  };
  /** Responde perguntas de jogada tentando uma por uma até chegar em `end`. */
  const solve = async (a, end) => {
    const tried = new Set(); const t0 = Date.now();
    while (!(await has(a, end))) {
      must(Date.now() - t0 < 90000, `as perguntas não acabaram: ${await fen(a)}`);
      const f = await fen(a); if (!f || f.split(' ')[1] !== 'w') { await a.page.waitForTimeout(120); continue; }
      const all = new Chess(f).moves({ verbose: true }).sort((x, y) => y.san.includes('+') - x.san.includes('+'));
      const m = [childMove(f), ...all].find(x => x && !tried.has(f + x.from + x.to)); if (!m) { await a.page.waitForTimeout(200); continue; }
      tried.add(f + m.from + m.to); await click(a, m.from); await a.page.waitForTimeout(60); await click(a, m.to); await a.page.waitForTimeout(450);
    }
  };
  /** Todas as conquistas de quem tem tudo, menos `but`. */
  const ALL = ['primeira', 'trilha', 'tres10', 'fases30', 'liga1', 'chefoes', 'torneio10', 'torneio20', 'desafio1', 'desafio7', 'desafio30', 'detetive', 'casa1', 'casa10', 'taticas', 'evento', 'colecao', 'mestre'];
  const without = (...but) => ALL.filter(x => !but.includes(x));

  await part('festa: a medalha sai na hora e paga uma vez só', { data: kids(NEW()) }, async a => {
    await winP1(a); await inView(a, /^Próxima: /); await inView(a, 'Mapa'); must((await pill(a)) === '0', `o selo entregou o total antes das moedas: ${await pill(a)}`);
    await a.page.waitForTimeout(1750); await a.shot('70-festa-moedas');
    await a.sees('Nova conquista!'); await a.sees('Primeira estrela'); await a.page.waitForTimeout(500); await a.shot('71-festa-medalha'); await inView(a, /^Próxima: /);
    await a.page.waitForTimeout(2600); const k = await saved(a); must(k.coins === 13 && k.badges?.join() === 'primeira', 'medalha não foi paga: ' + JSON.stringify([k.coins, k.badges])); must((await pill(a)) === '13', `selo parado em ${await pill(a)}`);
    await a.tap(a.label('Fechar a conquista'), 500); must(!(await has(a, 'Nova conquista!')), 'a medalha não fechou'); await a.shot('72-festa-depois');
    await a.tap('Mapa', 1200); must(!(await has(a, /Nova conquista|Primeira estrela/)), 'a mesma conquista voltou no mapa');
    await a.page.reload(); await a.tap('Ana', 1500); must((await saved(a)).coins === 13, 'pagou de novo ao reabrir');
  });
  await part('festa: saiu antes da medalha, ela espera no mapa', { data: kids(NEW()) }, async a => {
    await winP1(a); await a.tap('Mapa', 900); await a.sees('Primeira estrela'); must((await saved(a)).coins === 3, 'pagou sem mostrar a medalha'); await a.shot('73-festa-faixa');
    await a.tap(a.page.getByLabel(/^Nova conquista: /), 900); await a.sees('Nova conquista!'); await a.shot('74-festa-mapa'); await a.page.waitForTimeout(800); await a.tap(a.label('Fechar a conquista'), 500);
    const k = await saved(a); must(k.coins === 13 && !(await a.page.getByLabel(/^Nova conquista: /).count()), 'a faixa não pagou uma vez: ' + k.coins);
  });
  await part('festa: um toque pula a espera (celular pequeno)', { data: kids(NEW()), size: { width: 360, height: 600 } }, async a => {
    await winP1(a); const t0 = Date.now(); await inView(a, /^Próxima: /); await a.shot('75-festa-pequeno'); await a.page.mouse.click(180, 200); await a.sees('Nova conquista!', 6000);
    const ms = Date.now() - t0; must(ms < 3300, `o toque não adiantou a festa (${ms} ms)`); await a.page.waitForTimeout(700); await a.shot('76-festa-pequeno-medalha');
  });
  await part('festa: sem animações', { data: kids({ ...NEW(), calm: true }) }, async a => {
    await winP1(a); await a.sees('Nova conquista!'); await a.page.waitForTimeout(300); await a.shot('77-festa-calma'); must((await saved(a)).coins === 13, 'não pagou no modo calmo');
  });
  await part('festa: vencer o chefão do evento', { data: kids({ ...FULL, coins: 100, badges: without('evento'), arena: { bip: { wins: 1, games: 1, stars: 3 } }, skin: undefined }) }, async a => {
    await easy(a, '2026-12-24T15:00:00-03:00'); await a.tap('Ana', 1200); await a.tap(a.label('Evento: Natal no Xequinho'), 900); await a.tap('Aceitar o desafio!', 1000);
    const n = await play(a, /virou seu amigo/); await inView(a, 'Enfrentar o Bop'); await inView(a, 'Jogar de novo'); must(!(await has(a, /venceu a Liga dos Robôs!/)), 'chefão de evento deu o título da Liga');
    await a.page.waitForTimeout(700); await a.shot('78-festa-chefao'); await a.sees('Festeiro'); await a.page.waitForTimeout(700); await a.shot('79-festa-chefao-medalha');
    const k = await saved(a); must(k.arena.natal.wins === 1 && k.coins === 100 + 50 + 10 && k.daily.levels === 1, 'vitória mal guardada: ' + JSON.stringify([k.coins, k.daily])); console.log(`   (${n} jogadas)`);
    await a.page.waitForTimeout(600); await a.tap(a.label('Fechar a conquista'), 400); await a.shot('80-festa-chefao-fim'); await a.tap('Enfrentar o Bop', 1200); await a.sees('Bop'); await a.board();
  });
  await part('festa: Torneio e desafio do dia contam nas missões', { data: kids({ ...FULL, coins: 100, badges: without('desafio1') }) }, async a => {
    await easy(a); await a.tap('Ana', 1000); await a.tap('Liga', 900); await a.tap(a.page.getByLabel(/^Torneio sem fim/), 1200); await play(a, 'Próxima partida'); await a.sees(/Você subiu para o nível/);
    await inView(a, 'Próxima partida'); await a.page.waitForTimeout(1200); await a.shot('81-festa-torneio'); let k = await saved(a); must(k.daily.levels === 1 && k.daily.stars > 0, 'o Torneio não contou: ' + JSON.stringify(k.daily)); const got = k.coins;
    await a.tap('Voltar para a Liga', 700); await a.tap(a.label('Voltar'), 900); await a.tap('Desafio do dia', 1200); await solve(a, 'Desafio feito!'); await a.page.waitForTimeout(700); await a.shot('82-festa-desafio');
    k = await saved(a); must(k.daily.levels === 2, 'o desafio não contou: ' + JSON.stringify(k.daily)); await a.sees('Nova conquista!'); await a.page.waitForTimeout(400); k = await saved(a); const st = Object.values(k.challenge)[0]; must(k.coins === got + st + 5 + 10, `moedas do desafio: ${got} → ${k.coins} com ${st} estrelas`);
  });
  await part('festa: o Caminho do Mestre paga estrela nova', { data: kids({ ...FULL, coins: 100, mentor: 'fischer', path: {}, masters: [], switched: true, badges: ALL }) }, async a => {
    await a.tap('Ana', 1000); await a.tap('Estilo', 700); await a.tap(a.page.getByText('Caminho do Mestre', { exact: true }).last(), 900); await a.tap(a.label('1.e4, o melhor'), 1200);
    for (const [from, to] of [['e2', 'e4'], ['g1', 'f3'], ['f1', 'b5']]) { await click(a, from); await a.page.waitForTimeout(80); await click(a, to); await a.page.waitForTimeout(2600); } await inView(a, /^Próximo: /); await a.shot('83-festa-caminho');
    const k = await saved(a); must(k.path.fischer1 === 3 && k.coins === 106, 'passo mal pago: ' + JSON.stringify([k.coins, k.path]));
  });
}
