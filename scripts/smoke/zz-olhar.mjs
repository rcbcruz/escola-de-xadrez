export default async function ({ part, kids, FULL }) {
  for (const id of ['madeira','lousa','chocolate','mar','doces','bosque','lua','salao']) await part('zolhar ' + id, { data: kids({ ...FULL, calm: true, coins: 100, owned: ['madeira','lousa','chocolate','mar','doces','bosque','lua','salao'], skin: 'turma', board: id, free: { foe: 'bip', rating: 250, skin: 'turma', help: true } }) }, async a => {
    await a.tap('Ana', 1000); await a.tap(a.label('Modo livre'), 700); await a.tap(a.page.getByRole('button', { name: /^Jogar contra .*!$/ }).first(), 1200);
    const b = await a.board(); const q = b.width / 8; const at = s => [b.x + ('abcdefgh'.indexOf(s[0]) + 0.5) * q, b.y + (8.5 - +s[1]) * q];
    await a.page.mouse.click(...at('e2')); await a.page.waitForTimeout(80); await a.page.mouse.click(...at('e4')); await a.page.waitForTimeout(3000); await a.page.mouse.click(...at('f1')); await a.page.waitForTimeout(1800); await a.shot('z-' + id);
  });
}
