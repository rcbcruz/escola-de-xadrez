// JOGAR segue a aventura: um perfil em cada capítulo, um toque abre o próximo passo.
export default async function ({ part, kid, kids, FULL }) {
  // Trilha feita (tudo com estrela), sem Liga nem Festa.
  const trail = (extra = {}) => kid({ stars: FULL.stars, seen: ['historia'], ...extra });
  const beat = (...ids) => Object.fromEntries(ids.map(id => [id, { wins: 1, games: 1, stars: 3 }]));
  const chapter = (name, profile, label, after) => part(`aventura: ${name}`, { data: kids(profile) }, async a => {
    await a.tap('Ana', 1200);
    // Sem mestre e com a Liga aberta, o app abre na escolha: volta para o mapa.
    if (await a.page.getByLabel('Voltar', { exact: true }).count()) await a.tap(a.label('Voltar'), 900);
    await a.sees(label); await a.shot(`80-jogar-${name.replace(/\W+/g, '-')}`);
    await a.tap(a.page.getByLabel(`Jogar: ${label}`, { exact: true }), 2200); await after(a);
  });
  await chapter('trilha', kid({ seen: ['historia', 'peao'] }), 'Passo a passo', a => a.board());
  await chapter('festa', trail(), 'Festa da Coroação', a => a.sees('O reino inteiro veio'));
  await chapter('campeao', trail({ seen: ['historia', 'coroacao'] }), 'Escolha seu campeão', a => a.sees('Judit'));
  const champ = arena => trail({ seen: ['historia', 'coroacao'], mentor: 'judit', arena });
  await chapter('robo', champ(beat('bip')), 'contra o Bop', a => a.board());
  await chapter('chefao', champ(beat('bip', 'bop')), 'contra o Capitão Ferrugem', async a => { await a.sees('Chefão!'); await a.shot('81-chefao-entrada'); });
  await chapter('torneio', champ(beat('bip', 'bop', 'ferrugem', 'dragao', 'bagunca')), 'Torneio sem fim, nível 3', a => a.board());
  // Celular pequeno com o nome mais comprido: o botão cresce para baixo, sem cortar.
  await part('aventura: celular pequeno', { data: kids(champ(beat('bip', 'bop'))), size: { width: 360, height: 600 } }, async a => {
    await a.tap('Ana', 1200); await a.sees('contra o Capitão Ferrugem'); await a.shot('82-jogar-pequeno');
  });
}
