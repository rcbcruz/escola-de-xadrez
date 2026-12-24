// Pacote "tela": fala, tabuleiro e botões inteiros na janela (sem rolar) em cada tipo de fase, e o voltar do aparelho.
export default async function ({ part, kid, kids, FULL }) {
  const WORLDS = ['peao', 'torre', 'bispo', 'cavalo', 'rainha', 'rei', 'amigo', 'mate', 'especiais'];
  const data = kids({ ...FULL, calm: true, seen: ['historia', 'coroacao', ...WORLDS] });

  /** O elemento aparece inteiro: dentro da janela e sem nada (rodapé, topo) por cima. */
  const whole = async (a, what, el) => {
    await el.waitFor({ state: 'attached', timeout: 8000 }).catch(() => { throw new Error(`não achei: ${what}`); });
    const r = await el.evaluate(e => {
      const b = e.getBoundingClientRect(); const at = y => e.contains(document.elementFromPoint(b.x + b.width / 2, y));
      return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: b.left, right: b.right, h: innerHeight, w: innerWidth, seen: at(b.top + 5) && at(b.bottom - 8) };
    });
    if (r.top < 0 || r.bottom > r.h || r.left < -1 || r.right > r.w + 1 || !r.seen) throw new Error(`${what} cortado: de ${r.top} a ${r.bottom} numa janela de ${r.h}`);
  };
  const button = (a, title) => a.page.getByText(title, { exact: true }).last().locator('xpath=ancestor-or-self::*[@tabindex][1]');
  const fit = async (a, shot, buttons = []) => {
    await a.page.waitForTimeout(700);
    await a.shot(shot);
    const says = a.page.locator('[data-testid="enunciado"], [data-testid="fala"]');
    for (let i = 0; i < await says.count(); i++) await whole(a, `${shot}: fala ${i + 1}`, says.nth(i));
    await whole(a, `${shot}: tabuleiro`, a.page.getByLabel('Tabuleiro', { exact: true }).first());
    for (const t of buttons) await whole(a, `${shot}: botão "${t}"`, button(a, t));
  };
  const map = async a => { while (await a.page.getByLabel('Voltar', { exact: true }).count()) await a.tap(a.label('Voltar'), 500); };
  const open = async (a, world, level) => { await map(a); await a.tap(world, 700); await a.tap(a.page.getByLabel(new RegExp(`^${level}, `)).first(), 1200); };

  for (const [w, h] of [[402, 714], [360, 600]]) {
    await part(`telas: cabe sem rolar ${w}x${h}`, { data, size: { width: w, height: h } }, async a => {
      const tag = id => `tela-${id}-${w}`;
      await a.tap('Ana', 1200);
      await open(a, a.label('Vila dos Peões'), 'Passo a passo'); await fit(a, tag('coleta'), ['Recomeçar', 'Faísca, me ajuda!']);
      await whole(a, 'coleta: meta no topo', a.page.getByText(/^Meta: /).first());
      await a.tap('Faísca, me ajuda!', 600); await fit(a, tag('coleta-ajuda'), ['Recomeçar', 'Faísca, me ajuda!']);
      await open(a, a.label('Vila dos Peões'), 'Guerra dos Peões'); await fit(a, tag('guerra'));
      // Mini-partida: com o acaso fixo o robô repete as respostas, e a 4ª jogada deixa um peão à mostra.
      await open(a, a.label('Torre Fortaleza'), 'Mini-partida: torres'); await fit(a, tag('mini'));
      await a.page.evaluate(() => { Math.random = () => 0.99; });
      for (const [from, to] of [['a2', 'a3'], ['a1', 'b1'], ['b2', 'b3'], ['a3', 'a4']]) {
        const b = await a.board(); const q = b.width / 6; const at = s => [b.x + ('abcdef'.indexOf(s[0]) + 0.5) * q, b.y + (6.5 - +s[1]) * q];
        await a.page.mouse.click(...at(from)); await a.page.waitForTimeout(150); await a.page.mouse.click(...at(to)); await a.page.waitForTimeout(2200);
      }
      await a.sees('Voltar jogada'); await fit(a, tag('mini-aviso'), ['Voltar jogada', 'Seguir assim']);
      await open(a, a.label('Trono do Rei'), 'Xeque-mate!'); await fit(a, tag('mate'));
      await open(a, a.label('Partida completa'), 'Partida de verdade'); await fit(a, tag('partida'), ['Dica', 'Recomeçar']);
      await open(a, 'Jogadas Especiais', 'Roque'); await fit(a, tag('jogada'));
      await map(a); await a.tap(a.label('Desafio do dia'), 1200); await fit(a, tag('desafio'));
    });
  }

  await part('telas: o voltar do aparelho faz o mesmo que a seta', { data }, async a => {
    const back = async () => { await a.page.goBack(); await a.page.waitForTimeout(700); };
    const at = async (text, what) => { if (!(await a.page.getByText(text, { exact: true }).first().isVisible())) throw new Error(what); };
    await a.tap('Ana', 1200);
    await a.tap(a.label('Ajustes'), 600); await back();
    if (await a.page.getByLabel('Fechar ajustes').count()) throw new Error('o voltar não fechou os Ajustes');
    await at('Desafio do dia', 'fechar os Ajustes saiu do mapa');
    await a.tap(a.label('Vila dos Peões'), 700); await a.tap(a.page.getByLabel(/^Passo a passo, /).first(), 900);
    await back(); await at('Guerra dos Peões', 'o voltar da fase não levou à lista do mundo');
    await back(); await at('Desafio do dia', 'o voltar da lista não levou ao mapa');
    await a.tap('Loja', 700); await back(); await at('Desafio do dia', 'o voltar da Loja não levou ao mapa');
    // Quem volta pela seta não fica com toques de "voltar" presos: no mapa, um só sai do app.
    await a.tap('Loja', 700); await a.tap(a.label('Voltar'), 700);
    await a.page.goBack(); await a.page.waitForTimeout(900);
    if (a.page.url() !== 'about:blank') throw new Error('na tela inicial o voltar não saiu: ' + a.page.url());
  });
}
