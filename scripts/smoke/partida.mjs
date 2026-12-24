// Partida que não some: sair, recarregar e continuar igual; o fim apaga a partida guardada e paga uma vez só.
export default async function ({ part, kids, FULL, childMove, Chess }) {
  const KID = { ...FULL, calm: true, coins: 100, badges: undefined }; const KEY = `partida:${KID.id}`;
  /** Criança com uma partida pela metade contra o Bip. */
  const saved = (line, extra = {}) => ({ ...kids(KID), [KEY]: JSON.stringify([{ kind: 'liga', foe: 'bip', color: 'w', moves: line.split(' '), hints: 0, undos: 0, ...extra }]) });
  const tools = a => {
    const t = {
      fen: () => a.page.evaluate(() => document.querySelector('[data-fen]')?.getAttribute('data-fen') ?? null),
      click: async sq => { const b = await a.board(); const q = b.width / 8; await a.page.mouse.click(b.x + ('abcdefgh'.indexOf(sq[0]) + 0.5) * q, b.y + (8.5 - +sq[1]) * q); },
      move: async (from, to) => { await t.click(from); await a.page.waitForTimeout(80); await t.click(to); await a.page.waitForTimeout(120); },
      count: s => a.page.getByText(s, { exact: true }).count(),
      /** Espera a vez da criança (respondendo "Seguir assim" à Faísca). */
      mine: async () => { for (let i = 0; i < 80; i++) { if (await t.count('Seguir assim')) await a.tap('Seguir assim', 200); const f = await t.fen(); if (f?.split(' ')[1] === 'w') return f; await a.page.waitForTimeout(150); } throw new Error('o robô não jogou: ' + await t.fen()); },
      stored: () => a.page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null') ?? [], KEY),
      kid: () => a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0]),
      is: (ok, msg) => { if (!ok) throw new Error(msg); },
    };
    return t;
  };

  await part('partida guardada: sair, recarregar e continuar', { data: kids(KID) }, async a => {
    const t = tools(a); await a.tap('Ana', 1000); t.is(!(await t.count('Continuar a partida')), 'cartão de continuar sem partida nenhuma');
    await a.tap('Liga', 900); await a.tap(a.page.getByText('Bip', { exact: true }).first(), 1200);
    for (let i = 0; i < 3; i++) { const m = childMove(await t.mine()); await t.move(m.from, m.to); }
    await t.mine(); await a.page.waitForTimeout(900); await a.tap('Dica', 1500); const f = await t.mine();
    await a.tap(a.label('Voltar'), 800); await a.sees('Continuar a partida'); await a.shot('70-liga-continuar');
    await a.tap(a.label('Voltar'), 800); await a.page.reload(); await a.tap('Ana', 1200); await a.sees('Continuar a partida'); await a.shot('71-mapa-continuar');
    await a.tap('Continuar a partida', 1200); t.is(await t.fen() === f, `continuou em outra posição: ${await t.fen()} (era ${f})`); await a.shot('72-continuou');
    const [g] = await t.stored(); t.is(g.hints === 1 && g.moves.length === 6, 'dica ou jogadas não guardadas: ' + JSON.stringify(g));
    // Sair logo depois de jogar, na vez do robô: ele joga na volta.
    const m = childMove(f); await t.move(m.from, m.to); await a.tap(a.label('Voltar'), 900); t.is((await t.stored())[0].moves.length === 7, 'não guardou na vez do robô');
    await a.tap('Continuar a partida', 600); await t.mine(); t.is((await t.stored())[0].moves.length === 8, 'o robô não jogou na volta');
    // Um toque em "Recomeçar" não apaga; o segundo, sim.
    await a.page.waitForTimeout(900); const now = await t.fen(); await a.tap('Recomeçar', 400); t.is(await t.fen() === now, 'um toque apagou a partida'); await a.sees(/Esta partida vai sumir/); await a.shot('73-recomecar');
    await a.tap('Continuar jogando', 400); t.is(await t.fen() === now && await t.count('Recomeçar'), 'não voltou para a partida'); await a.tap('Recomeçar', 300); await a.tap('Começar de novo', 600);
    t.is((await t.fen()) === new Chess().fen() && !(await t.stored()).length, 'recomeçar não limpou a partida guardada');
  });

  await part('partida guardada: ganhou, some e paga uma vez só', { data: saved('e4 a6 Bc4 a5 Qh5 a4', { hints: 1, undos: 1 }) }, async a => {
    const t = tools(a); await a.tap('Ana', 1000); await a.tap('Continuar a partida', 1200); await t.move('h5', 'f7');
    // Sair no meio da comemoração: a partida já acabou.
    await a.page.waitForTimeout(400); t.is(!(await t.stored()).length, 'partida ganha continuou guardada'); await a.page.reload(); await a.tap('Ana', 1200);
    t.is(!(await t.count('Continuar a partida')), 'partida ganha voltou'); const k = await t.kid(); t.is(k.coins === 120 && k.arena.bip.games === KID.arena.bip.games + 1, `devia ganhar 20 moedas (2 estrelas): ${k.coins}, ${JSON.stringify(k.arena.bip)}`);
  });

  await part('partida nova: a comemoração da antiga não arranca a criança', { data: saved('e4 a6 Bc4 a5 Qh5 a4') }, async a => {
    const t = tools(a); await a.tap('Ana', 1000); await a.tap('Continuar a partida', 1200); await t.move('h5', 'f7'); await a.page.waitForTimeout(300); await a.tap('Jogar de novo', 300);
    await t.move('e2', 'e4'); await a.page.waitForTimeout(4500); t.is(await t.count('Recomeçar') && (await t.fen())?.split(' ')[1] === 'w', 'saiu da partida nova');
  });
}
