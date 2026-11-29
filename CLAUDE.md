# Escola de xadrez: notas para quem for mexer no código

- App Expo (SDK 58) em TypeScript, sem expo-router: a navegação é um estado simples em `App.tsx` (`src/nav.tsx`). Abas: Revisar, Aberturas, Treinar, Perfil; telas empilhadas: summary, review, lesson.
- Todo texto da interface é em português do Brasil. Lances são mostrados em notação portuguesa via `pt()` (C, B, T, D, R); internamente tudo é SAN em inglês (chess.js 1.x).
- Avaliações (`PosEval.cp`) são sempre do ponto de vista das brancas. Mate é codificado como ±(10000 − 10·n).
- Classificação em `src/chess/review.ts` usa perda de pontos esperados (fórmula de win% do lichess): Excelente < 0,02, Bom < 0,05, Imprecisão < 0,10, Erro < 0,20, Capivarada ≥ 0,20. "Chance perdida" = erro logo depois de um erro do adversário.
- Analise com MultiPV 2: a segunda linha detecta lances "Ótimos" (únicos).
- Antes de commitar: `npm run typecheck` e `npm run test:review`. Para conferir a interface: `npm run build:web` e abrir `dist/`.
- Visual: fundo índigo escuro (#14152a), casas #e4e5f6/#7a7fc9, verde #12b886 para ações e para a seta do motor. Fontes Unbounded (títulos) e Schibsted Grotesk (texto).
