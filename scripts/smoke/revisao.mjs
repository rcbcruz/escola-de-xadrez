// Defeitos achados na revisão da rodada 1 do organismo (#91), para não voltarem.
export default async function ({ part, kid, kids, FULL }) {
  const saved = a => a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0]);
  await part('revisao: toque duplo não compra', { data: kids({ ...FULL, coins: 100, owned: [], board: undefined }) }, async a => {
    await a.tap('Ana', 1000); await a.tap('Loja', 900); await a.tap('Tabuleiros', 600); await a.tap(a.page.getByText('Mesa de Madeira').last(), 900);
    const b = await a.page.getByText(/^Comprar por \d+ moedas$/).last().boundingBox();
    // No meio e nas duas pontas do botão: os dois toques caem no mesmo lugar.
    for (const f of [0.5, 0.1, 0.9]) {
      const x = 20 + (402 - 40) * f, y = b.y + b.height / 2;
      await a.page.mouse.click(x, y); await a.page.waitForTimeout(120); await a.page.mouse.click(x, y); await a.page.waitForTimeout(500);
      const k = await saved(a); if (k.coins !== 100 || k.owned?.length) throw new Error(`o toque duplo comprou (${f}): ${k.coins} moedas`);
      const no = a.page.getByText('Agora não', { exact: true }); if (await no.count()) await a.tap(no.last(), 300);
    }
  });
  await part('revisao: venceu a fase e voltou, o resultado não puxa de volta', { data: kids(kid({ seen: ['historia', 'peao'] })) }, async a => {
    await a.tap('Ana', 1200); await a.tap(a.page.getByLabel(/^Jogar: /).first(), 2200); const b = await a.board(); const q = b.width / 5;
    for (const row of [2, 3, 4]) { await a.page.mouse.click(b.x + 2.5 * q, b.y + (5.5 - row) * q); await a.page.waitForTimeout(row === 4 ? 250 : 900); }
    await a.tap(a.label('Voltar'), 2600); if (await a.page.getByText(/^Próxima: /).count()) throw new Error('o resultado abriu por cima da lista de fases');
  });
}
