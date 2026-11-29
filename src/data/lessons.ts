export type Trap={nome:string;linha:string;com:string[];moral:string};
export type Lesson={id:string;g:string;nome:string;en:string;eco:string;cor:'w'|'b';estilo:string;resumo:string;quando:string[];ideias:string[];erros:string[];linha:string;com:string[];trap?:Trap};
export const SAMPLE=`[Event "Paris"]
[Site "Ópera de Paris"]
[Date "1858.11.02"]
[White "Paul Morphy"]
[Black "Duque de Brunswick e Conde Isouard"]
[Result "1-0"]
[Opening "Defesa Philidor"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`;

/* ---------- Lições de abertura ---------- */
export const LESSONS: Lesson[] =[
{id:"italiana",g:"Com brancas",nome:"Italiana (Giuoco Piano)",en:"Italian Game",eco:"C50–C54",cor:"w",estilo:"Clássica e flexível",
resumo:"O bispo vai a c4 e mira f7, o ponto mais fraco das pretas no começo. A versão moderna é calma (c3 + d3): você desenvolve tudo, roca e só depois abre o jogo com d4.",
quando:["Você abre com 1.e4 e o adversário responde 1...e5.","Quer posições abertas sem decorar muita teoria.","Contra quem gosta de tática cedo: a linha c3/d3 tira o susto e leva ao seu plano."],
ideias:["Bc4 pressiona f7.","c3 prepara d4 e dá casa ao bispo em b3/c2.","Manobra clássica: Te1, Cbd2–f1–g3.","h3 impede ...Bg4, que cravaria o cavalo de f3."],
erros:["Atacar cedo com Cg5 sem preparo.","Esquecer que ...d5 é o lance libertador das pretas.","Cair na isca 3...Cd4 com 4.Cxe5? (veja a armadilha)."],
linha:"1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O O-O 7.Re1 a6 8.Bb3 Ba7 9.h3",
com:["Ocupa o centro e abre caminho para a dama e o bispo.","As pretas disputam o centro do mesmo jeito.","Desenvolve atacando o peão de e5.","Defende e5 desenvolvendo uma peça.","O lance que define a Italiana: o bispo mira f7.","Giuoco Piano: as pretas espelham, mirando f2.","Prepara d4 e abre as casas c2 e b3 para o bispo.","Desenvolve e ataca e4.","Versão moderna: defende e4 e deixa d4 para depois.","As pretas também jogam sólido.","Rei seguro antes de qualquer ação.","Mesmo plano das pretas.","A torre apoia e4 e libera f1 para o cavalo (Cbd2–f1–g3).","Dá ao bispo a casa a7, longe de um d4 que viria com ganho de tempo.","Recua antes que ...b5 ou ...Ca5 incomodem o bispo.","Bispo seguro na diagonal a7–g1.","Impede ...Bg4. Agora o plano é Cbd2–f1–g3 e d4 no momento certo."],
trap:{nome:"Armadilha Blackburne-Shilling",linha:"1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 4.Nxe5 Qg5 5.Nxf7 Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#",
com:["","","","","","Lance duvidoso das pretas que arma uma isca.","Parece ganhar um peão de graça... é a isca.","Ataca o cavalo e o peão g2 ao mesmo tempo.","Ganancioso: garfo em dama e torre, mas ignora o perigo.","Come g2 e ameaça a torre.","Salva a torre.","Xeque, ganhando mais um peão.","Única defesa.","Mate abafado: o rei está cercado pelas próprias peças."],
moral:"Contra 3...Cd4, não pegue o peão: jogue 4.Cxd4 ou 4.O-O e você fica melhor."}},

{id:"espanhola",g:"Com brancas",nome:"Espanhola (Ruy López)",en:"Ruy Lopez",eco:"C60–C99",cor:"w",estilo:"Posicional, pressão de longo prazo",
resumo:"Bb5 ataca o cavalo que defende e5. Não ganha nada de imediato, mas cria uma pressão no centro que dura a partida inteira. É a abertura mais jogada da história nos níveis altos.",
quando:["Contra 1...e5, quando você topa estudar um pouco mais que na Italiana.","Gosta de posições de manobra, em que o melhor plano vence."],
ideias:["Pressão indireta em e5 com Bb5.","c3 + d4 para montar o centro ideal.","O bispo recua a4–b3–c2 e continua mirando o roque.","Manobra Cbd2–f1–g3, como na Italiana."],
erros:["Achar que 4.Bxc6 dxc6 5.Cxe5 ganha peão: 5...Dd4 recupera.","Prender o próprio bispo em b3 (veja a Arca de Noé)."],
linha:"1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3",
com:["Ocupa o centro.","Resposta simétrica.","Ataca e5.","Defende e5.","A Espanhola: ataca o defensor de e5.","Defesa Morphy: pergunta ao bispo o que ele quer.","Mantém a pressão sem trocar.","Contra-ataca e4.","Roque: e4 está defendido indiretamente (se ...Cxe4, Te1 recupera).","Fechada: desenvolve e prepara o roque.","Agora e4 está defendido de verdade, e Bxc6 + Cxe5 vira ameaça.","Afasta o bispo e ganha espaço.","O bispo continua mirando f7.","Defende e5 de vez.","Prepara d4 e guarda a casa c2 para o bispo.","As pretas rocam.","Impede ...Bg4 e prepara d4: a posição clássica da Espanhola Fechada."],
trap:{nome:"Arca de Noé",linha:"1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 d6 5.d4 b5 6.Bb3 Nxd4 7.Nxd4 exd4 8.Qxd4 c5 9.Qd5 Be6 10.Qc6+ Bd7 11.Qd5 c4",
com:["","","","","","","","Defesa Steinitz Diferida.","As brancas abrem o centro.","Afasta o bispo.","Recua para b3: agora ele pode ficar preso.","Troca para abrir caminho.","","","Natural, mas é o erro.","Ataca a dama com ganho de tempo.","Ameaça a torre de a8 e o peão f7.","Corta a diagonal.","Xeque.","Bloqueia.","Volta a atacar.","O bispo de b3 está preso pelos peões: as pretas ganham uma peça."],
moral:"Bispo em b3 contra peões pretos em a6 e b5: cuidado com ...c5–c4 prendendo-o. Aqui, 8.Dxd4? perde; recapturar com dama nessa estrutura é o erro."}},

{id:"gambito-dama",g:"Com brancas",nome:"Gambito da Dama",en:"Queen's Gambit Declined",eco:"D30–D69",cor:"w",estilo:"Posicional, planos claros",
resumo:"Com 2.c4 as brancas oferecem um peão para tirar o peão preto de d5. Não é um gambito de verdade: se as pretas aceitarem, o peão é recuperado com facilidade. No Recusado, as pretas seguram o centro mas fecham o bispo de c8.",
quando:["Você abre com 1.d4 e quer uma abertura lógica, com poucas armadilhas.","Ótima para quem gosta de planos claros no meio-jogo."],
ideias:["c4 desafia d5 e ganha espaço.","Bg5 crava o cavalo que defende d5.","Ataque de minoria: depois de cxd5, avance b4–b5 contra os peões da ala da dama.","Pressão na coluna c com Tc1."],
erros:["Tentar segurar o peão a todo custo quando as pretas aceitam (2...dxc4): basta e3/e4 e Bxc4.","Cair na Armadilha do Elefante capturando em d5 com o cavalo."],
linha:"1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6 8.Bd3",
com:["Centro com o peão da dama, que já nasce protegido.","As pretas bloqueiam.","O 'gambito': oferece o peão c4 para desviar o peão de d5.","Recusado: segura d5, mas fecha o bispo de c8, o problema eterno das pretas aqui.","Mais pressão em d5.","Defende d5.","Crava o cavalo que defende d5.","Desfaz a cravada.","Abre caminho para o bispo de f1.","Rei seguro.","Desenvolvimento natural.","Prepara ...c5 ou ...e5 para libertar o jogo.","Torre na coluna c, que vai se abrir.","Reforça d5: estrutura sólida.","O bispo mira h7. Plano típico: cxd5 e ataque de minoria com b4–b5."],
trap:{nome:"Armadilha do Elefante",linha:"1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Nbd7 5.cxd5 exd5 6.Nxd5 Nxd5 7.Bxd8 Bb4+ 8.Qd2 Bxd2+ 9.Kxd2 Kxd8",
com:["","","","","","","","Parece deixar d5 fraco...","","","Erro: as brancas acham que o cavalo de f6 está cravado.","A cravada é falsa!","Ganha a dama...","...mas vem um xeque intermediário.","Forçado.","Recupera a dama.","","As pretas ficam com uma peça a mais."],
moral:"Uma cravada com a dama atrás não é absoluta. Antes de capturar, confira se o oponente tem um xeque intermediário."}},

{id:"londres",g:"Com brancas",nome:"Sistema Londres",en:"London System",eco:"D02 / A46",cor:"w",estilo:"Sistema: os mesmos lances contra quase tudo",
resumo:"Você monta sempre a mesma estrutura: d4, Bf4, e3, Cf3, c3, Cbd2, Bd3. É sólido, rápido de aprender e ótimo para voltar a jogar sem estudar muita teoria.",
quando:["Quer jogar rápido sem decorar: os mesmos 6 a 8 lances funcionam contra quase tudo.","Voltando ao xadrez: dá confiança e posições conhecidas."],
ideias:["Bispo em f4 antes de e3, para não ficar preso.","Pirâmide c3–d4–e3: centro muito sólido.","Ce5 + f4 para atacar o roque.","Se o bispo for trocado em g3, hxg3 abre a coluna h para a torre."],
erros:["Jogar no piloto automático contra ...Db6 (ataca b2): responda com Db3 ou Dc1.","Deixar o bispo de f4 ser trocado por ...Ch5 sem reagir."],
linha:"1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 O-O 8.Bd3",
com:["Centro.","As pretas bloqueiam.","O Londres: o bispo sai antes de e3 para não ficar preso.","Desenvolve.","Reforça d4 e abre o bispo de f1.","Estrutura sólida.","Desenvolve.","O melhor plano das pretas: atacar d4 imediatamente.","Pirâmide c3–d4–e3.","Mais pressão em d4.","O cavalo vai a d2, não c3, para não bloquear o peão c.","Oferece trocar o bom bispo das brancas.","Mantém o bispo; se ...Bxg3, hxg3 abre a coluna h.","Rei seguro.","O bispo mira h7. Plano: Ce5, f4, Df3 e ataque no roque."]},

{id:"caro-kann",g:"Com pretas contra 1.e4",nome:"Defesa Caro-Kann",en:"Caro-Kann Defense",eco:"B10–B19",cor:"b",estilo:"Sólida e segura",
resumo:"As pretas preparam ...d5 com o peão c6. A grande vantagem: o bispo de casas claras sai para f5 antes de ...e6, então você fica com uma estrutura firme e sem peça ruim.",
quando:["Contra 1.e4, se você prefere segurança a complicações.","Contra atacantes: a estrutura é difícil de quebrar.","Leva a muitos finais em que a estrutura preta é melhor."],
ideias:["...d5 apoiado por ...c6.","O bispo de c8 sai antes de ...e6.","A ruptura ...c5 libera o jogo.","Paciência: menos espaço, mas nenhuma fraqueza."],
erros:["Na linha ...Cd7, jogar ...Cgf6 sem cuidado contra De2 (mate abafado, veja a armadilha).","Ficar passivo demais e nunca romper com ...c5."],
linha:"1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7 8.h5 Bh7 9.Bd3 Bxd3 10.Qxd3 e6",
com:["As brancas ocupam o centro.","Caro-Kann: prepara ...d5 com o apoio do peão c.","Centro clássico.","Desafia e4 já.","Defende e4 (variante Clássica).","Troca o peão central.","Recupera.","A grande vantagem da Caro: o bispo sai antes de ...e6.","Ataca o bispo com ganho de tempo.","Recua mantendo a diagonal.","Ameaça h5 para prender o bispo.","Dá a casa h7 ao bispo.","Desenvolve.","Impede Ce5 e prepara ...Cgf6.","Ganha espaço.","O bispo recua para h7.","Oferece trocar o melhor bispo das pretas.","Trocar alivia a posição.","Dama centralizada.","Estrutura sólida. Plano: ...Cgf6, ...Be7 ou ...Bd6, roque e a ruptura ...c5."],
trap:{nome:"Mate abafado em d6",linha:"1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2 Ngf6 6.Nd6#",
com:["","","","","","","","Variante Karpov: boa, mas exige cuidado.","Arma escondida: a dama na coluna e.","Natural... e perdedor.","Mate! O peão de e7 está cravado pela dama e não pode capturar."],
moral:"Na linha 4...Cd7, se as brancas jogarem 5.De2, responda 5...Cdf6. Sempre olhe o que a dama na coluna e está cravando."}},

{id:"siciliana",g:"Com pretas contra 1.e4",nome:"Siciliana Najdorf",en:"Sicilian Defense: Najdorf Variation",eco:"B90–B99",cor:"b",estilo:"Combativa e afiada",
resumo:"As pretas lutam pelo centro de forma assimétrica: o peão c troca pelo peão d das brancas. A Najdorf (5...a6) é a escolha dos jogadores que querem ganhar com pretas. Exige estudo: comece pelas ideias.",
quando:["Contra 1.e4 quando você quer jogar para ganhar com pretas.","Se gosta de tática e posições desequilibradas.","Também vale estudar com brancas: você vai enfrentá-la muito."],
ideias:["Controle da casa d5.","Coluna c semiaberta para as torres pretas.","Ataque de peões na ala da dama: ...b5–b4.","Com roques opostos, quem atacar mais rápido vence."],
erros:["Esquecer de controlar d5: um cavalo branco ali fica gigante.","Atacar devagar quando os roques são opostos."],
linha:"1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O 10.O-O-O Nbd7",
com:["Centro.","Siciliana: controla d4 pelo lado, sem simetria.","Desenvolve.","Controla e5 e prepara ...Cf6.","As brancas abrem o jogo.","Troca um peão lateral por um central: vantagem de longo prazo.","Recupera com o cavalo centralizado.","Ataca e4 com ganho de tempo.","Defende e4.","O lance Najdorf: controla b5 e prepara ...e5 e ...b5.","Ataque Inglês: o plano é f3, Dd2, roque grande e g4–g5.","Ganha espaço e expulsa o cavalo do centro.","Recua sem bloquear nada.","Controla d5, a casa-chave.","Segura e4 e prepara g4.","Desenvolve.","Conecta as peças.","Rei pequeno.","Roques opostos: corrida de ataques.","Prepara ...b5 e ...Tc8."]},

{id:"francesa",g:"Com pretas contra 1.e4",nome:"Defesa Francesa",en:"French Defense",eco:"C00–C19",cor:"b",estilo:"Sólida com contra-ataque",
resumo:"Com ...e6 e ...d5 as pretas atacam e4. Muitas vezes as brancas avançam e5 e ganham espaço; aí as pretas atacam a base da cadeia de peões (d4) com ...c5.",
quando:["Contra 1.e4, se você gosta de estruturas fixas e planos claros.","Contra jogadores que avançam peões: você ataca a base da cadeia."],
ideias:["Ataque a base da cadeia com ...c5 (e às vezes ...f6).","Pressão em d4 com ...Cc6 e ...Db6.","O bispo de c8 é o 'bispo ruim': planeje ativá-lo."],
erros:["Ficar passivo e deixar as brancas atacarem livremente no roque.","Esquecer o sacrifício Bxh7+ quando o cavalo de f6 sai."],
linha:"1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.e5 Nfd7 5.f4 c5 6.Nf3 Nc6 7.Be3 cxd4 8.Nxd4 Bc5",
com:["Centro.","Francesa: prepara ...d5 com o apoio de e6.","Centro clássico.","Ataca e4.","Defende e4.","Mais pressão em e4 (Clássica).","Variante Steinitz: ganha espaço expulsando o cavalo.","Recua para atacar a cadeia de peões depois.","Reforça e5: as brancas ficam com muito espaço.","Regra de ouro na Francesa: ataque a base da cadeia (d4).","Defende d4.","Mais pressão em d4.","Segura d4.","Abre a coluna c.","Recupera.","Bispo ativo contra o cavalo de d4. Plano: ...Db6 e roque."]},

{id:"india-rei",g:"Com pretas contra 1.d4",nome:"Índia do Rei",en:"King's Indian Defense",eco:"E60–E99",cor:"b",estilo:"Contra-ataque dinâmico",
resumo:"As pretas deixam as brancas montarem um centro enorme e depois o atacam com ...e5 ou ...c5. Com o centro fechado, a partida vira uma corrida: pretas atacam o rei, brancas atacam na ala da dama.",
quando:["Contra 1.d4, se você quer jogar para ganhar com pretas e gosta de atacar o rei.","Contra jogadores posicionais que não gostam de caos."],
ideias:["Deixar o centro para as brancas e atacá-lo depois.","O bispo de g7 é sua melhor peça: não troque à toa.","Com o centro fechado: ...f5–f4 e avanço de peões contra o rei.","Corrida: quem chegar primeiro no rei inimigo vence."],
erros:["Atacar só com peças e esquecer o avanço ...f5.","Ignorar o ataque branco na ala da dama (c5, Cb5)."],
linha:"1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7",
com:["Centro.","Flexível: ainda não define o peão central.","Ganha espaço.","Prepara o fianqueto.","Desenvolve.","O bispo na grande diagonal.","As brancas montam um centro enorme.","As pretas deixam: vão atacá-lo depois.","Desenvolve.","Rei seguro primeiro.","Variante Clássica.","O golpe no centro.","Rei seguro.","Pressão em d4.","Fecha o centro com ganho de tempo.","O cavalo vai à ala do rei. Plano: ...Ce8 ou ...Cd7, ...f5 e ataque no rei."]},

{id:"eslava",g:"Com pretas contra 1.d4",nome:"Defesa Eslava",en:"Slav Defense",eco:"D10–D19",cor:"b",estilo:"Sólida",
resumo:"Como no Gambito Recusado, as pretas seguram d5, mas com o peão c6, então o bispo de c8 continua livre. É a irmã da Caro-Kann contra 1.d4.",
quando:["Contra 1.d4 e 2.c4, se você quer solidez sem ficar com bispo ruim.","Boa dupla com a Caro-Kann: mesma estrutura, menos teoria para estudar."],
ideias:["...c6 apoia d5 e mantém a diagonal c8–h3 aberta.","Bf5 ou Bg4 antes de ...e6.","Rupturas ...e5 ou ...c5 depois de desenvolver."],
erros:["Tentar segurar o peão de c4 com ...b5 depois que as brancas jogaram a4.","Esquecer o peão b7 depois que o bispo sai: Db3 ataca b7."],
linha:"1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4 8.O-O O-O",
com:["Centro.","As pretas bloqueiam.","O Gambito da Dama.","Eslava: defende d5 com o peão c, sem fechar o bispo de c8.","Desenvolve.","Desenvolve.","Mais pressão em d5.","Agora sim aceita o peão: as brancas vão recuperá-lo, mas gastam um tempo.","Impede ...b5, que seguraria o peão.","Bispo ativo antes de ...e6: a grande vantagem da Eslava.","Prepara Bxc4.","Estrutura sólida.","Recupera o peão.","Crava o cavalo e controla e4.","Rei seguro.","Posição saudável. Plano: ...Cbd7, ...De7 e a ruptura ...e5 ou ...c5."]}
];

