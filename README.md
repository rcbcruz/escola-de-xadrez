# Escola de xadrez

App para revisar suas partidas do chess.com com o Stockfish e estudar aberturas, no iPhone e no computador. Feito com Expo (React Native).

**Versão web:** https://rcbcruz.github.io/escola-de-xadrez/

## O que tem

- **Revisar:** busca suas partidas direto do chess.com pelo usuário (ou cole um PGN). O Stockfish analisa no próprio aparelho e classifica cada lance como no Game Review: Brilhante, Ótimo, Melhor, Excelente, Bom, Livro, Imprecisão, Erro, Chance perdida e Capivarada.
- **Treinador:** explicação automática de cada lance ("isso deixa o bispo de c4 sem defesa", "permite um garfo", "havia mate em 2"), com os botões Melhor lance, Ver continuação e Tentar de novo.
- **Resumo:** precisão dos dois jogadores, contagem de cada tipo de lance, desempenho por fase e gráfico da partida.
- **Aberturas:** 9 lições (Italiana, Espanhola, Gambito da Dama, Londres, Caro-Kann, Siciliana Najdorf, Francesa, Índia do Rei, Eslava), com modo de prática e armadilhas.
- **Jogar:** partidas contra o Stockfish em 6 níveis (≈ 800 a 2400+), com o treinador comentando cada lance seu, dica, voltar lance e opção de começar por uma das aberturas estudadas.
- **Treinar:** exercícios montados a partir dos seus próprios erros (com explicação de por que o seu lance falha), quiz e testes de abertura com nota.
- **Progresso:** sequência de dias de estudo, plano do dia, evolução do rating no chess.com e da precisão, aberturas dominadas e onde você mais perde pontos.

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
- `src/data/lessons.ts`: conteúdo das lições de abertura.
- `src/screens/`: telas. `src/components/`: tabuleiro, barra de avaliação, ícones e balão do treinador.

## Créditos

- [Stockfish.js](https://github.com/nmrugg/stockfish.js) 19 lite (GPL-3.0), carregado do jsDelivr na primeira análise; Stockfish 10 asm.js como reserva.
- [chess.js](https://github.com/jhlywa/chess.js) (BSD-2).
- Nomes de aberturas: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0).
- Peças "cburnett" de Colin M.L. Burnett (CC BY-SA 3.0).
- Partidas pela [API pública do chess.com](https://www.chess.com/news/view/published-data-api). Este app não tem relação com o chess.com.
