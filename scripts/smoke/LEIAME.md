Cada arquivo `.mjs` daqui é uma parte do `npm run test:app`:

```js
export default async function ({ part, kid, kids, FULL }) {
  await part('nome da parte', { data: kids(kid()) }, async a => {
    await a.tap('Ana'); await a.sees('Vila dos Peões'); await a.shot('70-exemplo');
  });
}
```

Rodar só uma parte: `npm run test:app -- "nome da parte"`.
