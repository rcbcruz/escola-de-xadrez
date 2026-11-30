# rcpolgar xadrez (Escola de xadrez): notas para quem for mexer no código

- App Expo (SDK 58) em TypeScript, sem expo-router: a navegação é um estado simples em `App.tsx` (`src/nav.tsx`). Abas: Plano, Treinar, Jogar, Revisar, Aberturas (`nav.setTab(aba, sub)`; Treinar tem sub-abas taticas/erros/finais/quiz); telas empilhadas: summary, review, lesson, test, endgame, progress, settings.
- Motor: Stockfish 19 lite single (WASM) servido pelo próprio site (`public/engine/`, a página baixa e passa ao worker como blob, para o service worker guardar), com jsDelivr e Stockfish 10 asm.js de reserva (`EngineHost*.tsx`). O app funciona offline (`scripts/pwa.mjs` gera o `sw.js`). `evaluate(fen, depth, multipv, skill)`; o bot usa `skill` + profundidade baixa.
- `src/chess/judge.ts` julga qualquer lance (classe + explicação) e é usado por exercícios, testes e bot. Atividade diária fica em `src/progress.ts` (chave `activity`).
- Todo texto da interface é em português do Brasil. Lances são mostrados em notação portuguesa via `pt()` (C, B, T, D, R); internamente tudo é SAN em inglês (chess.js 1.x).
- Avaliações (`PosEval.cp`) são sempre do ponto de vista das brancas. Mate é codificado como ±(10000 − 10·n).
- Classificação em `src/chess/review.ts` usa perda de pontos esperados (fórmula de win% do lichess): Excelente < 0,02, Bom < 0,05, Imprecisão < 0,10, Erro < 0,20, Capivarada ≥ 0,20. "Chance perdida" = erro logo depois de um erro do adversário.
- Analise com MultiPV 2: a segunda linha detecta lances "Ótimos" (únicos).
- Antes de commitar: `npm run typecheck` e `npm run test:review`. Para conferir a interface: `npm run build:web` e abrir `dist/`.
- Visual "clube de xadrez": fundo feltro verde-escuro #0e1f18 (claro: papel #f3efe4), amarelo #ffd25e da marca para ações (`t.primary`; texto amarelo usa `t.accent`), tabuleiro de madeira #ecd6ac/#a97a50, seta do motor verde #5fd39a. Títulos em Young Serif (`F.display`/`F.black`), texto em Archivo, e a palavra "rcpolgar" em ArchivoX (`F.brand`). Logo em `src/components/Logo.tsx`; ícones gerados de `mark.svg` com o verde novo.
- Plano de 4 semanas em `src/plan.ts`; missões contam pela atividade de `progress.ts`. Táticas vêm da API do Lichess (`/api/puzzle/next?angle=tema&difficulty=`): jogue todos os lances do `pgn`; `solution[0]` é o lance do usuário.
- Finais em `src/data/endgames.ts`: confira toda posição nova com o motor (o SF19 lite chegou a travar em 8/8/8/3k4/8/8/8/4K2Q w; o motor reinicia sozinho após 60 s).
- `Board` aceita tocar ou arrastar (um único PanResponder sobre o tabuleiro, com `aria-label` "Tabuleiro"; a peça arrastada é um `Animated.View`). Com `premove={cor}` o usuário deixa um pré-lance na vez do adversário, jogado assim que `movable` volta para essa cor; Jogar e Finais usam isso (ajuste `settings.premove`).
- Análise automática (`src/autoSync.tsx`): só roda com o app em Plano/Revisar/Aberturas e para se você for jogar ou treinar; a missão de revisão conta ao abrir a revisão de uma partida sua. Pontos fracos em `src/weak.ts` (stats `tacticStats` + motivos dos erros nas partidas). Corrida: `RushScreen`, recorde em `rushBest`.
- Atlas de aberturas em `src/data/atlas.ts`: toda linha nova passa por `npx tsx scripts/atlas-test.ts`.
- "Meus erros" usa repetição espaçada: `solved[id] = {t, box}`, intervalos 0/1/3/7 dias.
