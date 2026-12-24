# Histórico do projeto (passagem de conversa, dez/2026)

Resumo do que foi decidido e feito até 07/12/2026 na conversa longa com o Claude, para qualquer conversa nova continuar daqui. As regras técnicas detalhadas estão no `CLAUDE.md`; aqui ficam as decisões e o que falta.

## O que é

- **rcpolgar xadrez**: app de xadrez para adultos (análise de partidas do chess.com, aberturas, táticas, finais, plano de 4 semanas).
- **Xequinho**: setor infantil, com link próprio. É o foco atual: lançar primeiro só o infantil, depois Android e iOS.
- Links:
  - Adulto: https://rcbcruz.github.io/escola-de-xadrez/
  - Xequinho: https://rcbcruz.github.io/escola-de-xadrez/xequinho/
- Dono: Rodrigo. Prefere respostas em pt-BR, objetivas e simples.

## Decisões importantes

- **Ensinar de verdade, sem pressa:** 9 mundos (um por peça, mate, jogadas especiais, Robô Amigo), 6 fases por mundo mais bônus, e uma faixa por mundo (da branca à preta).
- **Liga dos Robôs** depois do tutorial (abre após o mundo `mate`): Bip e Bop, depois três chefões cada vez mais "assustadores" (Capitão Ferrugem, Dragão de Lata, Lorde Bagunça).
  - Robôs em JS, sem Stockfish, para a força ser previsível (níveis de uns 250 a 700).
  - A Faísca comenta as jogadas e deixa voltar a jogada nos primeiros robôs.
  - Há um treino antes de cada chefão.
- **Estilos de jogadores reais** (dez/2026, issue #12, substituiu os mentores bichinhos que o Rodrigo achou fracos): a criança escolhe jogar como um campeão de verdade e aprende como ele, como um espelho.
  - Judit Polgár (ataque), Garry Kasparov (energia), Mequinho (contra-ataque), Magnus Carlsen (paciência e finais) e Bobby Fischer (precisão).
  - Nome real e fatos verdadeiros, caricatura carinhosa em estilo emoji (nunca foto) e sem falas inventadas.
  - Autorização de nome e imagem antes de lançar: o Rodrigo já marcou reunião para conseguir todas (no caso do Fischer, com os herdeiros).
  - Mestre único: a criança escolhe um só. Vencendo o desafio final, abre o baú com tabuleiro e peças do tema dele (#16): dragão de fogo (Judit), tempestade de raios (Kasparov), floresta do Brasil (Mequinho), vikings do fiorde (Magnus) e noite das estrelas (Fischer), cada um com efeito próprio na captura.
  - Caricaturas no traço das peças, com rosto próprio de cada um (#18). Fotos reais só com licença e autorização.
  - A criança sobe de nível no estilo a cada 3 faixas. Caminho do Mestre com aberturas e táticas de cada um e um desafio final contra o robô do estilo.
- **Personagens próprios** (SVG no código) para as peças, a Faísca e os robôs.
- **Linguagem infantil:** "jogada" (não "lance"), "capturar" (não "comer"), "Voltar jogada".
- **Legibilidade:** nada de texto solto ou transparente sobre o cenário. Tudo em cartão sólido; o que está trancado usa cadeado.
- **Tela "Por que xadrez?"** para os pais: a história dos Polgár e o que as pesquisas dizem, sem exagero (Sala e Gobet).
- **Jogo:** tocar ou arrastar as peças; diálogos sempre com "Pular".

## Já feito (até o commit 75a0004)

- **Liga e chefões:** Liga dos Robôs com chefões (entrada própria, falas, vira amigo ao perder, Taça da Liga) e treino antes de cada chefão.
- **Fases:** 23 fases novas. Os mundos passaram a ter 6 fases, e quem já tinha os mundos antigos continua com eles feitos.
- **Faixas e recompensas:**
  - Faixas até a preta, com certificado.
  - Missões do dia e baú.
  - Meu Castelo com enfeites (removido em dez/2026, ver #13).
  - Telas de vitória e de "tenta de novo".
- **Estilos completos** (antes eram mentores): escolha, evolução, dicas, fatos no álbum, Caminho do Mestre e desafio final.
- **Personagens no tabuleiro grande; jogo** com tocar ou arrastar e diálogos com "Pular".
- **Área dos pais** e "Por que xadrez?".
- **Testes automáticos:** `test:kids`, `test:arena` e `test:review`.

## Depois do histórico

- **Peças de cada adversário (#13):** cada robô e chefão da Liga joga com tabuleiro e peças próprios; ao vencer, a criança ganha as peças e escolhe em "Minhas peças". O Meu Castelo saiu; o baú do dia deixa as peças douradas.
- **Coleção, Loja e moedas (#13):** a Coleção mostra todos os conjuntos; a Loja vende conjuntos por moedas ganhas nas partidas (Reino do Gelo, Patrulha Espacial, Monstros da Noite). As skins podem transformar o personagem (cavalo-pesadelo, dragão, cavalo-marinho, torre assombrada...), sem perder a essência da peça.
- **Skins caprichadas (#13):** as 6 peças de cada conjunto foram redesenhadas, e cada conjunto tem animação própria de captura e de movimento, com som.

- **Aprender jogando (#34, 08/12):** trilha mais curta e sem cansar: em cada peça, como anda, como captura e uma mini-partida somando as peças já aprendidas (peões → torres → bispos → cavalos → rainha), com placar de pontos. Cartão de cada peça com o que faz e quanto vale. No rei, xeque-mate numa fase só e depois a partida completa (19 fases no total). Mate e Jogadas Especiais viraram "Mais desafios"; a Liga, a escolha do estilo e o Caminho do Mestre abrem depois da partida completa.
- **Ajuda nas mini-partidas (08/12):** bolinha vermelha onde a peça pode ser capturada, aviso da Faísca com "Voltar jogada", e o estilo escolhido depois da partida completa começa como Iniciante.
- **Jeito de usar (#40, 08/12):** botão JOGAR e barra de ícones no mapa; engrenagem com modo daltônico, sem animações e peças clássicas; fase com o tabuleiro logo em cima e dica na lâmpada; peça fantasma mostra a jogada; ajuda depois de 2 erros; voz ligada para os menores; Estúdio de voz para gravar as falas; "Como está indo" na área dos pais. Sem limite de fases por dia (o Rodrigo prefere deixar a criança jogar à vontade).
- **Visual (#44, 08/12):** missões numa faixa fina, tela de vitória em partes com botões fixos, ícones desenhados, textos maiores e tabuleiro que se ajusta ao celular pequeno e ao tablet.
- **Desafio do dia (#48, 08/12):** 3 problemas novos por dia (capturar, salvar, mate), gerados e conferidos pelo app, com a semana em bolinhas e sem punição por faltar.
- **Jogar em casa (#50, 08/12):** duas pessoas no mesmo celular, da Guerra dos Peões à partida completa, com ajuda da Faísca para quem está aprendendo e revanche.
- **Escola de Táticas (#52, 08/12):** Garfo, Cravada e Ataque duplo, 3 fases cada, com jogadas calculadas e conferidas.
- **Torneio sem fim (#56, 08/12):** robô que acompanha o nível da criança (1 a 30), no fim da Liga.
- **Eventos da época (#58, 08/12):** Natal, Férias, Páscoa, Festa Junina, Semana das Crianças e Saci, com chefão e peças de cada evento. Desafio do dia e Jogar em casa viraram dois quadradinhos lado a lado no mapa.
- **Já sabe jogar? (08/12):** ao criar o perfil, escolher "Ainda não", "Sabe como as peças andam" (começa pelas mini-partidas) ou "Já joga partidas" (vai direto para o mestre e a Liga). Tirada a pergunta de multiplicação da Área dos pais.
- **Conquistas (#61, 08/12):** 17 medalhas no álbum, com quanto falta, e aviso de conquista nova no mapa com moedas.
- **Personagens 2.0 (#70, 24/12):** olhos e volume novos, peças escuras legíveis, 56 peças novas (os 6 eventos e os 5 mestres agora têm os 6 corpos próprios), capturas e movimentos novos, tabuleiro vivo, peças que reagem a xeque e mate, chefões dos eventos fantasiados e cenário que muda com a hora e a época.
- **Capturas caprichadas (#72, 24/12):** cada peça captura com um golpe próprio, vem a pancada com palavra de quadrinho e os pontos, e a peça capturada voa para fora da casa, onde acontece a cena do conjunto (20 cenas novas, com som). Também: festa na promoção, "XEQUE!", "XEQUE-MATE!", torre do roque deslizando e en passant com efeito.
- **Peças fáceis de ver (#74, 24/12):** o Rodrigo não conseguia saber qual era a rainha, qual era o bispo. No tabuleiro, as peças agora têm a forma do xadrez bem marcada (iguais em todos os conjuntos, nas cores de cada um), claras bem claras e escuras bem escuras; os personagens fantasiados ficam nas falas, no mapa e na Coleção, ou no tabuleiro para quem escolher na engrenagem. Tabuleiro de ponta a ponta no celular, casas mais limpas, bolinhas amarelas e nome da peça ao tocar. Prints em `docs/prints/pecas/`.
- **Base confiável (#76, 24/12):** cópia do perfil por link (área dos pais), dados conferidos ao abrir, tela de erro amigável, app adulto carregado à parte (o link do Xequinho baixa uns 25% menos), cartão bonito ao mandar o link e um teste automático que abre o app e joga em todo pull request.
- **Código das telas reorganizado (#77, 24/12):** o `KidsApp.tsx` passou de 70 KB para 12 KB; cada grupo de telas tem o seu arquivo em `src/kids/app/`. Nada mudou para a criança (fotos das telas iguais antes e depois).
- **Toque com folga e área dos pais (#78, 24/12):** tocar ou soltar a peça pertinho da casa certa vale; a primeira vez vai mais direto para o jogo; a área dos pais ganhou tempo combinado por dia (opcional), ajustes recolhidos e a página de privacidade, com a opção de não participar da contagem.
- **Rever a partida (#79, 24/12):** no fim de cada partida a criança revê a melhor jogada e tenta de novo até duas posições em que podia ter jogado melhor. O app também abre mais rápido, porque as respostas das aulas só são calculadas na hora.
- **Modo livre (#85, 24/12):** a criança escolhe quem enfrentar (mestres ou robôs), o rating de 250 a 2000 e as peças, sem prêmio nem punição. No fim, a análise da partida abre só para quem quiser. As forças foram medidas contra o próprio Stockfish com rating limitado.
- **Música de Natal (#89, 24/12):** caixinha de música no mapa e nos menus durante o evento, com melodias de domínio público feitas pelo próprio app.
- **Organismo, rodada 1 (#91, 24/12):** 20 agentes que moram no repositório (`.claude/agents/`, regras em `docs/organismo/REGRAS.md`) examinaram o app, conversaram, votaram e construíram. A partida não some mais (dá para sair e continuar), o empate se explica, a Dica dá mate, os botões cabem na tela, a voz não se corta, as moedas voam, a medalha sai na hora da vitória, o JOGAR segue a aventura, a história ganhou final, a Loja virou vitrine com 8 tabuleiros à venda e o backup do adulto não apaga mais as crianças. Votos, conversas e o que ficou para a rodada 2 em `docs/organismo/rodadas/01.md`.
- **Issues em dia (24/12):** as 27 já entregues foram fechadas com o número do PR; só ficaram abertas as pendentes da tabela abaixo.
- **Para a App Store Kids (#5):** decidir o contador GoatCounter (é de terceiros) e voltar com o portão dos pais antes dos links para fora.

## Pendente (está nas Issues)

| Issue | O que | Depende do Rodrigo? |
| --- | --- | --- |
| #1 | Contas e sincronização (Supabase) | Sim: URL e chave pública (anon) |
| #2 | Marca no INPI (Xequinho e rcpolgar) e autorização de nome e imagem dos jogadores | Sim |
| #3 | Política de privacidade e LGPD infantil (a página já está no app) | Sim: revisão jurídica e contato |
| #4 | Android na Play Store | Sim: conta Google Play e login no Expo |
| #5 | iOS na App Store | Sim: conta Apple Developer |
| #6 | Narração gravada | Sim: quem grava |
| #7 | Ilustrador (personagens e emblemas) | Sim: contratar |
| #8 | Teste com crianças reais | Sim: as sessões |
| #63 | Desafiar amigo por código e modo escola | Sim: depende das contas da #1 |

## Ideias que ficaram para depois


## Onde está cada coisa

- **Código:** este repositório. As regras e a arquitetura estão no `CLAUDE.md`.
- **Quadro de design** "Xequinho — personagens e tabuleiro" (artifact do Claude): https://claude.ai/code/artifact/4aae8b86-6b12-4086-92f6-3daf094e1138
- **Doc** "Xequinho — o que falta para ficar profissional" (artifact do Claude, id `2a97aecd-818e-4da9-bcb8-58607e68f579`), atualizado em 24/12/2026.
- **Publicação:** GitHub Pages pelo `.github/workflows/pages.yml` a cada merge na `main`.

## Como trabalhar daqui pra frente

1. O pedido vira uma issue.
2. Criar uma branch por tarefa e abrir um Pull Request com prints.
3. O Claude junta o PR quando o check fica verde (autorizado em dez/2026), e só então o site publica.
4. Toda regra nova vai para o `CLAUDE.md` no mesmo PR.

Regras fixas:
- O Claude nunca digita senhas nem commita chaves; o Rodrigo entra nas contas (GitHub, Expo, Apple, Supabase).
- Antes de abrir o PR: `npm run typecheck`, `npm run test:review`, `npm run test:kids` e `N=0 npx tsx scripts/arena-test.ts`.
