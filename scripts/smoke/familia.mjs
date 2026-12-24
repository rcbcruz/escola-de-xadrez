// O progresso não some por engano: lixeira, apagar de vez, backup, pausa, pergunta do adulto e link cortado.
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export default async function ({ part, kid, kids, URL_ADULT }) {
  const day = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const all = a => a.page.evaluate(() => JSON.stringify({ ...localStorage }));
  const stored = (a, k) => a.page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), k);
  const two = () => kids(kid({ name: 'Nina', stars: { p1: 3, p2: 2 } }), kid({ id: 'k2', name: 'Beto', stars: { p1: 1 } }));

  await part('familia: apagar, trazer de volta e apagar de vez', { data: { ...two(), 'partida:k1': '{}', 'partida:k2': '{}' } }, async a => {
    const del = async name => { await a.tap('Editar perfis'); await a.tap(a.label(`Apagar ${name}`), 200); await a.tap('Confirmar', 400); await a.tap('Pronto', 300); };
    await del('Nina');
    if ((await stored(a, 'kids')).length !== 1 || (await stored(a, 'lixeira'))[0]?.kid.name !== 'Nina') throw new Error('não foi para a lixeira: ' + await all(a));
    await a.page.reload(); await a.tap('Área dos pais', 900); await a.sees('Perfis apagados'); await a.sees('5 estrelas. Sai de vez em 7 dias.'); await a.page.getByText('Perfis apagados').scrollIntoViewIfNeeded(); await a.shot('70-lixeira');
    await a.tap('Trazer Nina de volta', 600);
    const nina = (await stored(a, 'kids')).find(k => k.name === 'Nina'); if (nina?.stars.p1 !== 3 || nina.stars.p2 !== 2) throw new Error('voltou sem as estrelas');
    await a.page.evaluate(() => localStorage.setItem('estragado:kids', '[{"name":"Nina",'));
    await a.tap('Voltar', 700); await del('Nina'); await a.tap('Área dos pais', 900);
    await a.tap('Apagar de vez', 300); await a.tap('Toque de novo: não dá para desfazer', 800);
    const left = await all(a); if (/Nina|partida:k1/.test(left)) throw new Error('sobrou a Nina: ' + left);
    if (!left.includes('partida:k2') || (await stored(a, 'kids.bak'))?.[0]?.name !== 'Beto') throw new Error('o irmão perdeu a proteção: ' + left);
    await a.page.reload(); await a.sees('Beto'); if (await a.page.getByText('Nina').count()) throw new Error('a Nina voltou');
  });

  await part('familia: prazo da lixeira vence ao abrir', { data: { kids: '[]', 'kids.bak': JSON.stringify([kid({ name: 'Nina' })]), 'partida:k1': '{}', lixeira: JSON.stringify([{ kid: kid({ name: 'Nina' }), at: Date.now() - 8 * 86400000 }]) } }, async a => {
    await a.sees('Começar a aventura'); const left = await all(a); if (/Nina|partida:k1/.test(left)) throw new Error('o nome ficou no aparelho: ' + left);
  });

  await part('familia: apagar o único perfil não deixa a tela presa', { data: kids(kid()) }, async a => {
    await a.tap('Editar perfis'); await a.tap(a.label('Apagar Ana'), 200); await a.tap('Confirmar', 500); await a.sees('Começar a aventura');
  });

  await part('familia: restaurar o backup do adulto mantém as crianças', { url: URL_ADULT, data: { profile: JSON.stringify({ name: 'Rodrigo' }), ...two() } }, async a => {
    const file = join(tmpdir(), `rcpolgar-backup-${process.pid}.json`);
    writeFileSync(file, JSON.stringify({ app: 'rcpolgar', v: 1, at: '2026-12-01T00:00:00Z', data: { profile: JSON.stringify({ name: 'Rodrigo' }) } }));
    await a.tap('Rodrigo', 1500); await a.tap(a.label('Ajustes e perfil'), 900);
    await a.tap('Restaurar backup', 400); await a.page.getByText('Escolher arquivo e substituir').scrollIntoViewIfNeeded(); await a.shot('71-backup-aviso');
    const chooser = a.page.waitForEvent('filechooser'); await a.tap('Escolher arquivo e substituir', 100); await (await chooser).setFiles(file);
    await a.page.waitForEvent('load', { timeout: 8000 }); await a.sees('Nina'); await a.sees('Beto');
    if ((await stored(a, 'kids'))[0].stars.p1 !== 3) throw new Error('estrelas perdidas');
  });

  // Relógio controlado: os minutos passam sem esperar (salta de um em um, sem desenhar cada quadro).
  await part('familia: a pausa vale saindo e voltando', { data: kids(kid({ name: 'Nina', stars: { p1: 3 }, calm: true })) }, async a => {
    await a.page.clock.install({ time: new Date('2026-12-10T15:00:00-03:00') }); await a.page.reload(); await a.page.clock.runFor(3000);
    const tap = async what => { await a.page.getByText(what, { exact: true }).last().click(); await a.page.clock.runFor(1000); };
    await tap('Nina');
    const pass = async min => { for (let i = 0; i < min; i++) { await a.page.clock.fastForward(60000); await a.page.clock.runFor(100); } };
    await pass(20);
    await a.sees('O Caco cansou!'); await a.sees('Volte daqui a pouco!'); await a.shot('72-pausa');
    await tap('Tchau por hoje!'); await pass(1); await tap('Nina'); await a.sees('O Caco cansou!');
    await tap('Tchau por hoje!'); await pass(6); await tap('Nina');
    if (await a.page.getByText('O Caco cansou!').count()) throw new Error('5 minutos de descanso não zeraram a conta');
  });

  await part('familia: errar a pergunta fecha por 1 minuto', { data: kids(kid({ name: 'Nina', stars: { p1: 3 }, limit: 20, minutes: { [day()]: 20 } })), size: { width: 360, height: 600 } }, async a => {
    const open = async () => { await a.tap(a.page.getByText(/Um adulto deixou mais/), 500); };
    await a.tap('Nina', 1500); await open();
    const [x, y] = (await a.page.getByText(/quanto é \d+ × \d+/).textContent()).match(/\d+/g).map(Number);
    await a.tap(String(x * y + x), 500); await a.sees('A pergunta fechou por 1 minuto'); await a.shot('73-pergunta-fechada');
    await a.tap('Voltar a jogar', 800); await open(); await a.sees('A pergunta fechou por 1 minuto');
    if (await a.page.getByText(/quanto é/).count()) throw new Error('a pergunta reabriu na hora');
  });

  await part('familia: link de cópia cortado avisa', {}, async a => {
    await a.page.goto('about:blank'); await a.page.goto(URL_ADULT + 'xequinho/#XQ1.q1ZKVrIqKSpN1VFKy8zJU7Iy%');
    await a.page.locator('#splash').waitFor({ state: 'detached', timeout: 15000 }); await a.sees('O link chegou cortado'); await a.shot('74-link-cortado'); await a.tap('Entendi', 400);
    if (await a.page.evaluate(() => location.hash)) throw new Error('o endereço ficou com o link quebrado');
  });
}
