// Posições de partidas reais dos mestres (gerado por .scratch/gen.ts e conferido pelo Stockfish 10):
// para cada partida, a posição antes de cada jogada do mestre e as jogadas aceitas (a da partida e as que dão o mesmo mate).
// As partidas inteiras foram jogadas lance a lance no chess.js; scripts/arena-test.ts confere de novo cada posição.
export const POS: Record<string, [fen: string, accept: string[]][]> = {
  chilingirova: [
    ["r1b2rk1/pp1p1p1p/2n3pQ/5qB1/8/2P5/P4PPP/4RRK1 w - - 1 1", ["Qxf8+"]],
    ["r1b2k2/pp1p1p1p/2n3p1/5qB1/8/2P5/P4PPP/4RRK1 w - - 0 2", ["Bh6+"]],
    ["r1b3k1/pp1p1p1p/2n3pB/5q2/8/2P5/P4PPP/4RRK1 w - - 2 3", ["Re8#"]],
  ],
  karpov: [
    ["4rrk1/p1pb1ppp/1p6/n1qPB3/8/2PBR3/5PPP/3QR1K1 w - - 2 25", ["Bxh7+"]],
    ["4rr2/p1pb1ppk/1p6/n1qPB3/8/2P1R3/5PPP/3QR1K1 w - - 0 26", ["Qh5+"]],
    ["4rrk1/p1pb1pp1/1p6/n1qPB2Q/8/2P1R3/5PPP/4R1K1 w - - 2 27", ["Bxg7"]],
    ["4rr2/p1pb1pk1/1p6/n1qP3Q/8/2P1R3/5PPP/4R1K1 w - - 0 28", ["Rg3+"]],
    ["4rr2/p1p2pk1/1p6/n1qP3Q/6b1/2P3R1/5PPP/4R1K1 w - - 2 29", ["Rxg4+","Qxg4+"]],
    ["4rr2/p1p2p2/1p3k2/n1qP3Q/6R1/2P5/5PPP/4R1K1 w - - 1 30", ["Qg5#"]],
  ],
  berkes: [
    ["1r1q1r2/pbpnbpk1/1p2p1p1/6P1/3PBQP1/5N2/PPP2P2/2KR3R w - - 3 18", ["Rh7+"]],
    ["1r1q1r2/pbpnbp1k/1p2p1p1/6P1/3PBQP1/5N2/PPP2P2/2KR4 w - - 0 19", ["Qh2+"]],
    ["1r1q1rk1/pbpnbp2/1p2p1p1/6P1/3PB1P1/5N2/PPP2P1Q/2KR4 w - - 2 20", ["Rh1"]],
  ],
  magerramov: [
    ["3r1r1k/1p3p1p/p2p4/4n1NN/6bQ/1BPq4/P3p1PP/1R5K w - - 0 1", ["Nxf7+"]],
    ["3r1rk1/1p3N1p/p2p4/4n2N/6bQ/1BPq4/P3p1PP/1R5K w - - 1 2", ["Nf6+"]],
    ["3r1r2/1p3Nkp/p2p1N2/4n3/6bQ/1BPq4/P3p1PP/1R5K w - - 3 3", ["Qh6#"]],
  ],
  topalov: [
    ["b2r3r/k4p1p/p2q1np1/NppP4/3p1Q2/P4PPB/1PP4P/1K1RR3 w - - 1 24", ["Rxd4"]],
    ["b2r3r/k4p1p/p2q1np1/Np1P4/3p1Q2/P4PPB/1PP4P/1K2R3 w - - 0 25", ["Re7+"]],
    ["b2r3r/4Rp1p/pk1q1np1/Np1P4/3p1Q2/P4PPB/1PP4P/1K6 w - - 2 26", ["Qxd4+"]],
    ["b2r3r/4Rp1p/p2q1np1/kp1P4/3Q4/P4PPB/1PP4P/1K6 w - - 0 27", ["b4+"]],
    ["b2r3r/4Rp1p/p2q1np1/1p1P4/kP1Q4/P4PPB/2P4P/1K6 w - - 1 28", ["Qc3"]],
  ],
  negulescu: [
    ["8/2r1q2p/7k/2pR1Q2/4p2p/1P2P3/5PP1/6K1 w - - 0 1", ["Qg4"]],
    ["8/2r4p/7k/2pRq3/4p1Qp/1P2P3/5PP1/6K1 w - - 2 2", ["Rxe5"]],
    ["8/2r4p/7k/2p1R3/4p1Q1/1P2P2p/5PP1/6K1 w - - 0 3", ["Rh5#","Re6#","Qg5#"]],
  ],
  vasconcellos: [
    ["4rqk1/pp4P1/3p3p/2pP4/Q1P4B/K1n3P1/PP6/8 b - - 0 1", ["Nb1+"]],
    ["4rqk1/pp4P1/3p3p/2pP4/Q1P4B/1K4P1/PP6/1n6 b - - 2 2", ["Qf3+"]],
    ["4r1k1/pp4P1/3p3p/2pP4/Q1P4B/5qP1/PPK5/1n6 b - - 4 3", ["Re2+"]],
    ["6k1/pp4P1/3p3p/2pP4/Q1P4B/5qP1/PP2r3/1nK5 b - - 6 4", ["Re1+"]],
    ["6k1/pp4P1/3p3p/2pP4/Q1P4B/5qP1/PPK5/1n2r3 b - - 8 5", ["Qd1#"]],
  ],
  savon: [
    ["8/6Bp/2k5/8/1p2b1P1/1P5B/KP5P/3r4 b - - 0 1", ["Rd5"]],
    ["8/6Bp/2k5/3r2P1/1p2b3/1P5B/KP5P/8 b - - 0 2", ["Ra5#"]],
  ],
  tan: [
    ["3r2k1/pRp2p2/6pQ/5b2/2B5/2qP2P1/P6P/6K1 w - - 0 1", ["Bxf7+"]],
    ["3r4/pRp2k2/6pQ/5b2/8/2qP2P1/P6P/6K1 w - - 0 2", ["Rxc7+"]],
    ["3r4/p1q2k2/6pQ/5b2/8/3P2P1/P6P/6K1 w - - 0 3", ["Qh7+"]],
  ],
  najdorf: [
    ["5r1k/7r/p2p1b2/4p2Q/1p6/6R1/PPP3RP/1KN2q2 w - - 1 1", ["Qxh7+"]],
    ["5r2/7k/p2p1b2/4p3/1p6/6R1/PPP3RP/1KN2q2 w - - 0 2", ["Rh3+"]],
    ["5r2/7k/p2p4/4p3/1p5b/7R/PPP3RP/1KN2q2 w - - 2 3", ["Rxh4#"]],
  ],
  ernst1: [
    ["3r1rk1/pp2bpp1/4pn1p/q1p1N2P/3P1B2/8/PPP1QPP1/1K1R3R w - - 0 18", ["Ng6"]],
  ],
  ernstmid: [
    ["3r1rnk/pp2b1p1/4Q1Pp/q1p5/3P1B2/8/PPP2PP1/1K1R3R w - - 1 21", ["Bxh6"]],
    ["3r1rnk/pp2b3/4Q1Pp/q1p5/3P4/8/PPP2PP1/1K1R3R w - - 0 22", ["Rxh6+"]],
  ],
  ernst2: [
    ["5r2/pp2QPk1/6r1/q1p5/3P4/6R1/PPP2PP1/1K6 w - - 5 27", ["Qe5+"]],
    ["5r2/pp3k2/6r1/q1p1Q3/3P4/6R1/PPP2PP1/1K6 w - - 0 28", ["Qf5+"]],
    ["5r2/pp3k2/5r2/q1p2Q2/3P4/6R1/PPP2PP1/1K6 w - - 2 29", ["Qd7#"]],
  ],
  trygstad: [
    ["8/8/p2Q3p/6k1/2B2p2/P4K2/1q5P/8 w - - 0 1", ["h4+"]],
    ["8/8/p2Q3p/7k/2B2p1P/P4K2/1q6/8 w - - 1 2", ["Bf7+"]],
    ["8/5B2/p2Q3p/8/5p1k/P4K2/1q6/8 w - - 0 3", ["Qxh6#"]],
  ],
  radjabov: [
    ["4Q3/6r1/5p1k/5K1p/4p2P/5P2/8/8 w - - 0 1", ["Qh8+"]],
    ["7Q/7r/5p1k/5K1p/4p2P/5P2/8/8 w - - 2 2", ["Qxf6#"]],
  ],
  karjakin: [
    ["2R5/4bppk/1p1p4/5R1P/4PQ2/5P2/r4q1P/7K w - - 1 1", ["Qh6+"]],
    ["2R5/4bp1k/1p1p3p/5R1P/4P3/5P2/r4q1P/7K w - - 0 2", ["Rxf7#"]],
  ],
  grischuk: [
    ["5kr1/3q4/1p1P4/2r1Q2R/8/8/PpP5/1K2R3 w - - 1 1", ["Rf1+"]],
    ["5kr1/5q2/1p1P4/2r1Q2R/8/8/PpP5/1K3R2 w - - 3 2", ["Qe7+"]],
    ["6r1/4Qqk1/1p1P4/2r4R/8/8/PpP5/1K3R2 w - - 5 3", ["Qxf7#"]],
  ],
  century1: [
    ["r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17", ["Be6"]],
  ],
  century2: [
    ["1Q6/5pk1/2p3p1/1p2N2p/1b5P/1b4n1/r5P1/2K5 b - - 0 1", ["Ne2+"]],
    ["1Q6/5pk1/2p3p1/1p2N2p/1b5P/1b6/r3n1P1/1K6 b - - 2 2", ["Nc3+"]],
    ["1Q6/5pk1/2p3p1/1p2N2p/1b5P/1bn5/r5P1/2K5 b - - 4 3", ["Ba3#","Rc2#"]],
  ],
  greenblatt: [
    ["6k1/3Q2p1/3n4/4p3/8/2Pq2P1/PP1Nbr2/R1K5 b - - 0 1", ["Rf1+"]],
    ["6k1/3Q2p1/3n4/4p3/8/2Pq2P1/PP2b3/R1K2N2 b - - 0 2", ["Qd1#"]],
  ],
  brandts: [
    ["r1b4k/ppp5/7p/2PPb2q/2B1Q3/5pr1/PP5P/1N1R2RK b - - 0 1", ["Qxh2+"]],
    ["r1b4k/ppp5/7p/2PPb3/2B1Q3/5pr1/PP5K/1N1R2R1 b - - 0 2", ["Rh3#"]],
  ],
  fine1: [
    ["r1b1k2r/pppp1ppp/8/b2P4/2B4q/1Q6/PB3PP1/R4RK1 w kq - 0 15", ["Bxg7"]],
    ["r1b1k1r1/pppp1pBp/8/b2P4/2B4q/1Q6/P4PP1/R4RK1 w q - 1 16", ["Rfe1+","Rae1+"]],
    ["r1bk2r1/pppp1pBp/8/b2P4/2B4q/1Q6/P4PP1/R3R1K1 w - - 3 17", ["Qg3"]],
  ],
  pilnik: [
    ["6rk/pp5n/5PpQ/3q2P1/4p3/2P3R1/PP4RK/8 w - - 1 1", ["Qxh7+"]],
    ["6r1/pp5k/5Pp1/3q2P1/4p3/2P3R1/PP4RK/8 w - - 0 2", ["Rh3#"]],
  ],
  benko: [
    ["r6k/pp1b2p1/3Np2p/r3P3/1q1p1PRQ/2nB4/2PK1B1P/4R3 w - - 1 1", ["Qxh6+"]],
    ["r5k1/pp1b2p1/3Np2Q/r3P3/1q1p1PR1/2nB4/2PK1B1P/4R3 w - - 1 2", ["Qxg7#"]],
  ],
};
