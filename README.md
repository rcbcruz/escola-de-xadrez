# rcpolgar xadrez

App de xadrez para voltar a subir de rating: revisa suas partidas do chess.com com o Stockfish, ensina aberturas e finais, traz táticas do Lichess por tema e organiza tudo num plano de 4 semanas. Roda no iPhone e no computador. Feito com Expo (React Native). Irmão do pcpolgar.

**Versão web:** https://rcbcruz.github.io/escola-de-xadrez/

## O que tem

- **Plano:** plano de férias de 4 semanas (Tirar a ferrugem, Repertório, Finais e conversão, Competição). Cada dia tem missões que se marcam sozinhas pela atividade no app, e cada semana tem uma meta medida (capivaradas contra o bot, nota nos testes, finais conquistados, rating). Inclui a checklist antes de cada lance e o link para o guia do treinador.
- **Treinar:**
  - Táticas do Lichess por tema (peça pendurada, garfo, cravada, mates...) e dificuldade, com explicação do erro e seta da refutação.
  - Meus erros: posições das suas partidas com repetição espaçada (voltam em 1, 3 e 7 dias até fixar).
  - Finais essenciais (mate com dama e com torre, oposição, regra do quadrado, Lucena, Philidor) jogados contra o Stockfish na força máxima.
  - Quiz de aberturas.
- **Tabuleiro:** mova tocando na peça e no destino ou arrastando. Contra o bot e nos finais dá para deixar um pré-lance na vez do adversário (desligável em Ajustes).
- **Jogar:** partidas contra o Stockfish em 6 níveis (≈ 800 a 2400+), com o treinador comentando cada lance, dica, voltar lance e opção de começar por uma abertura estudada. Conta as capivaradas da partida.
- **Revisar:** busca suas partidas do chess.com pelo usuário (ou cole um PGN). O Stockfish analisa no aparelho e classifica cada lance como no Game Review (Brilhante, Ótimo, Melhor, Excelente, Bom, Livro, Imprecisão, Erro, Chance perdida, Capivarada), com explicação automática.
- **Aberturas:** 9 lições com prática, armadilhas e testes com nota.
- **Progresso:** sequência de estudo, rating e precisão, táticas, finais, erros fixados, onde você perde pontos e quanto dos seus erros graves acontece com menos de 1 minuto no relógio.

## Como usar no iPhone

### Opção 1: pelo Expo Go (app nativo, sem App Store)

1. No iPhone, instale o **Expo Go** pela App Store (é grátis).
2. No computador, instale o [Node.js](https://nodejs.org) (versão LTS).
3. No terminal do computador:
   ```bash
   git clone https://github.com/rcbcruz/escola-de-xadrez.git
   cd escola-de-xadrez
   npm install
   npx expo start
   ```
4. Aponte a câmera do iPhone para o QR code que aparece no terminal. O app abre dentro do Expo Go.

O iPhone e o computador precisam estar na mesma rede Wi-Fi. Se não estiverem, use `npx expo start --tunnel`.

### Opção 2: pela versão web

Abra https://rcbcruz.github.io/escola-de-xadrez/ no Safari e toque em **Compartilhar → Adicionar à Tela de Início**.

### Instalar de forma permanente, como app próprio

Fora da App Store, isso exige um Mac com Xcode (`npx expo run:ios --device`; com Apple ID gratuito, a assinatura vale 7 dias) ou uma conta Apple Developer (US$ 99/ano) com `eas build`.

## Desenvolvimento

```bash
npm install
npm run web          # abre no navegador
npm start            # Expo Go no celular
npm run typecheck    # checagem de tipos
npm run test:review  # analisa a partida de exemplo e imprime classificações e explicações
```

A cada push na branch `main`, o GitHub Actions publica a versão web no GitHub Pages.

### Estrutura

- `src/chess/engine.ts`: fila de comandos UCI do Stockfish. `EngineHost.tsx` roda o motor numa WebView no iOS; `EngineHost.web.tsx`, num Web Worker.
- `src/chess/review.ts`: análise da partida, classificação dos lances e precisão.
- `src/chess/explain.ts`: frases do treinador.
- `src/data/lessons.ts`: conteúdo das lições de abertura. `src/data/endgames.ts`: posições dos finais (conferidas com o motor).
- `src/plan.ts`: semanas, missões e metas do plano; temas de tática do Lichess.
- `src/progress.ts`: atividade diária (táticas, finais, revisões, partidas contra o bot).
- `src/screens/`: telas. `src/components/`: tabuleiro, barra de avaliação, ícones, logo (`Logo.tsx`) e balão do treinador.

## Créditos

- [Stockfish.js](https://github.com/nmrugg/stockfish.js) 19 lite (GPL-3.0), carregado do jsDelivr na primeira análise; Stockfish 10 asm.js como reserva.
- [chess.js](https://github.com/jhlywa/chess.js) (BSD-2).
- Táticas pela [API do Lichess](https://lichess.org/api) (banco de problemas CC0).
- Fonte Archivo (SIL OFL 1.1); as versões largas em `assets/fonts/ArchivoX-*` são instâncias da fonte variável.
- Nomes de aberturas: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0).
- Peças "cburnett" de Colin M.L. Burnett (CC BY-SA 3.0).
- Partidas pela [API pública do chess.com](https://www.chess.com/news/view/published-data-api). Este app não tem relação com o chess.com.
