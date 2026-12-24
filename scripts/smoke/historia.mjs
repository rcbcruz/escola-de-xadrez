// A história tem fio e tem final: o herói fala no fim do mundo, a ilha nova abre no mapa, a Festa termina com o desafio
// do Lorde Bagunça e a primeira vitória sobre ele abre o final.
export default async function ({ part, kid, kids, FULL }) {
  const saved = a => a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0]);
  const must = (ok, msg) => { if (!ok) throw new Error(msg); };
  const has = (a, t) => a.page.getByText(t).count();
  const beat = (...ids) => Object.fromEntries(ids.map(id => [id, { wins: 1, games: 1, stars: 3 }]));
  const small = { width: 360, height: 600 };
  /** Guarda o que a voz automática falaria. */
  const listen = async a => {
    await a.page.addInitScript(() => { window.__said = []; const s = window.speechSynthesis; if (s) s.speak = u => { window.__said.push(u.text); }; });
    await a.page.reload(); await a.page.locator('#splash').waitFor({ state: 'detached', timeout: 15000 });
  };
  const said = (a, t) => a.page.evaluate(x => window.__said.some(s => s.includes(x)), t);
  /** Nada na tela muda de lugar, de tamanho nem de transparência. */
  const still = async (a, where) => {
    const look = () => a.page.evaluate(() => [...document.querySelectorAll('[style]')].map(e => e.style.transform + '|' + e.style.opacity).join('\n'));
    const one = await look(); for (const ms of [170, 390, 610]) { await a.page.waitForTimeout(ms); must((await look()) === one, `${where}: algo se mexe com "sem animações"`); }
  };
  const isle = a => a.page.getByTestId('ilha-abrindo');

  // A vila só espera o "Passo a passo": uma fase e o mundo está completo.
  const village = (extra = {}) => kid({ stars: { p2: 1, p3: 1 }, seen: ['historia', 'peao'], ...extra });
  const winP1 = async a => {
    await a.tap('Ana', 1200); await a.tap(a.page.getByLabel(/^Jogar: /).first(), 2200); const b = await a.board(); const q = b.width / 5;
    for (const row of [2, 3, 4]) { await a.page.mouse.click(b.x + 2.5 * q, b.y + (5.5 - row) * q); await a.page.waitForTimeout(900); }
    await a.tap('Continuar', 900); await a.sees('Mundo completo!');
  };
  await part('historia: mundo completo e a ilha nova', { data: kids(village({ voice: true })) }, async a => {
    await listen(a); await winP1(a); await a.sees(/A vila está arrumada!/); must(await said(a, 'A vila está arrumada!'), 'o herói não falou a frase'); must(!(await has(a, /^Figurinha:/)), 'a frase não ficou no lugar do texto'); await a.shot('90-mundo-completo');
    // Uma foto a cada pedaço: chegando, tremendo e ganhando cor.
    await a.page.getByText('Mapa', { exact: true }).last().click(); await isle(a).waitFor({ timeout: 3000 }); await a.page.waitForTimeout(500); await a.shot('91-ilha-treme'); await a.page.waitForTimeout(250); await a.shot('92-ilha-abre');
    await isle(a).waitFor({ state: 'detached', timeout: 2500 }); await a.page.waitForTimeout(1300); await a.shot('93-ilha-depois');
    const top = await a.page.getByLabel(/^Jogar: /).first().boundingBox(); must(top && top.y > 0 && top.y < 300, 'o mapa não voltou ao topo: ' + JSON.stringify(top));
    must((await saved(a)).seen.includes('ilha:torre'), 'não marcou a ilha'); await a.page.reload(); await a.tap('Ana', 700); must(!(await isle(a).count()), 'a ilha abriu de novo');
  });
  await part('historia: um toque pula a ilha (celular pequeno)', { data: kids(village()), size: small }, async a => {
    await winP1(a); await a.shot('94-mundo-completo-pequeno'); await a.page.getByText('Mapa', { exact: true }).last().click(); await isle(a).waitFor({ timeout: 3000 }); await a.page.waitForTimeout(450);
    await a.page.getByLabel('Torre Fortaleza', { exact: true }).click(); await a.sees(/Socorro! O vento me deixou presa/, 3000);
  });

  const trail = (extra = {}) => kid({ stars: FULL.stars, ...extra });
  const steps = async (a, list, id) => { for (const [text, cta] of list) { await a.sees(text); await a.page.waitForTimeout(1800); if (id) await a.shot(`${id}-${cta.replace(/\W+/g, '-')}`); await a.tap(cta, 400); } };
  const PARTY = [[/O reino inteiro veio/, 'Próximo'], [/Quando um peão chega/, 'Colocar a coroa!'], [/virou RAINHA/, 'Próximo'], [/graças a você, Ana/, 'Viva!'], [/O Vento Bagunça voltou!/, 'Quem é?'], [/Eu sou o Lorde Bagunça!/, 'Escolher meu campeão!']];
  await part('historia: a Festa vem antes do campeão e termina com o desafio', { data: kids(trail({ seen: [] })) }, async a => {
    await a.tap('Ana', 1500); await a.tap('Pular', 900); await a.sees('Festa da Coroação'); must(!(await has(a, 'Judit')), 'a escolha do campeão veio antes da Festa');
    await a.page.reload(); await a.tap('Ana', 1200); await a.tap(a.page.getByLabel('Jogar: Festa da Coroação', { exact: true }), 1200);
    await steps(a, PARTY, '95-festa'); await a.sees('Judit'); must((await saved(a)).seen.includes('coroacao'), 'a Festa não foi marcada');
  });
  await part('historia: a Festa com campeão leva ao robô da vez (celular pequeno)', { data: kids(trail({ seen: ['historia'], mentor: 'judit' })), size: small }, async a => {
    await a.tap('Ana', 1200); await a.tap(a.page.getByLabel('Jogar: Festa da Coroação', { exact: true }), 1200);
    await steps(a, [...PARTY.slice(0, 5), [/Eu sou o Lorde Bagunça!/, 'Enfrentar o Bip!']], '96-festa-pequena'); await a.page.waitForTimeout(800); await a.board();
  });

  // Uma jogada antes do xeque-mate no Lorde (a partida guardada continua de onde parou).
  const almost = (extra = {}) => ({ ...kids(trail({ seen: ['historia', 'coroacao'], mentor: 'judit', arena: beat('bip', 'bop', 'ferrugem', 'dragao'), badges: FULL.badges, ...extra })), 'partida:k1': JSON.stringify([{ kind: 'liga', foe: 'bagunca', color: 'w', moves: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6'], hints: 0, undos: 0 }]) });
  const FINALE = [[/Que silêncio gostoso!/, 'E o Lorde?'], [/Posso brincar com vocês\?/, 'Pode, sim!'], [/os cinco robôs viraram amigos/, 'Viva!'], [/trouxe a paz, Ana/, 'Próximo'], [/Fim\.\.\. e o torneio continua!/, 'Voltar ao mapa']];
  const beatLorde = async a => {
    await a.tap('Ana', 1200); await a.tap(a.label('Ajustes'), 500); must(!(await has(a, 'Ver o final')), 'o final apareceu antes da vitória'); await a.tap(a.label('Fechar ajustes'), 300);
    await a.tap(a.page.getByLabel('Continuar a partida contra o Lorde Bagunça'), 1500); const b = await a.board(); const q = b.width / 8;
    for (const sq of ['h5', 'f7']) { await a.page.mouse.click(b.x + ('abcdefgh'.indexOf(sq[0]) + 0.5) * q, b.y + (8.5 - +sq[1]) * q); await a.page.waitForTimeout(200); }
    await a.sees('Ver o final da história!', 15000);
  };
  await part('historia: vencer o Lorde abre o final', { data: almost() }, async a => {
    await beatLorde(a); await a.sees('Você venceu a Liga dos Robôs!'); await a.page.waitForTimeout(600); await a.shot('97-venceu-lorde'); must(await has(a, 'Torneio sem fim'), 'sumiu o caminho para o torneio');
    await a.page.waitForTimeout(3500); const x = a.label('Fechar a conquista'); if (await x.count()) await a.tap(x, 400);
    await a.tap('Ver o final da história!', 200); await steps(a, FINALE, '98-final'); await a.sees('Ana'); must((await saved(a)).seen.includes('final'), 'o final não foi marcado'); await a.sees('Torneio sem fim, nível 3');
    // Dá para rever na engrenagem.
    await a.tap(a.label('Ajustes'), 500); await a.shot('99-ajustes-final'); await a.tap('Ver o final', 900); await a.sees(/Que silêncio gostoso!/); await a.tap('Pular', 700); await a.sees('Torneio sem fim, nível 3');
    // Com o Lorde vencido, a Festa acaba na festa.
    await a.tap(a.label('Festa da Coroação'), 900); for (const [, cta] of PARTY.slice(0, 3)) await a.tap(cta, 400); await a.sees(/graças a você, Ana/); await a.tap('Voltar ao mapa', 700); await a.sees('Ana');
  });
  await part('historia: sem animações', { data: almost({ calm: true }), size: small }, async a => {
    await a.tap('Ana', 1200); await a.tap(a.label('Ajustes'), 500); await a.tap('Ver a história', 900); await still(a, 'história'); await a.shot('100-calma-historia');
    await a.tap('Toque na caixa!', 300); await still(a, 'caixa aberta'); await a.tap('Acordar as peças', 300); await a.tap('Próximo', 300); await still(a, 'vento'); await a.shot('101-calma-vento'); const go = await a.page.getByText('E agora?', { exact: true }).boundingBox(); must(go.y + go.height + 20 <= small.height, 'o botão da história ficou cortado no celular baixo'); await a.tap('Pular', 900);
    await a.tap(a.label('Festa da Coroação'), 700); await a.tap('Próximo', 300); await a.tap('Colocar a coroa!', 300); await still(a, 'coroa'); await a.shot('102-calma-rainha'); await a.tap('Próximo', 300); await a.tap('Viva!', 300); await a.tap('Quem é?', 300); await still(a, 'Lorde'); await a.shot('103-calma-lorde');
    await a.page.reload(); await beatLorde(a); await a.page.waitForTimeout(4500); const x = a.label('Fechar a conquista'); if (await x.count()) await a.tap(x, 400);
    await a.tap('Ver o final da história!', 400); await still(a, 'final'); for (const [text, cta] of FINALE) { await a.sees(text); await a.shot(`104-calma-final-${cta.replace(/\W+/g, '-')}`); await a.tap(cta, 400); }
  });
}
