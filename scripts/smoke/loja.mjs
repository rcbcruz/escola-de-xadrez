// Coleção e Loja: vitrine, provar, comprar, usar o tabuleiro em todo lugar, "Quero este" e a fase repetida.
export default async function ({ part, kid, kids, FULL }) {
  const saved = a => a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0]);
  const fail = m => { throw new Error(m); };
  const button = (a, name) => a.page.getByRole('button', { name, exact: typeof name === 'string' }).first();
  /** O botão precisa estar inteiro na janela, sem rolar. */
  const inView = async (a, el, what) => { const b = await el.boundingBox(); const { width, height } = a.page.viewportSize(); if (!b || b.y < 0 || b.y + b.height > height || b.x < 0 || b.x + b.width > width) fail(`${what} fora da tela: ${JSON.stringify(b)}`); };
  /** Cor da casa a1 (sempre escura): no tabuleiro grande é um desenho; no pequeno, uma caixa. */
  const a1 = a => a.page.evaluate(() => { const big = document.querySelector('svg[viewBox="0 0 8 8"] rect[x="0"][y="7"]'); if (big) return big.getAttribute('fill');
    const s = document.querySelector('[aria-label="a1"]'); return s && getComputedStyle(s).backgroundColor; });
  const MAR = '#2a969b', MAR_RGB = 'rgb(42, 150, 155)';

  await part('loja: provar, desistir, comprar e jogar no tabuleiro novo', { data: kids({ ...FULL, calm: true, coins: 100, owned: [], skin: 'gelo', board: undefined, wish: undefined }) }, async a => {
    await a.tap('Ana', 1200); await a.tap('Loja', 900); await a.sees('Reino do Gelo'); await a.shot('80-loja-pecas');
    await a.tap(a.label('Aba Tabuleiros'), 600); await a.shot('81-loja-tabuleiros');
    await a.tap(button(a, /^Fundo do Mar\. 70 moedas/), 800); const buy = button(a, 'Comprar por 70 moedas'); await inView(a, buy, 'botão de comprar'); await a.shot('82-tabuleiro');
    // Provar: o cavalo anda de b1 para d2 no tabuleiro que ainda não é dela, e nada é cobrado.
    if ((await a1(a)) !== MAR_RGB) fail('a prova não usa o tabuleiro: ' + (await a1(a)));
    const b = await a.board(); const q = b.width / 5; 
    await a.page.mouse.click(b.x + 3.5 * q, b.y + 3.5 * q); await a.page.waitForTimeout(700); await a.shot('83-provando');
    await a.tap(buy, 300); await a.sees('Vão sobrar 30.'); await a.shot('84-pergunta'); await a.tap(button(a, 'Agora não'), 300);
    let k = await saved(a); if (k.coins !== 100 || k.owned.length) fail('desistir cobrou: ' + k.coins);
    await a.tap(buy, 300); await a.tap(button(a, 'Sim, comprar!'), 700); await a.shot('85-comprou'); k = await saved(a); if (k.coins !== 30 || k.owned.join() !== 'mar' || k.board) fail('compra: ' + JSON.stringify([k.coins, k.owned, k.board]));
    await a.tap(button(a, 'Usar este tabuleiro'), 500); if ((await saved(a)).board !== 'mar') fail('não usou o tabuleiro'); await a.sees('✓ Em uso');
    // Voltar cai na mesma aba, e o tabuleiro aparece em uso.
    await a.tap(a.label('Voltar'), 700); await button(a, /^Fundo do Mar\. Em uso/).waitFor({ timeout: 4000 }); await a.tap(a.label('Voltar'), 700);
    await a.tap('Desafio do dia', 1200); if ((await a1(a)) !== MAR) fail('Desafio do dia sem o tabuleiro: ' + (await a1(a))); await a.shot('86-desafio-mar'); await a.tap(a.label('Voltar'), 700);
    await a.tap(a.label('Modo livre'), 900); await a.tap(button(a, /^Jogar contra .*!$/), 1500); if ((await a1(a)) !== MAR) fail('Modo livre sem o tabuleiro: ' + (await a1(a))); await a.shot('87-livre-mar'); await a.tap(a.label('Voltar'), 700); await a.tap(a.label('Voltar'), 700);
    await a.tap('Liga', 900); await a.tap(a.page.getByText('Bip', { exact: true }).first(), 1200); if ((await a1(a)) === MAR) fail('na Liga vale o tabuleiro do robô');
  });

  await part('loja: quero este, coleção e celular pequeno', { data: kids({ ...FULL, calm: true, coins: 30, owned: ['mar', 'espaco'], skin: 'turma', board: 'mar', arena: { bip: FULL.arena.bip }, masters: [], path: {} }), }, async a => {
    await a.page.setViewportSize({ width: 360, height: 600 }); await a.tap('Ana', 1200); await a.tap('Loja', 800); await a.tap(a.label('Aba Tabuleiros'), 500); await a.tap(button(a, /^Salão do Rei/), 700);
    const want = button(a, 'Quero este!'); await inView(a, want, 'Quero este'); await a.shot('88-pequeno-quero'); await a.tap(want, 500); await a.sees('Faltam 170 moedas'); if ((await saved(a)).wish !== 'salao') fail('desejo não guardado'); await a.shot('89-pequeno-desejo');
    await a.tap(a.label('Voltar'), 600); await a.page.getByLabel('Meu desejo: Salão do Rei. Faltam 170 moedas').first().waitFor({ timeout: 4000 }); await a.shot('90-pequeno-loja');
    await a.tap('Como ganhar moedas', 400); await a.sees('Vencer um robô da Liga'); await a.tap(a.label('Voltar'), 700);
    // Coleção: pelo menos 2 conjuntos inteiros já na primeira tela do celular pequeno; o botão do conjunto aberto sem rolar.
    await a.tap('Peças', 900); await a.shot('91-pequeno-colecao'); await a.page.setViewportSize({ width: 402, height: 714 }); await a.page.waitForTimeout(500); await a.shot('92-colecao');
    const seen = await a.page.evaluate(() => [...document.querySelectorAll('[role="button"]')].filter(e => /É seu|Em uso|moedas$|Prêmio/.test(e.getAttribute('aria-label') ?? '') && e.getBoundingClientRect().bottom <= innerHeight + 2).length); if (seen < 4) fail(`só ${seen} conjuntos na primeira tela da Coleção`);
    await a.tap(button(a, /^Patrulha Espacial\. É seu/), 800); const use = button(a, 'Usar estas peças'); await inView(a, use, 'botão de usar'); await a.shot('93-conjunto'); await a.tap(use, 500); if ((await saved(a)).skin !== 'espaco') fail('peças não trocadas');
    await a.tap(a.label('Ver o próximo'), 600); await a.tap(a.label('Voltar'), 700); await a.tap(a.label('Aba Tabuleiros'), 600); await a.shot('94-colecao-tabuleiros');
    await a.tap(button(a, /^O das suas peças/), 500); await button(a, /^O das suas peças\. Em uso/).waitFor({ timeout: 4000 }); await a.tap(a.label('Voltar'), 700);
    await a.tap('Desafio do dia', 1200); if ((await a1(a)) !== '#4b3f9a') fail('sem tabuleiro da Loja, vale o do conjunto: ' + (await a1(a)));
  });

  const day = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  await part('loja: fase repetida paga pouco e tem teto; a fase usa o tabuleiro', { data: kids(kid({ seen: ['historia', 'peao'], calm: true, stars: { p1: 3 }, coins: 10, owned: ['doces'], board: 'doces', daily: { day, levels: 0, stars: 0, tickle: false, claimed: false, again: 4 } })) }, async a => {
    await a.tap('Ana', 1200); await a.tap(a.page.getByLabel(/Vila dos Peões/).first(), 1000);
    const play = async () => { const b = await a.board(); const q = b.width / 5; for (const row of [2, 3, 4]) { await a.page.mouse.click(b.x + 2.5 * q, b.y + (5.5 - row) * q); await a.page.waitForTimeout(700); } await a.page.getByText(/^Próxima: /).waitFor({ timeout: 8000 }); };
    await a.tap('Passo a passo', 1500); if ((await a1(a)) !== 'rgb(231, 154, 196)') fail('a fase não usa o tabuleiro: ' + (await a1(a))); await a.shot('95-fase-doces'); await play();
    let k = await saved(a); if (k.coins !== 11 || k.daily.again !== 5) fail('primeira repetição: ' + JSON.stringify([k.coins, k.daily]));
    await a.page.waitForTimeout(2600); await a.sees('+1 moeda para a Loja'); await a.tap('Jogar de novo', 1500); await play(); k = await saved(a); if (k.coins !== 11) fail('passou do teto do dia: ' + k.coins);
    await a.page.waitForTimeout(2600); if (await a.page.getByText(/^\+\d+ moeda/).count()) fail('mostrou moeda que não veio');
  });
}
