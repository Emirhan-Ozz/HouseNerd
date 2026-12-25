// node test/bulmaca-uret.mjs yazdı, elle değiştirme. 670 bulmaca, kolaydan zora.
// Satır: rakibin hatasından önceki konum | rakibin hatası ve çözüm | tahmini zorluk | konular
export const BULMACALAR = `
8/p2n4/4kpp1/2p4p/2n4P/PPP1B1R1/6P1/4K3 b - - 0 41|c4e3 g3e3|508|oyunsonu asili
2r5/1Rkr1R2/6p1/7b/3N3P/8/PP1K4/8 b - - 0 44|c7b7 f7d7|532|oyunsonu asili
r3k2r/1p3ppp/pb6/3b4/PPqpP3/7P/2P1QPP1/R3K2R w KQkq - 0 17|e4d5 c4e2|536|ortaoyun
7R/3k2pR/3p1p2/3P4/p5n1/2N3P1/P3KP2/8 b - - 0 31|g4h2 h7g7|568|mat1 oyunsonu
1rb2rk1/pp4q1/2p5/4p2p/PPP5/N1P2p2/5PPK/3R4 w - - 0 29|d1d7 g7g2|580|mat1 oyunsonu
r1k2b1r/2p1np1p/1p4p1/1N6/p1pNb2P/4B3/PP1K1PP1/2R1R3 w - - 0 23|b5d6 c7d6|586|ortaoyun asili
4r1k1/rpqbnpb1/6pp/2p5/p2pP2P/P1P1PNP1/BP6/1N1RQR1K w - - 0 25|a2f7 g8f7|586|ortaoyun asili
2r4k/p4ppp/2bqp3/7r/p3Q3/1P3PPB/5N1P/2RR3K b - - 0 38|d6d1 f2d1|590|ortaoyun asili
2k5/5p2/prR1p1p1/1p2P2p/1P2BP1P/1PK5/8/8 b - - 0 46|b6c6 e4c6|590|oyunsonu asili
2k4r/2p1bp2/1pNp3p/1P3P1P/Pp2r3/6p1/2P3P1/2BK3R w - - 0 28|c6e7 e4e7|590|oyunsonu asili
r3kbr1/pp4pp/5p2/1Pp1n3/6P1/2q2N2/2P4P/4RK1R w q - 0 26|h1g1 c3f3|596|mat1 ortaoyun
3r4/1P6/5k2/5p1p/p5pP/P2p2P1/2pK1P2/2R5 w - - 0 52|c1c2 d3c2|596|oyunsonu acarak
7R/1p2k3/p3B3/q2pP3/3N4/r1P1K1P1/2n3P1/3Q4 w - - 0 46|e3d3 a5c3|600|ortaoyun acarak
2b2r2/3pkpbp/pRp2p2/8/4PBP1/p4P2/7P/r2N1RK1 w - - 0 25|d1e3 a1f1|616|ortaoyun
3rr3/2pbnpk1/1p1p1QPp/p7/P1PP2P1/1RP4R/4PP2/4KB2 b - - 0 25|g7f8 f6f7|616|mat1 ortaoyun
3k4/6p1/8/2p1R3/2P3N1/6n1/4rN1K/8 b - - 0 55|e2e5 g4e5|622|oyunsonu asili
4k1nQ/r7/1q2PP1p/1pp5/n2P4/p3B1P1/P4Q2/2R3KR b - - 0 38|b6a5 h8g8|624|mat1 ortaoyun sonsira
6k1/p1p2ppp/1pb5/8/7N/b5rP/2P3r1/6K1 w - - 0 34|g1h1 g3h3|628|mat1 oyunsonu
r6k/1p2q3/2p1p1BQ/p3Pp2/8/P1P4P/5KR1/3R4 b - - 0 35|e7h7 h6h7|636|mat1 oyunsonu
5k2/3Q1q2/6pb/3P4/P3pp2/1pB2P2/7P/5N1K w - - 0 45|f1d2 f7d7|638|oyunsonu asili
1rk2br1/Bp3p1p/2n5/4p3/2p2P2/P2q1p1P/1P4P1/R5KR w - - 0 23|a7f2 g8g2|640|mat1 ortaoyun
4k2r/1p3ppp/3B1b2/p7/PR2q3/3R4/5PPP/2r2K2 w - - 0 30|d3d1 c1d1|640|mat1 ortaoyun sonsira
r1b4r/ppppk1Np/3b2p1/1B2qR2/4P2Q/1PN5/P1nP2PP/R1B3K1 b - - 0 16|e5f6 h4f6|640|mat1 ortaoyun
2bk3r/1p1pbp1p/pN4p1/4pQ2/3pP3/8/1PRB1PPP/4R1K1 b - - 0 19|d4d3 c2c8|640|mat1 ortaoyun sonsira
Q3nk2/4R3/1p4qp/1R6/6pN/2P5/5PP1/6K1 b - - 0 59|g6g5 a8e8|640|mat1 oyunsonu sonsira
1r2kr2/1bpp2pp/p1p1n2q/2P1Np2/P3RP2/2B3P1/RPP4P/1N1Q3K b - - 0 19|e6d8 d1d7|640|mat1 ortaoyun
1rb2b1r/1pN1kp2/1Bqppn1p/6p1/2Q1P3/8/PPP2PPP/3R1K1R w - - 0 19|c4c6 b7c6|646|ortaoyun asili
4r3/3k1p1p/3p1p2/4qp2/r7/5PP1/p6P/Q2R2KR b - - 0 30|e5d4 d1d4|646|oyunsonu
8/4bk2/2B2p2/p5p1/P1b5/4B2r/5K1P/3R4 w - - 0 56|c6d5 c4d5|650|oyunsonu
r2qkb1r/ppp2ppp/2n1p3/1N1p4/3Pn2P/P3PQ2/1PP2PP1/R1B1KB1R b KQkq - 0 8|d8d6 b5d6|656|acilis
8/p6B/1rp1pk2/8/8/R1K5/4b2N/8 b - - 0 46|e2f3 h2f3|658|oyunsonu asili
6k1/5p2/5Kq1/2p5/5P2/p7/8/8 w - - 0 55|f6e5 g6e6|662|mat1 oyunsonu
2r2rk1/p4pb1/2b1p1pp/2R5/P1B2B1P/4P3/5PPR/2K5 w - - 0 26|c5c6 c8c6|666|ortaoyun asili
2r1k2r/pp3p1p/2n2p2/3NpP2/1bp5/8/PPP2PPP/R3K2R w KQk - 0 13|d5b4 c6b4|670|oyunsonu asili
2r1k2B/8/4r2p/8/1P4P1/P5P1/5RK1/8 b - - 0 45|c8c3 h8c3|670|oyunsonu asili
2rr4/1p2k2p/p4pp1/3Pp3/1P6/3B2PP/P4PK1/2R2R2 b - - 0 30|c8c1 f1c1|674|oyunsonu asili
5b2/4kppr/1R6/p2pp3/P6p/2r4P/2P2PP1/2BR2K1 w - - 0 32|c1f4 e5f4|674|oyunsonu asili
r1k2r2/2q2p2/2pR2pp/pp2R3/1P1QP2P/2P5/2B2P2/4K3 b - - 0 31|f8d8 d6d8|676|ortaoyun
1r2kr2/4bpp1/7p/p2N4/1n4P1/5P1P/1P1RQP2/1q2KR2 w - - 0 33|e2d1 b1d1|676|ortaoyun
2r2k2/1p3pr1/p3p3/P3P1Nn/1n5P/1P2NR2/1K1R1P2/8 b - - 0 34|g7g5 h4g5|678|ortaoyun asili
8/6k1/3R1P2/3pp1N1/b7/8/r5P1/2K5 b - - 0 57|g7g6 f6f7|678|oyunsonu acarak catal
8/1pR2k2/p2PR3/5P2/1P6/1P1P2b1/4N3/5K2 b - - 0 43|f7g8 e6e8|682|mat1 oyunsonu sonsira
3r2k1/1p4p1/2n1pq2/8/R6Q/5pP1/1P3P1P/2R3K1 w - - 0 38|c1c6 d8d1|682|mat1 oyunsonu sonsira
r3r3/p1k2Np1/1qR5/3PppBp/1b5P/4P2N/PP3PP1/3K3R b - - 0 24|c7b7 c6b6|684|ortaoyun
6k1/8/8/pP3NN1/7P/3R4/1r6/6K1 b - - 0 52|b2b4 d3d8|686|mat1 oyunsonu sonsira
rnbqkb1r/ppp1pp1p/5np1/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4|c1h6 f8h6|686|acilis asili
6k1/b7/p2p3p/2P3p1/1PPNP3/P5r1/1B3K1q/R7 w - - 0 54|f2e1 g3g1|686|mat1 oyunsonu sonsira
r5kr/8/1p4pp/p7/6R1/8/P1q2PP1/6K1 w - - 0 40|g1f1 c2d1|690|mat1 oyunsonu sonsira
k7/4R3/6p1/2p4p/2b5/2B2RP1/r5P1/6K1 b - - 0 56|a2c2 f3f8|698|mat1 oyunsonu sonsira
r1b2b1r/1p2p1p1/pqn3kp/3p4/1P2n3/N1B4P/P1QP1PP1/1R3K1R w - - 0 16|f2f3 b6f2|698|mat1 ortaoyun
8/3k4/6pp/4b3/P2p4/8/6K1/B3q3 w - - 0 58|g2h3 e1g3|698|mat1 oyunsonu
r2qk2r/pbpp1ppp/2p2n2/8/1b2P3/2PB4/PP1N1PPP/R1BQK2R b KQkq - 0 8|b4c3 b2c3|698|acilis asili
r5k1/pp6/2p1p3/8/8/1q1r1R1P/6P1/2K5 w - - 0 42|f3e3 d3d1|702|mat1 oyunsonu sonsira
2kr4/1p3p1p/1p5p/p2q1P2/2p5/P2p3P/1PKQ1P2/R3rR2 w - - 0 25|c2c3 d5d4|702|mat1 oyunsonu
3R4/1pr5/1k4r1/1R6/P2B3p/2P2P1P/1P1q2PK/8 b - - 0 55|b6a6 d8a8|702|mat1 oyunsonu
8/8/3k1p2/8/p4RP1/P2NnK2/8/4r3 b - - 0 50|e3c2 d3e1|702|oyunsonu
2k1r3/p1p3p1/2q5/3pPpK1/P3b3/7P/1R6/8 w - - 0 44|b2f2 c6h6|706|mat1 oyunsonu
rn3k1r/pp1b4/4N1Q1/3P3p/2P3P1/1P2Bq1P/Pb3P2/5RK1 b - - 0 29|d7e6 e3c5|706|mat1 ortaoyun
r3kb1r/1pp1qp1p/2n2np1/4N3/P1ppPQ2/7P/1PPP1PP1/R1B1K2R w KQkq - 0 14|e5c6 b7c6|706|ortaoyun asili
1r3r2/p1p1kpQ1/1pB1p2p/3NP3/nq1P4/4RN1P/2P2PP1/6K1 b - - 0 29|e6d5 g7f6|706|mat1 ortaoyun
6r1/b3k3/p4p2/1pp1p1qr/4R2Q/P7/3R1P1K/8 w - - 0 44|d2c2 g5g2|706|mat1 ortaoyun
5rk1/1pr2p2/p2p4/P4qn1/1P1p1PR1/3P3P/2PNR3/3K1B2 b - - 0 50|g8g7 g4g5|707|ortaoyun
3R3k/5p1p/4p2p/4P1r1/P7/5QP1/2q2P1P/6K1 b - - 0 31|g5g8 f3f6|710|mat1 oyunsonu
1R6/5ppk/4r3/3p4/1p6/1P3P2/4K3/6q1 w - - 0 56|e2d3 g1d1|710|mat1 oyunsonu
r3r1k1/pp3ppp/3Bpn2/1b1p4/3P4/3BN1P1/PPP2P1P/R3KR2 b Q - 0 17|b5d3 c2d3|710|ortaoyun asili
2k5/Qp2nprp/6p1/pN6/1P6/2N5/1P3PPP/1R1R2K1 b - - 0 29|g7g8 a7a8|710|mat1 ortaoyun sonsira
6k1/2r2p2/3bq1p1/3R4/4P3/rpBQ1P2/1P5P/5RK1 b - - 0 49|c7c3 d3c3|710|ortaoyun asili
8/4r3/8/6p1/4B2p/2P1R2P/1K3P2/6k1 b - - 0 58|g1f2 e3f3|714|oyunsonu
8/4Pk2/5P2/3p4/p2B3p/1r6/2q1K2P/8 w - - 0 62|e2e1 b3b1|714|mat1 oyunsonu sonsira
r1b1k2r/1p1p1ppp/3bpn2/pB6/1n2P2P/2N1B2R/PPP2PP1/RN2K3 w Qkq - 0 15|e1e2 b4c2|714|ortaoyun asili
3qkb1r/1bpp1pp1/2n5/rB1QP2p/1p2n3/4BN2/PPP2PPP/R3K2R w KQk - 0 12|d5e4 a5b5|718|ortaoyun asili
5r2/1R3pk1/2P1pn2/p2p2n1/2p3Pp/3qP2P/4KP2/5R2 w - - 0 42|e2e1 g5f3|718|mat1 oyunsonu
r3k1r1/1p1b1p2/1q2p3/p6p/4n1pQ/1PN2PN1/PBP4P/R4BKR w q - 0 26|g1g2 b6f2|718|mat1 ortaoyun
1r1qr1k1/pQ2bppp/2p1pn2/4Nb2/P2P4/2N1P3/BP3PPP/R1B1K1R1 w Q - 0 15|g2g3 b8b7|722|ortaoyun asili
r6r/5pb1/pQ4pp/R2kP3/7P/1bP2N2/1P3PP1/2B2RK1 b - - 0 23|d5c4 b6d4|722|mat1 ortaoyun
r1b1k1nr/pp1n1pp1/2p1p3/8/3Ppq1p/4Q3/PPP2PPP/R3KBNR b KQkq - 0 12|e8f8 e3f4|722|ortaoyun asili
r2r4/5k1p/1p2R3/p1p5/P5Q1/4P3/6PP/2R3K1 b - - 0 40|d8d7 c1f1|722|mat1 oyunsonu
4R2k/2b5/1p4p1/5r1p/2B4P/6P1/8/7K b - - 0 42|h8h7 e8e7|726|oyunsonu
1n6/1p4pk/2p1Q2p/2N2P2/2PP3P/6q1/p2R2P1/5K2 w - - 0 40|c5d3 a2a1q|726|oyunsonu terfi
r7/6Q1/4q3/2R4k/4p1N1/8/5PP1/6K1 b - - 0 45|h5h4 g7g5|726|mat1 oyunsonu
1r2k2r/Bbp2p2/2pp2pp/4p3/P7/5qPN/2PQ1P1P/1R2K2R w k - 0 26|h3g1 f3h1|726|ortaoyun asili
1r1qk2r/ppp1ppbp/3p2p1/5b2/1nPPn2P/2N3PN/PP1Q1P2/R1B1KB1R w KQk - 0 10|c3e4 f5e4|726|acilis asili
4r3/2p5/P5k1/2b3p1/8/5P1p/2r4P/5K2 w - - 0 53|a6a7 c2c1|726|mat1 oyunsonu sonsira
r5k1/8/3Bb2Q/ppP1P3/4Bp2/P3n1P1/3K1P2/R5R1 b - - 0 42|e3d5 h6h7|730|mat1 ortaoyun
6k1/pp3p2/7p/8/3r2P1/2r4P/4P1K1/4qB1R w - - 0 42|g2h2 e1g3|730|mat1 oyunsonu
r3k1r1/1p3p2/7p/p2p4/P5b1/Nn2p2P/1Pq5/7K w - - 0 35|a3c4 g4f3|730|mat1 oyunsonu
r1bk2r1/3n2p1/1pP1p1N1/pN3p1p/3P1P2/Q1R1PBP1/PP5P/4K2R b K - 0 23|g8e8 c6c7|730|mat1 ortaoyun
5k1r/p1pR4/2B3pp/2Q4n/P4q2/2P4B/5PPP/5RK1 b - - 0 29|f8e8 c5e7|730|mat1 ortaoyun
3rk2r/2p2p2/p1b4p/3n2p1/p1KP4/1nP1P2P/5qP1/R1Q2B1R w k - 0 30|c1b1 c6b5|730|mat1 ortaoyun
4k1n1/3r1p2/8/1p4q1/4P3/5R2/P1p1r3/4K3 w - - 0 43|e1f1 g5g2|730|mat1 oyunsonu
6k1/1p3rp1/p2p1pN1/2n1p3/8/P1N4Q/1P2PPP1/3RKBN1 b - - 0 26|a6a5 h3h8|730|mat1 ortaoyun sonsira
8/kp3p1p/8/7Q/K1r3p1/4q1P1/P7/5b2 w - - 0 51|a4b5 e3b6|730|mat1 oyunsonu
4k3/2p4p/2p1bq1B/p1PnN3/P2P3b/6N1/1r4PP/2RQ1K2 w - - 0 24|f1e1 f6f2|730|mat1 ortaoyun
5r2/p6k/2b1p1pp/p2qP3/2pR3P/P1P5/1r4P1/4K3 w - - 0 35|e1d1 f8f1|730|mat1 oyunsonu sonsira
rn4k1/5p2/p2p1B1R/1pp5/2p3p1/P5Q1/3K1PP1/R7 b - - 0 23|a6a5 h6h8|730|mat1 oyunsonu sonsira
2Qk1b1r/3B1pp1/p6q/3PB2p/1p2P3/8/3P1P1P/1R2K1R1 b - - 0 36|d8e7 c8e8|730|mat1 ortaoyun
1r3b2/5k2/pP3p2/4p2P/3nP3/pR1P1P2/P5RP/5K2 w - - 0 53|f3f4 d4b3|734|oyunsonu
r1b1kb1r/pp1qnppp/2p5/3PQ3/P1B3n1/N3P3/1P3PPP/R1B1K1NR w KQkq - 0 10|e5e4 c6d5|738|acilis catal
2r3k1/5p2/5p1p/p7/3N2P1/P1p4q/b1Q5/2RRK3 w - - 0 35|c2d3 h3h4|738|ortaoyun
3k4/pr1b1p1q/1p5p/7P/P6Q/8/3BrPP1/5NKR b - - 0 46|d8c7 h4c4|742|ortaoyun catal
2rq1r1k/p4p1p/3p1Rp1/1p2p1P1/B2n4/3RQ1P1/PPP4P/2K5 w - - 0 20|d3d4 e5d4|742|ortaoyun
1kn5/5N2/p5p1/P2rB3/1PR5/8/2K2P2/7r b - - 0 44|b8b7 c4c7|746|oyunsonu
r1bqkbnr/pppp1ppp/8/4p3/3nP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4|d1d4 e5d4|746|acilis
r6r/1ppb1kp1/5n1p/p1P1p3/3nP3/P2B3P/1qp2PPN/R3QR1K b - - 0 23|b2b4 a3b4|746|ortaoyun
r4rk1/pp2qppp/3P1n2/4pb2/1nB5/5N2/P1PQNPPP/R3K2R b KQ - 0 15|e7e8 d2b4|750|ortaoyun asili
r1bqr1k1/pppp1ppp/2n2n2/1Bb1p3/1P2P3/P1N2N2/2PP1PPP/R1B1QRK1 b - - 0 8|c5b4 a3b4|754|acilis
r1bqkb1r/p1p2ppp/1pn5/3pp3/4n3/P2P1N2/BPP2PPP/RNBQ1RK1 b kq - 0 7|c8f5 d3e4|758|acilis
4r1k1/5p1p/p1pQb1p1/8/1p1P1N1P/6P1/1q6/5R1K b - - 0 46|e8f8 f4e6|758|oyunsonu
r3kb1r/pp3qpp/n2p4/2p1N1BP/1nP1N1b1/1P1P4/P4PP1/RB1Q1RK1 b kq - 0 16|g4d1 e5f7|766|ortaoyun
rnbqkb1r/pppp1ppp/5n2/4P3/2P5/8/PP2PPPP/RNBQKBNR b KQkq - 0 3|f8c5 e5f6|766|acilis
r1bqkb1r/2pp1ppp/3n4/pp6/1n1Pp3/2P1N3/PP2BPPP/RNBQ1RK1 b kq - 0 10|c8b7 c3b4|766|acilis
r1b1k1nr/1pp1qppp/p1n5/2bPp3/B7/5N2/P1PPQPPP/RNB1K1R1 b Qkq - 0 9|c8d7 d5c6|770|acilis
3r2k1/1pp2p2/1bn3p1/3b3p/p2PrP2/N1P1R2P/PP2N1P1/R1B3K1 w - - 0 32|c3c4 c6d4|770|ortaoyun
7k/2p2p1p/1p2r1rP/p1q1p3/P1Q1P3/2PP1P2/1P3P1K/4RR2 w - - 0 31|c4c5 g6h6 h2g2 e6g6|770|mat2 oyunsonu
r1bqk1nr/p1p1nppp/1p6/2bPp3/8/2P2N2/PPBP1PPP/RNBQK2R w KQkq - 0 7|f3d4 e5d4|770|acilis
3q1rk1/1Q2bpp1/p1pp3p/3N4/P1npP3/3P2P1/1PP2P1P/1R3RK1 b - - 0 19|c6d5 d3c4|770|ortaoyun
r1b2k1r/pppp1Bpp/nb3n2/4p3/1P1PPPq1/1QP3P1/P6P/RNB1KR2 w Q - 0 11|b1d2 e5d4|774|acilis
2rq2k1/5pp1/3pr2p/1Pp5/pn2Q3/2N5/PP3PPP/R1BB2K1 w - - 0 24|c1e3 e6e4|774|ortaoyun
r3r1k1/ppq1np1p/1bp2np1/1P1pN1Q1/4P1b1/P1PP4/BB3PPP/RN3RK1 b - - 0 15|f6e4 d3e4|774|ortaoyun
r1b1kbnr/1pq2p1p/p2p2p1/4p3/2NNPB2/5Q2/PPP2PPP/2KR3R w kq - 0 11|c4e5 d6e5|774|acilis catal
r1q1r1k1/1n1b1p1p/2pb2pP/p1Nnp3/1PP1B2R/B4NP1/P2PQP2/R3K3 b Q - 0 20|b7c5 b4c5|774|ortaoyun
rn1qkbnr/1p3ppp/p2pb3/1N2p3/4P3/3B4/PPP2PPP/RNBQK2R w KQkq - 0 7|e1f1 a6b5|778|acilis
7k/2R5/2p3R1/Kp6/2P4p/2P4P/1r3r2/8 w - - 0 55|c4b5 b2b5 a5a6 f2a2|778|mat2 oyunsonu
1n6/7k/p5p1/Q4p1p/8/1pN2Pq1/8/4K2R w - - 0 38|e1f1 g3f3|781|oyunsonu catal asili
1rb1kb1r/4ppp1/p1qp1n1p/4P3/2pN4/2N1B1PP/PPP2P2/R1Q2RK1 b k - 0 15|c6d7 e5f6|786|ortaoyun
r1b1kb1r/pp3ppp/1qp1p3/3nP3/5B2/8/PPPQ1PPP/RN2KB1R w KQkq - 0 9|c2c4 d5f4|786|acilis
rnb1k1nr/p1pp1ppp/1p3q2/2b5/4PQ2/6P1/PPPP3P/RNB1KBNR w KQkq - 0 6|e4e5 f6f4|790|acilis
r2q1rk1/1bpp1pp1/2n1p3/2p3Np/pn1P4/1Q2P1P1/PP3PBP/RNBR2K1 w - - 0 16|g5h3 a4b3|790|ortaoyun
6k1/2p2pp1/4b3/3r3p/pnBq1P1P/Q2P2P1/4R2K/R7 b - - 0 35|b4d3 c4d5|794|ortaoyun
r3k2r/p1ppbppp/b7/q1p5/B3n3/BP6/P2N1PPP/2RQKR2 w kq - 0 14|b3b4 c5b4|798|ortaoyun
5r2/1b3rk1/p2PR3/7p/2p1P1p1/6P1/1P4PP/2R1Qq1K w - - 0 41|e1f1 f7f1 c1f1 f8f1|798|mat2 oyunsonu catal sonsira
rn2k2r/1p3ppp/3qb3/3p4/p4n2/1B2QN2/PPP2PPP/RN3RK1 w kq - 0 15|e3e5 d6e5|798|ortaoyun
r5k1/pN3ppp/n1p5/4p1B1/2br4/PQ3B1P/P4PPq/R3KR2 w Q - 0 21|b3c2 c4f1|802|ortaoyun
3Q1nk1/8/6p1/3p2P1/2pqn2p/8/R4r1K/8 w - - 0 51|a2f2 d4f2 h2h3 f2g3|802|mat2 oyunsonu
r1b1k1nr/p4pbp/4p1p1/1pNpq3/3n4/P2BB1P1/1PP2P1P/1R1QK1NR b kq - 0 19|e5d6 e3d4|802|ortaoyun
r1qr2k1/p2bppbp/1pnp2p1/3N3n/1P1NP2P/5P2/P1P2BP1/1R1QKB1R b K - 0 15|e7e6 d4c6|802|ortaoyun
r2qk2r/pp1n1ppp/2p1b3/3pN3/3P4/2n1B1P1/P3PP1P/1R1QKB1R w Kkq - 0 12|d1c2 c3b1|802|ortaoyun
3rkbnr/1p3pp1/p1n2q2/2PppbBp/QP5P/2N2N2/P1P1BPP1/R4RK1 b k - 0 18|f6e6 g5d8|802|ortaoyun
r1bqkb1r/1pp2ppp/p1p2n2/8/4N3/5N2/PPPP1PPP/R1BQR1K1 b kq - 0 9|d8d5 e4f6 e8d8 e1e8|806|mat2 acilis acarak catal sonsira
r1b1kr2/1p3p2/p3pB2/1qNpP3/8/P7/1PQ2PPP/R5K1 b q - 0 28|b5c4 c2c4|806|ortaoyun
4Rb1r/rppk2pp/p2p4/3P1P2/P4Pnq/2N5/1PP3PP/R1BQ2K1 w - - 0 19|d1e2 h4h2 g1f1 h2h1|806|mat2 ortaoyun sonsira
8/5Qpk/4N3/4P3/8/P6P/r4P2/5K2 b - - 0 52|h7h6 f7g7 h6h5 g7h7|810|mat2 oyunsonu
r1q1kb1r/pp2pp1p/n2pbnp1/1N2P3/P4B2/2N5/1PP1BPPP/R2QK2R b KQkq - 0 10|f6d7 e5d6|810|acilis
r1bqk2r/1p1pppbp/6p1/p3P3/2BQ1Bn1/2N4P/PPP2PP1/R3K2R b KQkq - 0 10|g7e5 f4e5|810|acilis
r3k2r/2pq1ppp/p1Npbn2/2bN4/1P2P3/5Q2/P1PP1PPP/R1B1K2R b KQkq - 0 10|f6d5 e4d5|810|acilis
r2qkb1r/pp2pppp/2Np1n2/8/4P1b1/2N1B3/PPP2PPP/R2QKB1R b KQkq - 0 7|g4d1 c6d8|810|acilis
r1b1k2r/1pp2pp1/5q1p/p2PN3/1b2n3/1PP5/P3NPPP/R1BQK2R w KQkq - 0 13|c1e3 e4c3|810|ortaoyun
4r1k1/rp1bqp2/1Q6/p1p5/P5p1/2p5/2P1BPPP/1R2KR2 w - - 0 23|e1d1 e7e2 d1c1 e2d2|818|mat2 ortaoyun catal
3kr3/5Rpp/2p1n3/4N3/2B1n2P/8/4KPP1/r5R1 b - - 0 34|a1g1 e5c6 d8c8 c4a6|818|mat2 ortaoyun
1R6/3kqpb1/p3p1r1/2p5/2bP4/4P1P1/P4P2/5RK1 w - - 0 28|g3g4 g6g4 g1h1 e7h4|818|mat2 oyunsonu
rnb2r1k/1ppq1ppp/2np4/p3p1B1/Pb2P3/2NP1N1P/1PP2PP1/1RQ1KB1R w K - 0 12|d3d4 e5d4|825|ortaoyun
4r3/pp2b1k1/1q1p2p1/4p3/4P1Q1/P7/1P3r1P/RBB3RK b - - 0 30|e7d8 g4g6 g7f8 g6g7|826|mat2 ortaoyun acarak catal
3r2k1/1b1q2p1/1p2p2p/1N3p2/3p4/1P1PK1PP/Q4P2/2R3n1 w - - 0 38|e3f4 g1h3 f4e5 d7d5|826|mat2 ortaoyun
8/7p/5p1P/8/2N2P2/p2Q2K1/1k4P1/8 b - - 0 50|b2a2 d3a3 a2b1 a3b2|830|mat2 oyunsonu
6B1/2Rnk1p1/3p1p2/p4p1p/8/3KP1P1/1r1B4/3q4 w - - 0 51|g8h7 d1d2 d3c4 b2b4|830|mat2 oyunsonu
1n5r/1b1p1k2/rp1P1p2/p1p2B2/2P2b2/P1N1B1P1/4P2K/1R6 w - - 0 36|h2g1 f4e3 g1f1 h8h1|830|mat2 ortaoyun sonsira
8/2k2p2/p5pp/1p1b4/3P4/b1r5/P2N1PPP/1B2R2K w - - 0 29|e1c1 c3c1 d2f1 c1f1|834|mat2 oyunsonu sonsira
r3kr2/2p1q2p/pp3p2/8/2P5/P6Q/1P3P1p/2K1R2R b q - 0 25|e7e6 h3e6 e8d8 e1d1|838|mat2 oyunsonu acarak
4Q3/6p1/1R5k/5p1p/p6P/8/q7/6K1 b - - 0 45|h6h7 e8h5 h7g8 b6b8|838|mat2 oyunsonu sonsira
3r2rk/p1p1np2/b1pbp3/7p/P2P4/2P2q2/1PQ2PPP/RNB1K1R1 w - - 0 18|g2f3 g8g1 e1d2 d6f4|842|mat2 ortaoyun
8/4kp2/p7/3b2pp/2p2P2/2nqP3/P3R1PP/5K2 w - - 0 31|a2a3 d3e2 f1g1 e2g2|842|mat2 oyunsonu
r7/2k4P/1R1bRB2/P1p5/2P5/5P2/8/6K1 b - - 0 59|d6e7 e6e7 c7c8 h7h8q|846|mat2 oyunsonu terfi
rn2k2r/1b1pPpp1/2pQ4/1p2P1B1/pP5p/P4N1N/2P3PP/b1R2BKR b k - 0 22|a8a6 d6b8 b7c8 b8c8|850|mat2 ortaoyun catal sonsira
r1bqk2r/1pp2ppp/8/p7/P2np2N/1Pb5/2PP1PPP/R1B1KB1R w KQkq - 0 13|d2c3 d4c2 e1e2 d8d3|850|mat2 ortaoyun catal
1r4k1/2p3pp/2P2p1B/4p3/2pn4/2R3PP/4q3/6K1 w - - 0 37|c3f3 d4f3 g1h1 e2h2|858|mat2 oyunsonu
r4rk1/3n2p1/p1p1p2p/8/1b1PK3/7P/2q1B1Q1/5R2 w - - 0 41|e2d3 c2g2 f1f3 g2f3|870|mat2 ortaoyun
5r2/p2Q3k/1pp3p1/5pB1/2p1P2p/2P5/PR3PP1/1R5K b - - 0 32|f8f7 d7f7 h7h8 g5f6|870|mat2 oyunsonu
4k3/3r4/2n1b1pr/p1P5/Pb6/1P4p1/3P4/2KR2q1 w - - 0 51|d1f1 g1f1 c1b2 d7d2|870|mat2 ortaoyun
r3r2k/5p2/8/6p1/P2b2P1/q3PP1P/n7/5K2 w - - 0 42|f1e1 a3e3 e1d1 e3d3|870|mat2 oyunsonu acarak
r3k1n1/ppp3B1/7p/3b4/P4qP1/1n2rP2/3P3P/1N1RK3 w q - 0 22|e1f2 f4f3 f2g1 f3g2|870|mat2 ortaoyun catal
2br2k1/1r2N1pp/5pn1/p7/1pp5/2P1QN2/P3B1PP/2KR3R b - - 0 28|g8h8 d1d8 g6f8 d8f8|870|mat2 ortaoyun catal sonsira
8/1NqQ1p1k/p6p/6RP/B4Pp1/8/PP3BP1/5RK1 b - - 0 36|c7c6 d7f7 h7h8 g5g8|870|mat2 ortaoyun sonsira
r3r3/3k2p1/1p2p2p/2b5/P4P2/1Q1p4/2nNPKBq/2R2R2 w - - 0 36|e2e3 c5e3 f2f3 h2f4|870|mat2 ortaoyun catal
2r5/1p1b1p2/7k/3qPP2/P5rp/1ppPpN2/7P/3R1K2 w - - 0 37|d1c1 d5f3 f1e1 g4g1|870|mat2 oyunsonu sonsira
4rk2/3R2p1/6r1/7p/1N3KnP/4p3/8/2R5 w - - 0 45|f4f5 g6f6 f5g5 e8e5|872|mat2 oyunsonu
2r1k2r/ppp1qppp/3p4/3PpQnb/8/5N2/PPP1NPPP/3RK1R1 b - - 0 16|g5f3 g2f3 e7d7 f5h5|872|ortaoyun
rnb2rk1/pp3ppp/4pn2/q1pP4/3P4/2PBPN2/P4PPP/R1BQK2R w KQ - 0 9|f3g5 a5c3 c1d2 c3d3|882|acilis catal
2b1r1k1/2Qnq3/r3ppp1/8/4NP1B/ppP4P/3R1RP1/6K1 w - - 0 49|e4f6 d7f6 c7e7 e8e7|884|ortaoyun
8/1R1P4/5p2/2k1p2p/P3P2P/1P2R1P1/8/3B3K b - - 0 65|c5d6 d7d8q d6c6 d8d5|884|mat2 oyunsonu terfi
8/1P1R4/8/8/5P1p/B6P/2k4K/8 b - - 0 52|c2b1 b7b8q b1a2 b8b2|888|mat2 oyunsonu terfi
4r3/1bk5/2p4p/4rpp1/1p6/P1N5/2P2PPP/1R1R2K1 w - - 0 30|b1b4 e5e1 d1e1 e8e1|892|mat2 oyunsonu sonsira
1r4rk/5p2/5Nn1/p1R4Q/8/PP2P2P/4q1BK/8 b - - 0 43|e2h5 c5h5 h8g7 f6g8|898|ortaoyun
8/2N1R1k1/2P3p1/8/p4P1p/B1P2P2/6KP/8 b - - 0 40|g7f6 c7d5 f6f5 e7e5|900|mat2 oyunsonu
8/5pb1/7p/3Pp1p1/1k1r4/5PPP/2p3K1/8 w - - 0 56|d5d6 d4d2 g2h1 c2c1q|900|mat2 oyunsonu terfi
8/8/1p3Rp1/p5k1/P5N1/6K1/1P6/8 b - - 0 61|g5h5 f6b6 h5g5 b6b5|900|mat2 oyunsonu
r3k3/p1p2pp1/p5q1/2Np1b1p/3P2P1/P1P2P2/1P5r/R1BR1K2 w - - 0 22|g4f5 g6g2 f1e1 g2f2|908|mat2 ortaoyun
8/p4pp1/1p3k2/8/1P3P2/P1K4P/3pq3/8 w - - 0 60|c3b2 d2d1q b2c3 d1d3|908|mat2 oyunsonu terfi acarak
3Q4/5k2/1p2pBp1/p4P1r/P7/2P5/4N3/6K1 b - - 0 45|g6f5 d8e7 f7g8 e7g7|908|mat2 oyunsonu
6k1/8/1R6/1P1R4/P7/8/4B3/5K2 b - - 0 59|g8g7 d5d7 g7f8 b6b8|908|mat2 oyunsonu sonsira
5b2/1b1k1p1r/3p1ppp/3N4/Q3P3/pP6/1q3rPP/4R1KR b - - 0 27|d7e6 a4e8 f8e7 e8e7|912|mat2 ortaoyun catal
3k4/1p5p/4Q1p1/p7/P1P5/K1Bb4/6P1/8 b - - 0 44|d3e2 c3a5 b7b6 a5b6|913|mat2 oyunsonu
1r1qk2r/pp3pp1/2pp1b2/3P1b1p/1P3N1P/2N1PnB1/P7/R2QKBR1 w Qk - 0 23|d1f3 f6c3 e1f2 c3a1|914|ortaoyun catal
2b2rk1/5ppp/p2Q3n/4p3/2N1P2P/5q1P/1P1P1r2/R1B1R1K1 w - - 0 22|c4e3 f3g3 e3g2 g3g2|916|mat2 ortaoyun
5k2/3n3P/8/2p5/2P1P1Q1/8/5r2/3R3K b - - 0 49|f2a2 h7h8q f8f7 d1d7|916|mat2 oyunsonu terfi
5k2/2R5/8/P3N1pN/6P1/5p1P/1K3P2/8 b - - 0 63|f8g8 h5f6 g8h8 e5g6|920|mat2 oyunsonu
8/3p1Q1p/6pk/1q1P4/2p5/7P/2P2PP1/4R2K b - - 0 33|h6g5 e1e5 g5h6 f7f8|920|mat2 oyunsonu
6k1/p1B2q2/4p3/7p/p2b3P/8/1P3PP1/7K w - - 0 35|c7a5 f7f2 h1h2 f2h4|924|mat2 oyunsonu
1R6/5r1k/RP6/1r2p3/4p3/1p1bb3/K7/8 w - - 0 51|a2b2 f7f2 b2a3 f2a2|924|mat2 oyunsonu
8/1R6/7p/p2p2k1/P2q2b1/8/6K1/8 w - - 0 61|g2h2 d4f2 h2h1 g4f3|928|mat2 oyunsonu
4b1k1/2nR4/p1p1p3/4q1Np/3n3P/3Q2P1/5P2/3R3K b - - 0 51|e8d7 d3h7 g8f8 h7f7|928|mat2 ortaoyun catal
8/8/1p6/1kP1R1p1/p3Q3/2P3P1/7K/8 b - - 0 56|b5a5 e4b4 a5a6 b4b6|928|mat2 oyunsonu
r6r/1p3k2/6pp/p1p5/1nPq4/3PQ1PP/PP6/R3KR2 b Q - 0 28|f7g7 e3e7 g7g8 e7f7|928|mat2 ortaoyun
r1b1k2r/2ppqpp1/p1pb1n2/4p1B1/P1QPP3/2N2N1p/1PP2PPP/R3K1R1 b Qkq - 0 11|e7e6 c4e6 d7e6 d4e5|930|ortaoyun catal
5Q2/p7/2k1p2p/2pbR3/6Pb/5p2/P6P/7K w - - 0 47|f8g7 f3f2 e5d5 f2f1q|931|mat2 oyunsonu acarak catal terfi
4nk2/p1p1Qp1p/2p3p1/1b3Q2/8/1Pq4P/P1P2KP1/3R4 b - - 0 26|f8e7 d1d7 e7f8 f5f7|932|mat2 oyunsonu
4kb1r/5p2/2b2n1p/1N2p1p1/Q1PB4/5P1P/3P1KPq/5R2 w k - 0 29|f1e1 f6e4|936|ortaoyun feda
r4rk1/2Q2p2/pp4p1/3p1b1p/3PnP2/4R3/PP1PBqPP/1RB3K1 w - - 0 20|g1h1 f2e1 e2f1 e1f1|936|mat2 ortaoyun sonsira
7k/p5p1/1p4p1/5r1p/P1n4K/4r3/6PP/3R2R1 w - - 0 41|g1e1 f5f4 g2g4 f4g4|936|mat2 oyunsonu
7r/1Q2bpp1/3k4/7p/4PB2/2N4q/1PP2P1P/4KR2 b - - 0 22|d6e6 b7c6 e7d6 c6d6|940|mat2 ortaoyun
8/1P1n3B/2R3p1/4kp1p/1N5P/6P1/5K2/7R b - - 0 44|d7b6 b7b8q e5e4 b8f4|940|mat2 oyunsonu terfi catal
3r4/1k2Q3/1pp4p/8/2B3PP/8/P7/5K2 b - - 0 38|b7c8 c4a6 c8b8 e7b7|940|mat2 oyunsonu
2k5/2p1nR2/2n4B/4p2p/2p1P1bP/p1P5/Pr6/R3K2r w - - 0 29|f7f1 b2e2 e1d1 h1f1|940|mat2 ortaoyun sonsira
2r3k1/1p3pb1/p1pp3p/3P2p1/2P3n1/1P1R1N1q/P3QP2/2B1R1K1 w - - 0 31|f3g5 h3h2 g1f1 h2h1|940|mat2 ortaoyun sonsira
rnr2k2/3b1NpQ/2pNp3/pp6/3P4/1P3P2/q1P3PP/2R2RK1 b - - 0 24|c8c7 h7h8 f8e7 h8d8|944|mat2 ortaoyun
4r3/2kp1N2/6pp/8/6P1/1P5P/1b2KP2/q2B4 w - - 0 42|e2d2 a1c1 d2d3 c1c3|944|mat2 oyunsonu
r3kbnr/1pQ2p2/p1n3pp/3P4/P2P1B2/1Pq1p3/2P2PPP/2KR1B1R w kq - 0 15|f2e3 f8a3 c1b1 c3b2|944|mat2 ortaoyun
3R4/8/5p2/3b4/p7/P7/P2K1k2/6qr w - - 0 60|d2c2 g1c1 c2d3 h1d1|944|mat2 oyunsonu
rn3b1r/1k1n2p1/pp2Q1pN/2p5/2P2B2/8/PP3PPP/3R1K1R b - - 0 25|g7h6 d1d7 b8d7 e6d7|945|mat2 ortaoyun
r1b1kb1r/pp3ppp/2Np4/1N1Qp3/4n2P/8/PPP2qP1/R1B1KB1R w KQkq - 0 10|e1d1 c8g4 f1e2 f2e2|948|mat2 acilis acarak
r6r/pB4pp/1k6/1N2p3/1b5q/2P2Q2/PP3PPP/R3K2R b KQ - 0 18|h8d8 f3c6 b6a5 c6a6|948|mat2 ortaoyun
r1q2rk1/p2bppbp/1pnp2p1/3N3n/3NP2P/1P3P2/P1P2BP1/1R1QKB1R b K - 0 14|f8d8 d4c6|948|ortaoyun
r1bqr1k1/ppp2pbp/3p1np1/8/2PQP3/2N3P1/PP2BP1P/R1B2RK1 w - - 0 11|f1d1 f6e4|952|acilis feda
2rqrbk1/1pp5/p5pp/3p4/Nn1P4/7P/PPP1QPP1/4RRK1 w - - 0 20|e2e8 d8e8 e1e8 c8e8|952|ortaoyun
r1b1k1nr/pp3ppp/2n1p3/q1bp4/1P1NP3/2P1B3/P4PPP/RN1QKB1R b KQkq - 0 8|c5b4 c3b4|956|acilis
5r2/1k5p/6p1/ppn1p1B1/1b2P1P1/1PN5/P1PK1P2/5R2 w - - 0 35|a2a3 b4c3 d2c3 c5e4|957|oyunsonu catal
6k1/3R4/3N1p2/4pRb1/P3P1K1/8/2Pr4/6r1 w - - 0 62|g4h5 d2h2 h5g6 h2h6|959|mat2 oyunsonu
1r2r1k1/2q2p2/p1p2B1p/3pNQ2/pb1P4/1PN1P1P1/P4P1P/5RK1 b - - 0 23|b4c3 f5g4 g8f8 g4g7|960|mat2 ortaoyun
r3B1k1/5p2/1p5p/4r2P/P6P/3q2K1/8/8 w - - 0 53|g3g2 e5e2 g2f1 d3d1|960|mat2 oyunsonu catal sonsira
2k4r/ppp3pp/2q5/6p1/5rK1/2NP4/PbP5/R2Q3R w - - 0 28|g4g5 c6f6 g5h5 f6g6|960|mat2 ortaoyun catal
4k3/qpr1pr2/4Q3/p1p1Bp1p/8/P5P1/1P3PKP/3R4 b - - 0 35|c7c6 e6d7 e8f8 d7d8|960|mat2 oyunsonu sonsira
3Q4/r3N3/kp2p1pp/p7/P4B2/P7/4KPPP/7R b - - 0 45|b6b5 d8d6 a6b7 d6c6|960|mat2 oyunsonu
8/6p1/P3P2k/1B6/4br2/6K1/8/2q5 w - - 0 48|e6e7 c1e3 g3h2 f4h4|960|mat2 oyunsonu
Q7/4Q2p/6rk/2P5/5N2/1K3P1P/6P1/4b3 b - - 0 60|e1h4 a8f8 g6g7 e7g7|960|mat2 oyunsonu acarak
B3k2r/p1p3pp/1p2n3/3Rn3/b4q2/2P4P/P2K1PP1/7R w k - 0 28|d2e1 f4c1 e1e2 e6f4|960|mat2 ortaoyun
r5k1/1pp1rp1p/3p3Q/p7/4P3/3R4/PP3KPP/2R5 b - - 0 24|b7b6 d3g3 g8h8 h6g7|960|mat2 oyunsonu
r1bqk1nr/pppp1ppp/2nb4/6N1/2BpP3/8/PPP2PPP/RNBQK2R b KQkq - 0 5|d6e7 g5f7|960|acilis catal
2rq1kr1/p1p2pp1/1p1bb2p/1B1Nn3/3PQ3/P6P/1P3PP1/2R1KR2 w - - 0 22|d4e5 e6d5|967|ortaoyun
6r1/p4B2/3RK3/2k5/8/1pP4P/5r2/3R4 b - - 0 44|g8b8 d1d5 c5c4 d6c6|971|mat2 oyunsonu
6k1/2p4p/6p1/5p2/2pn4/2N3PP/1r1P1P2/2rBK3 w - - 0 31|c3d5 c1d1 e1d1 b2b1|972|mat2 oyunsonu sonsira
r1k3nr/ppp2ppp/1N2b3/n3P1B1/2p5/8/PP2PPPP/3RKB1R b K - 0 12|c7b6 d1d8 c8c7 d8a8|972|ortaoyun
r1b1k1nr/ppp2ppp/2n2q2/3PP3/1b3P2/2N5/PPP3PP/R1BQKBNR b KQkq - 0 6|f6h4 g2g3|972|acilis sessiz
8/8/p2k1pp1/2p4p/2P1K1nP/PP3RP1/8/8 b - - 0 54|f6f5 e4f4|972|oyunsonu sessiz
8/1pp5/1k6/p6P/P1P2B2/r6P/P2P4/4K3 b - - 0 44|b6a7 f4e3|978|oyunsonu
3r4/1pkr3p/p4n2/4pN1P/8/P1P2P1R/1P4P1/R1K5 w - - 0 38|b2b3 d7d1 c1b2 d8d2|979|mat2 oyunsonu
3r1r2/2bbk1pp/p7/1p1n2N1/3P4/2BB4/PP3PPP/1R4K1 w - - 0 21|b1e1 e7d6|980|ortaoyun sessiz
rr5k/ppp2p1p/6p1/R7/4P1Q1/2PB4/PKP2q2/5R2 b - - 0 28|f2b6 a5b5|980|ortaoyun sessiz
6k1/pPp4p/3n2p1/6p1/6b1/1R4P1/P1P2P1P/4r1K1 w - - 0 22|g1g2 d6b7|984|oyunsonu feda
q3k3/P4p2/6p1/1P2pb2/3Q4/8/5N1r/2K1R3 b - - 0 52|a8c8 c1b2|984|oyunsonu sessiz
1rb1r1k1/3p1ppp/ppn2n2/q3p3/PB2P3/2PB1NPP/2PQ1P2/R3K1R1 b Q - 0 16|c6b4 c3b4 a5d5 e4d5|992|ortaoyun
8/2p1k3/1p6/8/8/K7/7p/1r6 w - - 0 65|a3a2 h2h1q a2a3 h1a8|994|mat2 oyunsonu terfi
8/8/1P3kp1/5p2/8/p4P1p/7P/5B1K w - - 0 57|f1h3 a3a2|996|oyunsonu sessiz
8/8/1Q1k2p1/2R4p/4p3/8/7K/8 b - - 0 54|d6e7 c5c7 e7d8 b6b8|999|mat2 oyunsonu sonsira
2r1r3/p4pkp/2p3qp/4P3/2B3P1/5Q2/PPR2P1P/4K1R1 b - - 0 21|g6c2 f3f7 g7h8 f7f6|1000|mat2 oyunsonu
r7/2p1n3/1p2NR1k/1B5P/1N6/6p1/2P3P1/2K5 b - - 0 31|h6h5 b5e2 h5h4 f6h6|1003|mat2 oyunsonu
2k1r3/p1p2p1p/5p2/4q3/4r3/3R3P/1PQ1BP1P/2RK4 w - - 0 23|e2f3 e4e1 d1d2 e5f4|1004|ortaoyun
1r5k/5p2/p7/n1P1p1pP/P3Pb2/8/1p2KP2/8 w - - 0 49|f2f3 b2b1q e2f2 b8b2|1010|mat2 oyunsonu terfi
8/1q5k/4R3/5Q1p/2P5/7P/6P1/7K b - - 0 57|h7h8 f5f8 h8h7 e6h6|1011|mat2 oyunsonu
8/5kNp/5r2/8/P3R1R1/6P1/3q3P/5K2 w - - 0 58|f1g1 d2f2 g1h1 f2f1|1011|mat2 oyunsonu sonsira
r3r3/8/7Q/5P1p/6k1/6Pb/PP5P/R2R2K1 b - - 0 42|h5h4 h6f4 g4h5 f4h4|1011|mat2 oyunsonu
r4knr/p4Bpp/2Np4/1P3bq1/8/8/2nPKPPP/RN1Q3R w - - 0 15|f7g8 g5g4 f2f3 g4g2|1015|mat2 ortaoyun
1r3bn1/p1k1p1p1/8/4PP2/2Q5/r1R1P2N/2K3P1/8 b - - 0 29|c7b6 c4b4 b6a6 c3a3|1015|mat2 ortaoyun catal
rn1qkb1r/pp2ppp1/5n2/3P4/2BNb2p/2P5/PP3PPP/R1BQK1NR w KQkq - 0 9|c1d2 e4g2 g1f3 g2h1|1016|acilis
4r3/pp4pp/2rB3k/4p3/3nP3/3n1P2/P5PP/RK5R w - - 0 27|h1g1 c6b6 d6b4 b6b4|1023|mat2 ortaoyun catal
1rb2rk1/2ppqpp1/p2b2n1/2p1p1Np/N3P2P/1P6/PBPPQPP1/2R1R1K1 b - - 0 15|g6h4 e2h5 e7g5 h5g5|1024|ortaoyun
4k3/2q3r1/p2p4/8/3B4/1Np4b/P1P2P1N/Q5K1 w - - 0 32|d4g7 c7g7 h2g4 g7g4 g1h2 g4g2|1028|mat3 oyunsonu
1r2k2r/p1pp1p2/8/PN2PBBp/1p2Q1p1/2P3P1/5K1P/R1R5 b - - 0 30|b8b6 e4a8 b6b8 a8b8|1035|mat2 ortaoyun sonsira
2Q5/4kp2/p7/4pn2/1P4p1/P7/1R1BK2q/8 w - - 0 44|e2f1 f5g3 f1e1 h2e2|1038|mat2 oyunsonu
r1b1kb1r/5ppp/p1n1p3/1pq5/6n1/1P2PN2/P1Q1BPPP/RNBR3K w kq - 0 14|e2d3 c5c2 d3c2 g4f2|1040|ortaoyun catal
r1b1k1r1/pp1nbppp/2p1pn2/q3N3/3P1B2/2N3P1/P1PQ1PBP/R3R1K1 b q - 0 13|f6d5 c3d5 a5d2 d5c7|1040|ortaoyun catal
4k3/2R2ppp/8/P7/7P/8/1P1B2r1/1q1K4 w - - 0 48|d2c1 b1d3 d1e1 d3e2|1042|mat2 oyunsonu
r4k2/2p3b1/2Q5/p5Pp/P7/8/1qKB2P1/3R4 w - - 0 53|c2d3 b2b3|1042|oyunsonu catal
5rk1/1pQ3p1/6p1/1P2p2p/7P/n5P1/8/3K1B1q w - - 0 40|c7e7 h1f1 d1d2 f8f2 d2c3 f1c4|1044|mat3 oyunsonu
8/5pp1/p1pp3p/5k2/4b2P/P2R4/2K5/5q2 w - - 0 38|c2c3 f1d3 c3b2 d3c2 b2a1 c2b1|1048|mat3 oyunsonu sonsira
4r2k/3R3p/2N2pp1/8/P3p1q1/2Pr4/1P3P2/4KR2 w - - 0 42|d7d3 e4d3 e1d2 g4e2 d2c1 e2c2|1048|mat3 oyunsonu acarak catal
2r1k2r/1p3p1p/8/pN4p1/PbP1p3/1P3qPb/2Q2P1P/1R4KR w - - 0 27|b5d6 b4d6 c2e4 f3e4 b1c1 e4g2|1050|mat3 ortaoyun
8/1Q6/1b2p1pk/7p/7N/6pK/P4q1P/8 w - - 0 48|h4g2 f2f5 h3h4 f5g4|1050|mat2 oyunsonu
5rk1/1R6/p5p1/2p4P/2q1P2P/P7/1P3r2/K3R1Q1 b - - 0 50|f8f4 g1g6 g8f8 g6g7 f8e8 b7b8|1056|mat3 oyunsonu sonsira
3Q4/2p3pk/3p3p/2p5/p1P1pp2/P7/1PPB1P2/2K4R b - - 0 32|h6h5 h1h5 h7g6 d8e8 g6f6 d2c3|1056|mat3 oyunsonu
8/pp4k1/5r2/7p/Ppr5/6B1/1K3R1P/8 w - - 0 43|g3e5 c4c6|1060|oyunsonu sessiz
8/2k2p2/2p3p1/p2b2P1/PP1K4/2P3R1/4r2P/5N2 w - - 0 43|g3d3 e2e4 d4c5 e4c4|1062|mat2 oyunsonu
5rk1/p1R1Rpp1/5rP1/1p5p/1P2B2P/8/P3PP2/4K3 b - - 0 27|f7g6 e7g7 g8h8 g7h7 h8g8 c7g7|1064|mat3 oyunsonu
1r2k3/3R1pB1/b1p1p1p1/p7/P1P3pr/8/5P2/3R2K1 b - - 0 32|b8b7 d7b7|1066|oyunsonu
r4k2/2p3b1/2Q5/p5Pp/P2q4/3K4/3B2P1/3R4 w - - 0 52|d3c2 d4b2 c2d3 b2b3|1067|oyunsonu catal
8/2r5/8/6p1/2B1n2p/2PR1k1P/1K3P2/8 b - - 0 55|f3g2 c4d5|1068|oyunsonu sessiz
4r2b/2k5/6p1/3B4/7p/5KPP/8/3R4 w - - 0 46|d5f7 e8f8|1068|oyunsonu sessiz
3R4/1Br2pkp/Q3p2p/2N5/1P5P/4q1b1/1P2PpK1/8 w - - 0 35|a6a3 f2f1q g2f1 e3f2|1070|mat2 ortaoyun terfi
6r1/2kp2P1/bp1p1p2/3n3P/2nN4/8/2K2P2/6R1 w - - 0 34|h5h6 c4e5|1072|oyunsonu sessiz
7r/4k3/3pp1pp/p3npP1/5P2/PPq5/2P3PK/2R5 w - - 0 32|f4e5 h6g5 h2g1 c3e3 g1f1 h8h1|1072|mat3 oyunsonu acarak catal sonsira
1r1qkb2/1p1n1b2/p1p2pp1/8/P3N1PQ/3P1P1P/1P1P4/1RB1KR2 b - - 0 20|f7a2 b1a1|1072|ortaoyun sessiz
R6Q/2p4p/p1p2p2/2k5/P3q3/1P6/KP4PP/4r3 w - - 0 37|h8f6 e4b1 a2a3 b1a1|1074|mat2 oyunsonu
r1bqk1r1/1p1pbp2/2p3pp/p1nP1N1Q/4p3/1P6/P1P1BPPP/RN1R2K1 w q - 0 17|h5g4 d7d6|1076|ortaoyun sessiz
r1bqkb1r/ppp1pppp/2np1n2/8/P1PP4/7P/1P2PPP1/RNBQKBNR b KQkq - 0 4|c8e6 d4d5|1076|acilis sessiz catal
r1bqk2r/1pp2ppp/p1pb1n2/4p3/3PP3/5N2/PPP1QPPP/RNB2RK1 b kq - 0 7|e8g8 d4e5 d6e5 f3e5|1079|acilis catal
r3k1n1/pp3p2/2p1b1pP/q3p3/4P3/2P1B3/2Q2P1P/1N2K2R b Kq - 0 19|a5d8 h6h7|1080|ortaoyun sessiz catal
4r2k/1b4pp/1pp5/p1qp2p1/P5P1/4rP1P/3N1KB1/4R3 w - - 0 38|f2g1 e3e1 g1h2 c5d6 f3f4 d6f4|1084|mat3 ortaoyun acarak
4k1r1/r1b2ppp/nq6/8/2pPpP1P/K5R1/R2QB1P1/1N6 w - - 0 28|e2c4 c7d6 d2b4 b6b4|1086|mat2 ortaoyun acarak
rn2k2r/p2pnp2/bpp1p1pp/4P3/2P1BP1q/P3P3/1PQB2K1/RN3R2 w kq - 0 19|e4f3 e7f5|1092|ortaoyun sessiz
2r5/1k3p2/8/3K4/4P3/5P2/8/2q5 w - - 0 57|e4e5 c1c4 d5d6 c4e6|1094|mat2 oyunsonu
r1b1k1nr/pppp1pp1/5q1p/8/1n1PP3/3B4/PP2NPPP/RN1QK2R w KQkq - 0 10|d4d5 f6b2 b1c3 b4d3|1095|acilis
4k2r/1pB5/5pBp/1Kp5/3N2P1/4P2P/P2n4/8 b k - 0 33|e8d7 c7a5|1096|oyunsonu sessiz
3k4/1p5p/2r5/p1n5/P2b4/3P2P1/3P1r2/1R5K w - - 0 37|h1g1 f2d2 g1f1 c5d3 b1d1 c6f6|1096|mat3 oyunsonu acarak
r3kb1r/p1p2p1p/p1N2p2/3p4/3Pb2P/8/PP1K1P1P/R1B4R w kq - 0 13|h1e1 e8d7|1099|ortaoyun sessiz
8/6rk/1qp1QR1p/8/p7/1P4P1/P1P4K/4R3 b - - 0 41|g7g5 f6h6 h7g7 e6f6 g7g8 e1e8|1100|mat3 oyunsonu catal sonsira
2kr1r2/pp5p/1Pq5/P7/2p5/2P4b/3QN2b/R4R1K w - - 0 37|d2d5 c6d5 f1f3 d5f3 h1h2 f3g2|1100|mat3 ortaoyun catal
8/k1Q5/pp3Rp1/3q4/7p/1P5P/P4BP1/6K1 b - - 0 33|d5b7 f2b6 a7a8 f6f8 b7c8 c7c8|1100|mat3 oyunsonu acarak sonsira
2br1knr/1p3pp1/p1p5/2Bp1N1p/4PR2/PBP3P1/1P5K/3R4 b - - 0 23|f8e8 f5g7 e8d7 f4f7 g8e7 f7e7|1100|mat3 ortaoyun
5rk1/5ppp/p2p4/P1qbb3/2P3R1/Q6P/RP2r1PK/2B5 w - - 0 30|c1f4 e5f4 g4f4 e2g2 h2h1 c5g1|1100|mat3 ortaoyun sonsira
rnb1k2r/pp1p1pbp/3q1np1/2pPp3/1PP5/2N1BN2/P3PPPP/2RQKB1R b Kkq - 0 9|c5b4 c3b5|1104|acilis sessiz
8/2R5/4Q1k1/1N1p1p1p/8/pP3K1P/2B5/q7 b - - 0 63|a1f6 e6g8 f6g7 g8g7|1110|mat2 oyunsonu
rk6/p4q1r/2R5/5p1p/1p1P1P2/P2Q4/1P2RP1P/4K3 b - - 0 28|h5h4 d3b5 f7b7 e2e8|1110|mat2 oyunsonu sonsira
3Q4/6pp/6k1/1pR5/4P3/5n2/P4K1P/8 b - - 0 42|f3e1 d8e8 g6f6 c5f5|1110|mat2 oyunsonu
3r1r1k/1b3pP1/1R6/2p5/p3p3/2P5/P2QB2P/6K1 b - - 0 35|h8g7 d2g5 g7h7 b6h6|1110|mat2 oyunsonu
r3k2r/pp2qppp/1bbp4/3np3/4P3/1Q1B4/PPP3P1/R1BK3R w kq - 0 18|e4d5 c6d7|1116|ortaoyun sessiz
2b3kr/1p1n1pp1/2p1p1q1/3pP2p/1P1P1Q1P/4NN2/r4PP1/2R1K2R w - - 0 26|b4b5 g6d3|1116|ortaoyun sessiz
r1bq1b1r/ppp3pp/4k3/3np3/2Bn4/2N5/PP1PQPPP/R1BK3R w - - 0 11|e2f1 c7c6|1116|acilis sessiz
r1b1k2r/1pp2q1p/p5pQ/2n2pN1/1n5P/8/PPpN1PP1/R1K1R3 b kq - 0 19|f7e7 e1e7 e8e7 h6g7 e7d6 d2c4|1124|ortaoyun catal
3q1knr/p7/2nP1b1p/1p6/2p3Q1/2P3p1/PP2KPP1/3R1BNR b - - 0 23|d8e8 e2d2|1126|ortaoyun sessiz
1Q6/3k4/8/1N1P1ppp/1P4P1/4P3/5P2/4K3 b - - 0 48|f5f4 b8c7 d7e8 b5d6 e8f8 c7f7|1126|mat3 oyunsonu
rq2r1k1/1p3pbp/2p2p2/p3n2Q/P2pN3/1P1BP1P1/R1P2P1P/4K1R1 b - - 0 19|e8f8 e4f6 g7f6 h5h7|1127|mat2 ortaoyun feda
7r/6pp/1qp1N1k1/1P2Q3/8/1PP4P/2P2PP1/R4RK1 b - - 0 24|b6e3 f2e3 c6b5 e5g5|1130|mat2 oyunsonu
1r6/p3kR2/P1p1r3/4N3/1p2P2b/3BP3/1PP1K2P/8 b - - 0 36|e7d6 e5c4 d6c5 f7f5 e6e5 f5e5|1130|mat3 oyunsonu
3rr2k/1p3ppp/2np4/3Q3R/3p1B2/P2B1P2/2P2P2/2KR4 b - - 0 26|g7g6 d5f7 g6h5 f7h7|1130|mat2 ortaoyun
1r6/8/2pkppp1/p2n4/3PKP2/1P4pP/5P2/2R5 w - - 0 42|f2g3 b8b3 c1c6 d6c6 g3g4 b3e3|1138|mat3 oyunsonu
Q2r3r/2pk1ppp/pp6/2b1p3/1P2P3/5P1P/q3N1P1/1R1n1KNR w - - 0 22|b1d1 d7e7|1138|ortaoyun sessiz
6k1/5p2/1p3P1p/1Pq1B1p1/B1NR2P1/P6P/6K1/8 b - - 0 50|g8h8 d4d8 c5f8 d8f8 h8h7 a4c2|1138|mat3 oyunsonu
3qkr2/1pr2p2/3p1np1/QP2p2p/3pP2P/3P2P1/PP3PB1/R4RK1 w - - 0 28|f1b1 c7c1 b1c1 d8a5|1138|ortaoyun feda
4r3/pb2kp1R/1pp3p1/3pn1N1/2P5/1P6/P5PK/R7 w - - 0 28|h7g7 e7f6|1139|oyunsonu sessiz
8/4B3/6p1/ppp2k1P/4p3/PKPn4/1P1Q2P1/RN6 b - - 0 39|d3b2 d2d5 f5g4 d5g5|1141|mat2 oyunsonu
7k/2pQ3p/2pP4/6p1/P4PP1/2P1B3/r6P/4R1K1 b - - 0 38|a2a4 e3d4 a4d4 e1e8|1141|mat2 oyunsonu sonsira
6k1/3n1rp1/b3Q1p1/3pp1b1/2pP4/2q5/P2r1PP1/3R1K1R w - - 0 36|d1d2 c3c1 f1e2 c1d2 e2f1 d2f2|1146|mat3 ortaoyun catal acarak
2R5/7k/p4Np1/P6p/3B3P/8/1P3P2/1K6 b - - 0 60|h7g7 c8c7 g7f8 d4c5|1149|mat2 oyunsonu
3q1b2/p4p2/3p2pr/6kp/2PN1n2/3R1Q2/P2P1PPP/1rB2RK1 b - - 0 25|f4d3 h2h4 g5h4 f3g3|1149|mat2 ortaoyun
r1b2rk1/ppp1bppp/2n1p3/7q/P1NPP1n1/5NP1/1P3PBP/R1BQ1RK1 w - - 0 11|d1b3 c6d4|1150|acilis feda
1r1qk3/1b1pnr2/p4pQB/1pp4p/8/1PP2P2/P4PKP/R3R3 b - - 0 29|d8c7 g6g8 f7f8 g8f8|1150|mat2 ortaoyun feda sonsira
r1bqk2r/pppp1p1p/2nb2p1/1B2p3/2PP4/4BN2/PP1n1PPP/R2QK2R w KQkq - 0 8|d1d2 d6b4|1155|acilis sessiz
8/1b2kp2/1P2p3/5p2/P6p/4bP1P/2r3K1/3R4 w - - 0 47|g2f1 b7a6 d1d3 a6d3 f1e1 c2c1|1158|mat3 oyunsonu sonsira
5k1r/3ppp2/2p3p1/R7/7P/P2b4/4rP2/2RK4 w - - 0 36|a5c5 h8h4 c5g5 h4h1 g5g1 h1g1|1158|mat3 oyunsonu sonsira
4rk2/p2p1p2/b1p2R1p/2Pp4/1p1P3P/8/PP4P1/1KQ1q3 w - - 0 31|b2b3 a6d3 b1b2 e8e2 c1c2 e2c2|1162|mat3 oyunsonu
1r5k/p3Q1pp/3p3q/4p3/4RN2/6P1/2P5/2KN1r2 b - - 0 52|e5f4 e7e8 b8e8 e4e8|1165|mat2 oyunsonu feda catal sonsira
4k2r/pp2bpp1/2pr3p/3P1P1q/4P1n1/P1NQ4/1P1B4/3R1K2 w k - 0 27|d2f4 h5h1 f1e2 h1g2 e2e1 g2f2|1166|mat3 ortaoyun
rnbqk2r/pp2b1np/2p3p1/3p1p2/Q2P4/2P2NP1/PP1B1P1P/RN1BKR2 w Qkq - 0 12|b2b3 b7b5|1167|ortaoyun sessiz
8/1R5R/p3k3/4pp1p/P1r2n1P/5K2/8/8 b - - 0 50|f4d5 h7h6 d5f6 b7b6|1169|oyunsonu
6r1/3kp3/7p/6p1/2KPq3/2R3R1/5P2/8 w - - 0 46|g3e3 g8c8 c4b5 e4b7 b5a5 c8a8|1170|mat3 oyunsonu
4rk2/1KP4p/p2P2p1/P2q4/6P1/8/8/8 w - - 0 55|b7a6 d5c6 a6a7 e8a8|1173|mat2 oyunsonu
6nr/8/1N2Rp1p/1k4p1/3P2P1/2PB2B1/p4K1P/2r5 b - - 0 36|b5a5 b6c4 a5a4 e6a6 a4b3 a6a3|1174|mat3 ortaoyun
1r4kr/p1p1Rpp1/7p/P2q1P2/2p5/Q5PP/1P1p1B2/6K1 w - - 0 40|e7c7 d2d1q f2e1 d1e1 g1h2 e1h1|1174|mat3 oyunsonu terfi
3r4/1P3pk1/4n1p1/4pq2/1P6/4P1P1/5PB1/2Q1K3 w - - 0 49|c1c4 f5b1 c4c1 b1c1 e1e2 c1d1|1174|mat3 oyunsonu
1r4k1/2r5/6p1/p2P4/4p2Q/B2n4/1P4qp/1K1R1R2 w - - 0 42|b1a2 b8b2 a2a1 b2a2 a1b1 g2c2|1175|mat3 ortaoyun acarak catal
8/6pk/1Rp5/2P1PP2/1p2r3/6K1/8/5R2 b - - 0 50|h7h8 b6b8 h8h7 f1h1 e4h4 h1h4|1177|mat3 oyunsonu
8/8/4b3/pR6/5kpK/P1P5/8/8 b - - 0 50|g4g3 b5g5|1178|oyunsonu sessiz
4k1r1/4p1b1/3r1qp1/p7/1RP5/6P1/1P2QP1R/1N2K3 w - - 0 26|b4b7 d6e6|1179|ortaoyun sessiz
r2q1rk1/2p1bppp/p1npbn2/1p2p3/P2PP3/1BP2N2/1P3PPP/RNBQR1K1 b - - 0 10|d8d7 d4d5|1179|acilis sessiz catal
2r5/2pQ2k1/1pp3pq/p7/N6p/P5PP/1PP5/4R1K1 b - - 0 34|g7f6 d7e7 f6f5 e1e5|1181|mat2 oyunsonu
5r2/2k2p2/p1p1p1pn/1pP4p/2r2PnP/P5N1/2B1Q1P1/4R1RK w - - 0 42|f4f5 g4f2 e2f2 c4h4|1181|mat2 ortaoyun feda
3R4/1pp3k1/5p1p/4r3/2b4P/2r5/8/5K2 w - - 0 50|f1f2 e5e2 f2g1 c3c1 d8d1 c1d1|1182|mat3 oyunsonu sonsira
r2q1rk1/3b1ppp/1b3nn1/p1p5/2B1P1N1/P1P4P/RP1BQPP1/1N3RK1 b - - 0 19|d7c6 d2g5|1183|ortaoyun sessiz
r1bq1b1r/pPp1k3/7p/4NppQ/2BPn3/2P5/PP3PPP/RNB2RK1 b - - 0 12|c8b7 h5f7 e7d6 f7e6|1185|mat2 ortaoyun
r5kr/p1p2p2/1q5p/5bP1/5P1P/3n4/P2B4/1N4K1 w - - 0 37|g1g2 b6f2 g2h1 f5e4|1185|mat2 ortaoyun
Q1br2k1/p1p1qp1p/6p1/1B1p4/P1p4b/N1P5/1P1K1nPP/R1B2R2 w - - 0 19|b5c6 h4g5 d2c2 e7e4|1185|mat2 ortaoyun
r5r1/4k1p1/1p4Q1/p2pR3/8/1qP3PP/1P5K/4R3 b - - 0 50|e7d7 e5e7 d7d8 g6d6 d8c8 d6c7|1186|mat3 oyunsonu
5k2/1R4P1/1p6/7K/P7/4P3/8/8 b - - 0 58|f8g8 h5g6 b6b5 b7b8|1186|mat2 oyunsonu sessiz sonsira
8/2k5/5p2/2N5/p4RP1/P3nK2/8/4r3 b - - 0 49|c7d6 c5d3|1186|oyunsonu sessiz
3r4/1R6/1P2kp2/P6R/3Kp1p1/6P1/5r2/8 w - - 0 50|d4e4 f2e2 e4f4 d8d4|1188|mat2 oyunsonu
2kr3r/1pp2pp1/p1p5/4pnPp/3q1P1P/2bP1K2/b1PB3R/3Q4 w - - 0 23|d2e3 a2d5 f3f2 d4e3 f2f1 f5g3|1190|mat3 ortaoyun
rn2Q3/ppp1kB2/7p/4Np2/4q3/8/P1P2PPP/3R1K1R b - - 0 23|e7f6 e8h8 f6g5 h8g7 g5f4 g2g3|1190|mat3 ortaoyun
1q5r/1p1kb1Q1/p7/3pN2p/P2P3P/8/1P3PP1/1KR4R b - - 0 28|d7e6 g7f7 e6d6 f7g6 e7f6 g6f6|1190|mat3 ortaoyun
4kb2/p3p3/2n2p2/3q3p/3P2bP/P3P3/1PQN2r1/2RK3R w - - 0 24|d1e1 g2e2 e1d1 d5h1 d2f1 h1f1|1190|mat3 ortaoyun sonsira
2r1kN1r/5p1B/R3p2p/3pP1p1/1PpP3P/B5N1/3Q1PP1/6K1 b - - 0 33|c8c7 a6a8 c7c8 a8c8 e8e7 b4b5|1190|mat3 ortaoyun acarak
r1bqkbnr/ppp2pp1/2n4p/3p4/4PB2/2Q5/PPP1NPPP/RN2KB1R w KQkq - 0 9|e2g3 f8b4|1191|acilis sessiz
4kr2/Bp2npp1/3r4/4n2p/Pp6/7P/1PK2RP1/RN6 w - - 0 26|a7c5 d6c6|1191|ortaoyun sessiz
5r1k/2p5/3b4/p2P4/Pp1P2Q1/1P4P1/2R2P2/4R2K b - - 0 60|f8f2 c2f2 d6f8 f2h2 f8h6 h2h6|1194|mat3 oyunsonu
1n2r1k1/1pqbb1p1/2p3np/p1Pp1r2/P2P4/5PP1/NP1BNQB1/4RR1K w - - 0 30|g2h3 f5h5|1195|ortaoyun sessiz
8/q6p/2p1Q1k1/8/5P2/8/P5PP/2qrRK2 b - - 0 47|g6h5 e6f5 h5h6 f5g5|1200|mat2 oyunsonu
2r1kb1r/qp1n1p1p/p2p1np1/3p4/3pPB2/PB3P2/1PP1QP1P/4RRK1 w k - 0 18|e4d5 e8d8|1201|ortaoyun sessiz
8/3N4/8/k7/6PP/pK2p3/8/8 w - - 0 54|b3a3 e3e2 d7c5 e2e1q|1202|oyunsonu sessiz terfi
2R5/3r2pk/4bp2/1p3p1B/p4P1P/P3K1P1/1P6/8 w - - 0 48|h5e2 d7e7|1202|oyunsonu sessiz
6nr/p1p1kp1p/2p5/2P1P1P1/6q1/2N1K2b/PPPB3P/R2R4 b - - 0 17|g4b4 c3d5 c6d5 d2b4|1205|ortaoyun feda catal
rnBq1r1k/1p5p/2p1N2p/p3Q3/3P4/8/PPP3PP/R3KR2 b Q - 0 22|d8f6 f1f6 f8f6 e5f6 h8g8 f6f8|1210|mat3 ortaoyun sonsira
4r3/4kp2/pp2q1p1/5n1p/3r4/1PN4Q/P1P2PPP/RK1R4 b - - 0 28|e7f6 d1d4 f5d4 h3h4 f6g7 h4d4|1210|ortaoyun catal
1Qb4r/rp3kp1/p3p1pp/2p2q2/2PP4/8/P3PPPP/3RKBR1 b - - 0 18|c5d4 b8a7 f5a5 d1d2|1212|ortaoyun sessiz
1k6/1p6/8/1p3P2/1P6/2r5/7p/1K6 w - - 0 55|b1a2 h2h1q a2b2 h1c1 b2a2 c3a3|1212|mat3 oyunsonu terfi
7r/1p4k1/4b2p/8/Q4K1P/5N2/PP2q1P1/RN5r w - - 0 30|a4d4 g7h7 d4e4 e2e4|1214|ortaoyun sessiz
3rn3/3Q1pk1/q1nN4/2P4r/8/Pb5P/5PP1/R3K2R w KQ - 0 25|d7g4 g7h6 d6f5 h5f5|1214|ortaoyun sessiz
5b2/3bq3/Q4pk1/P3p2p/4P2P/2P2RP1/8/7K w - - 0 39|a6b7 d7g4|1214|oyunsonu sessiz
rnb1k1nr/1p3ppp/pb6/3p4/1Q1N1P1q/2N3P1/P1P4P/R1B1KBR1 b Qkq - 0 14|h4h2 g1g2|1215|ortaoyun sessiz
3rkbnr/1p2pppp/p1n2q2/2Pp1b2/Q6P/1PN2N2/P1PBBPP1/R4RK1 b k - 0 16|e7e5 d2g5|1215|ortaoyun sessiz
4k2r/2p2pQp/p1p5/8/Pr2q3/1P6/1P3PPP/R3KR2 w Qk - 0 18|e1d1 e4d3 d1c1 d3f1|1217|oyunsonu catal
2b1k3/r3b1r1/4p3/N1pp4/8/6PK/PP1B1R1P/4R3 w - - 0 36|d2h6 g7h7|1218|ortaoyun sessiz
r1bqkr2/p1p1bppp/1pnp4/4p1N1/2B1P1n1/1P6/P1PP1PPP/RNBQ1RK1 w q - 0 9|a2a4 e7g5 c4d5 d8d7|1220|acilis sessiz
3r1rk1/p2bpp2/1q1p3P/p7/P7/N1B2P2/1PPQ2P1/1R2K2R b K - 0 20|e7e5 d2g5 g8h8 g5g7|1220|mat2 ortaoyun
6k1/6R1/2rnN3/p1p1B3/8/P4K1P/2r5/8 b - - 0 50|g8h8 g7g6 h8h7 e6f8|1224|mat2 oyunsonu acarak
rn1qrk2/pb3ppQ/1p3bn1/3p1N2/8/P1N1B1P1/1PP2PB1/1K1R3R b - - 0 21|f6c3 h7h8 g6h8 h1h8|1225|mat2 ortaoyun feda sonsira
3qkr2/rbpp1ppp/p1n5/3NpN2/p7/P2PB3/1PP2QPP/5RK1 b - - 0 16|f8g8 f5d6 c7d6 f2f7|1225|mat2 ortaoyun feda
r1r5/PR1k1p2/2pp1qp1/4p2p/2P1P2b/P1P1BP2/3QKP1P/1R6 b - - 0 35|d7e6 d2d5 c6d5 c4d5|1225|mat2 ortaoyun feda
7k/7p/7R/4p3/2q1Q3/5P2/r3n1PK/1R6 b - - 0 48|c4c7 b1b8 c7b8 e4h7|1225|mat2 oyunsonu feda acarak
4r3/1b2r1p1/8/p2P1P1p/P1pQB3/2P3kP/2P4q/1K3RR1 b - - 0 48|g3h3 d4e3 h3h4 e3g5 h4h3 g5h5|1225|mat3 ortaoyun
1nbq1rk1/rp3pPp/2pppn2/p2P4/2P5/2BBP3/PP3PP1/R2QK1NR b KQ - 0 12|g8g7 d1g4 g7h8 h1h7|1225|mat2 ortaoyun feda
4k1r1/4bNp1/3p4/3np3/4P2p/3n1P1P/BP1p1KP1/1R5R w - - 0 27|f2f1 d3c1|1226|ortaoyun sessiz
rn6/p7/2p2np1/2k4p/p6P/NPP2pK1/P3q3/3R4 w - - 0 33|d1f1 e2g2 g3f4 f6d5 f4e5 g2e2|1233|mat3 oyunsonu catal
2rqkb1r/pbpp1ppp/1p3nn1/3PN3/3QP1P1/8/PPP1BP1P/RNB1K2R w KQk - 0 9|c1d2 f8c5|1234|acilis sessiz
r5n1/6k1/6pr/p2R4/3QbP1p/P1p5/6PP/b4BK1 b - - 0 36|g7h7 d5d7 g8e7 d7e7 h7g8 d4g7|1241|mat3 ortaoyun catal
R4r2/2N1k3/1p4p1/6b1/P5p1/2P1p3/6K1/3R4 b - - 0 39|e3e2 d1e1|1242|oyunsonu sessiz
1k3rnr/2B2p2/2Q1p1p1/1P2P2p/3P3q/8/P3NPP1/2R1KR2 b - - 0 33|b8c8 c7d6 c8d8 c6c8|1244|mat2 ortaoyun acarak catal sonsira
6r1/1Q5p/5pk1/8/7P/3qnPP1/2q5/2R4K w - - 0 51|c1c2 d3d1 h1h2 d1c2 h2h3 c2g2|1245|mat3 oyunsonu catal
8/1pb1Nk2/bn2p2p/4Pp2/1p3P2/1Pp3P1/r1Br3P/1RR3K1 w - - 0 42|c2f5 d2g2 g1h1 g2h2 h1g1 a2g2|1249|mat3 ortaoyun
rn6/1p2k2Q/p1p4p/6N1/7P/1P1B4/P1PN1PP1/6K1 b - - 0 32|e7d8 g5e6 d8e8 d3g6|1252|mat2 oyunsonu
2r5/pR3nk1/8/1p6/6P1/3nr2P/1P6/5K2 w - - 0 65|b7d7 c8c1 f1g2 c1c2 g2h1 e3e1|1253|mat3 oyunsonu sonsira
2r1kb1r/1p1n2p1/p4q1p/2pQ1p2/PP2P1b1/4B2P/5PP1/R3KB1R w KQk - 0 19|d5g8 f6c3 e3d2 c3a1 d2c1 a1c1|1253|mat3 ortaoyun catal sonsira
5rk1/rb3p2/pp2B3/3p2Qp/7P/3N4/5PP1/1N2KR2 b - - 0 31|g8h7 e6f5 h7h8 g5h6 h8g8 h6h7|1253|mat3 ortaoyun catal
3kr3/1q2b3/2p4Q/2p5/3p4/pP2B3/P1r2PPP/K2R1R2 b - - 0 32|d8c8 h6g6|1254|ortaoyun sessiz catal
8/2R5/p5qp/6pk/P5r1/6P1/7P/3Q3K b - - 0 47|g6e6 h2h3|1258|oyunsonu sessiz
rn2k3/p1Qpp2p/b4p1b/2pP4/4q3/8/PP2PrPP/R2K1B1R w q - 0 22|e2e3 e4c2 d1e1 c2d2|1260|mat2 ortaoyun
qn3b2/4n1pr/p4k2/4p1Bp/2Q4P/3KP3/4NP2/1R6 b - - 0 27|f6f5 e2g3 f5g6 c4e6|1260|mat2 ortaoyun
8/2P3p1/3k1p2/1r2p1n1/5N2/p5P1/P4P1P/2RR3K b - - 0 54|d6e7 c7c8q b5d5 c1c7 d5d7 d1d7|1260|mat3 oyunsonu terfi acarak
4r3/5b2/p4r2/2pNk1Q1/4B3/P5PP/1q3P2/3RK2R b - - 0 34|e5e6 d5c7 e6e7 g5c5 f6d6 c5d6|1265|mat3 ortaoyun catal
8/3bk3/7p/p3p1PN/7P/2r5/P4r2/1R2K1b1 w - - 0 34|g5h6 c3e3 e1d1 d7g4 d1c1 e3c3|1265|mat3 oyunsonu catal
Q4br1/4k1qp/p3b1p1/5pB1/4P3/N6P/PPP2PP1/R2R2K1 b - - 0 20|g7f6 a8d8 e7f7 d8f6 f7e8 d1d8|1265|mat3 ortaoyun sonsira
r1b3k1/ppp2p1p/7Q/8/1Pnqr3/P1K5/2Pp1PPP/3R4 w - - 0 23|c3b3 d4b2 b3a4 b2c2 a4b5 e4e5|1265|mat3 ortaoyun catal
8/4k3/8/8/P7/4p3/6K1/3Q1R2 b - - 0 62|e7e8 d1d6 e3e2 f1f8|1266|mat2 oyunsonu sessiz sonsira
rnb1k2r/1p1p1ppp/p3pn2/q1b5/3NP3/1PN3P1/P1P2P1P/R1BQKB1R w KQkq - 0 8|d1d2 c5b4|1266|acilis sessiz
2r1krn1/ppp2q2/2npp1p1/1N2p3/4P1p1/P5P1/BBPP1b1P/3R1RK1 w - - 0 21|f1f2 f7f2 g1h1 f2f3 h1g1 f3d1 g1g2 d1f1|1266|mat4 ortaoyun catal
4n1k1/1p3p1p/3p4/p2b2p1/P3pqP1/B7/1P2P1B1/1Qr1K1R1 w - - 0 35|b1c1 f4c1 e1f2 e4e3 f2g3 c1g1 a3d6 g1g2|1270|mat4 ortaoyun
r7/6p1/2n2p1p/p1k5/6PP/Pb6/1P6/2K5 w - - 0 33|h4h5 a8d8 c1b1 d8d1|1270|mat2 oyunsonu sessiz sonsira
r3k2r/1p3P2/6pp/p1p5/1nPq4/3PQ1PP/PP6/R3K2R b KQq - 0 27|e8f7 h1f1 f7g8 e3e6|1272|ortaoyun
4r1k1/2p2p1p/1p1p2p1/pN1P4/P5q1/4B3/1Q3P2/2R2K2 b - - 0 37|g4h3 f1e1|1272|oyunsonu sessiz
r1bqk2r/ppppbppp/2n5/3BP1N1/3p4/2P5/PP3PPP/RNBQK2R b KQkq - 0 8|e7g5 d1h5|1274|acilis sessiz
1r1qkbnr/pb5p/1p1p1pp1/7P/Q2PPp2/N2B4/PP3PP1/R3K1R1 b Q - 0 16|d8d7 d3b5|1274|ortaoyun sessiz
8/8/8/1P5p/R6p/6kP/8/6K1 b - - 0 50|g3h3 g1f2 h3h2 a4h4|1277|mat2 oyunsonu sessiz
1B3br1/rb3kN1/p1p1p2p/3p4/1P1P4/p2B1q2/2PQ1P2/R4RK1 w - - 0 26|b8a7 g8g7 d3g6 g7g6 d2g5 g6g5 g1h2 f3h5|1278|mat4 ortaoyun
r6k/p1p3pp/6b1/p1Q1P3/2N2P1b/1PP2P2/qB2K3/7R b - - 0 29|h4g3 c5c6|1278|ortaoyun sessiz
2bk4/r2p2b1/5pB1/2pP4/ppP5/7P/1R3P1K/4R3 b - - 0 36|b4b3 d5d6 a4a3 e1e8|1278|mat2 oyunsonu sessiz sonsira
3q1k1r/1Q6/2ppR1p1/p7/P4P2/1P1b4/1bP3PP/7K w - - 0 41|c2d3 h8h2|1280|oyunsonu feda
3r4/pp3kpp/2p5/P1P5/1P1p4/5n1r/3P1P2/1RRK4 w - - 0 31|b4b5 d4d3 b5c6 h3h1|1282|mat2 oyunsonu sessiz sonsira
8/3r4/3P1k2/4p3/4P3/8/7K/5q2 w - - 0 56|h2g3 d7g7 g3h4 f1h1|1283|mat2 oyunsonu
1n1k4/2R5/1p1PP3/1P6/6N1/8/2K2P2/8 b - - 0 49|b8c6 c7c6 d8e8 c6c8|1283|mat2 oyunsonu sonsira
kr6/3b2p1/6P1/2p5/P1P1P3/3P1P2/1p4P1/2R2K1R w - - 0 39|c1e1 b2b1q e1b1 b8b1 f1f2 b1h1|1284|oyunsonu terfi
6rk/4p2p/2Q5/p2R4/4q3/2P3PP/p1P1KP2/8 w - - 0 44|e2d2 a2a1q c6f6 e7f6 d5a5 a1e1|1284|mat3 oyunsonu terfi
8/p5p1/p1r1pk1p/P7/3r4/1K6/1P3p2/R1b5 w - - 0 50|a1a2 f2f1q a2a4 f1d3 b3a2 d4a4|1284|mat3 oyunsonu terfi
8/4k3/1p4pp/p4p2/P7/4BK2/2r2PPP/7q w - - 0 42|e3b6 h1d1 f3f4 d1g4 f4e5 g4e4|1284|mat3 oyunsonu
8/5kB1/4p1p1/1p4p1/8/8/5PP1/1q1q1BK1 w - - 0 37|g7b2 d1f1 g1h2 b1e4 f2f3 e4h4|1288|mat3 oyunsonu acarak sessiz
8/3R4/4N1p1/p1k4p/P3P2P/1P2K1P1/5P2/5R2 b - - 0 47|c5c6 f1d1 c6b6 d1d6|1290|mat2 oyunsonu sessiz
1rbq1rk1/2p2ppp/1pnb4/p2Bp1N1/P6P/2BP4/1PP2PP1/R2Q1RK1 b - - 0 13|c6e7 d1h5|1290|ortaoyun sessiz
3Q3k/8/8/R5pp/P1P5/1P1K4/8/8 b - - 0 44|h8h7 d8d7 h7g8 a5a8|1291|mat2 oyunsonu sonsira
8/8/2n4p/8/3k4/2r1p3/3K4/8 w - - 0 56|d2d1 d4d3 d1e1 c3c1|1293|mat2 oyunsonu sessiz sonsira
8/6k1/2r1p3/1p1pP2R/3B1bP1/1P3P2/2r5/1R4K1 b - - 0 49|f4h6 g4g5 h6g5 h5g5|1294|oyunsonu sessiz
5B1k/5n2/5Np1/8/4P3/5P1P/5RQK/8 b - - 0 63|f7d6 g2g6 d6f5 g6g8|1295|mat2 oyunsonu sonsira
2r2b1r/1pq1pQ2/2n1p2p/pp1k2p1/1P1P4/P4NPP/1K3P2/3R2R1 w - - 0 27|g1e1 c6d8|1297|ortaoyun sessiz
3r2k1/1p3ppp/p1p5/3b4/5NP1/B4qP1/PP3K2/2R1R3 w - - 0 38|f2g1 f3g3 g1f1 g3f4 f1g1 f4g3 g1f1 g3g2|1302|mat4 ortaoyun catal
2BN4/8/8/3P4/3K3P/pQ6/P4k2/N7 b - - 0 64|f2e2 b3e3 e2f1 c8h3|1303|mat2 oyunsonu
r7/5pk1/p1pp4/1N2p2Q/BP2P3/3P4/PP6/3RR2K b - - 0 50|g7f6 h5h6 f6e7 h6d6 e7e8 b5c7|1304|mat3 oyunsonu
r3r1k1/1ppb1p1p/3P2p1/p5B1/P1B4P/2PPp1q1/2P2RP1/R3K3 w - - 0 26|g5h6 g3f2 e1d1 f2d2|1304|mat2 ortaoyun
2R5/pr1n2kp/3P1q2/3P1p2/6p1/1BN3P1/P4P1P/R2K4 b - - 0 32|f6h6 c8c7 b7c7 d6c7|1310|ortaoyun sessiz catal
2r1k1nr/ppp1b1pp/8/3Rp2q/3P4/1NN2bP1/PP3P1P/R1B3K1 w k - 0 22|d5a5 h5h3 d4e5 h3g2|1310|mat2 ortaoyun sessiz
6r1/7k/3Br1p1/1P1p1pQp/P4P1P/2P5/5q1K/RN6 w - - 0 43|g5g2 f2h4 g2h3 e6e2 h2g1 h4h3 a1a2 h3g2|1310|mat4 ortaoyun
2r1kr2/pbp2pp1/2Np3p/1P1P2q1/3P4/B1P2Q2/2P2K2/R7 b - - 0 23|f7f5 f3e2 g5e3 e2e3 e8f7 e3e6|1312|mat3 ortaoyun
5b1r/ppN1k3/4Qn2/2pp1p1p/5B1P/2P5/P4PP1/qN4K1 b - - 0 20|e7d8 e6f6 f8e7 f6h8 e7f8 h8f8 d8d7 f8e8|1314|mat4 ortaoyun catal
2k4r/p7/5p2/1p2p3/4P1pP/4q3/8/2b2K1B w - - 0 40|f1g2 e3e2 g2g3 c1f4|1315|mat2 oyunsonu
6k1/1p3pp1/7p/2r1b2P/4Q3/6PB/b4K1R/8 w - - 0 41|f2g2 a2d5 e4d5 c5d5|1322|oyunsonu sessiz
7r/p1p2pk1/2p1bn1p/6pq/P1N1p2P/2P1Q1P1/5P2/3RK2R w - - 0 25|e3c5 h5f3 c4e5 f3h1|1330|ortaoyun sessiz
1n1qkr2/1r1b1p2/3Np1p1/ppp1P3/3Q3p/P3P1P1/1P3PBP/2R1K2R b K - 0 23|e8e7 d4h4 g6g5 h4g5 f7f6 g5g7 f8f7 g7f7|1330|mat4 ortaoyun
r6r/4p1bk/R2p1p1p/1p1Q4/1pP3qN/3BP3/1P3PPP/4K1R1 b - - 0 25|f6f5 d3f5 g4f5 d5f5 h7g8 a6a8 g7f8 f5g6|1330|mat4 ortaoyun catal
4Q3/5pk1/4p1p1/p6p/3P3P/P4qP1/4pP2/6K1 w - - 0 31|e8b5 e2e1q b5f1 f3f2 g1h1 e1f1|1332|mat3 oyunsonu terfi feda sonsira
rB2kb2/1R2pb2/2N5/5p2/p2P2p1/P1P3P1/5P2/1K6 w q - 0 31|b1b2 f7d5 b7b6 d5c6|1333|oyunsonu sessiz
4k3/nb2r3/1Bprp1q1/1p3pp1/P1pP3p/4PQ1P/4BPP1/2R2R1K b - - 0 38|c6c5 f3h5 g6h5 e2h5|1334|ortaoyun sessiz
1rb2rk1/3p1ppp/ppn2n2/q3p3/P3P3/B1PB1NPP/2PQ1P2/R3K1R1 b Q - 0 15|f8e8 a3b4|1337|ortaoyun sessiz
r6k/pp4pp/1Qp1b3/8/4P3/3r1N2/2PN2PP/3R2K1 b - - 0 29|d3d2 b6b1 d2d1 b1d1|1338|oyunsonu sessiz
r1b2rk1/1pp2pp1/2n3q1/p2p2Bp/P2P2n1/2P1PN2/5PPP/1R1QKB1R w K - 0 15|d1d3 c8f5 f3h4 f5d3|1338|ortaoyun sessiz
3rkr2/p4pQ1/2p1p2p/2p1N2P/2qP1R2/P2b4/2P2PP1/2R3K1 b - - 0 30|c4c3 f4f7 c3e1 c1e1 f8f7 g7f7|1340|mat3 ortaoyun
8/3R4/8/R7/4k1P1/8/6K1/8 b - - 0 58|e4e3 a5a4 e3e2 a4e4|1345|mat2 oyunsonu sessiz
rnbqkbnr/pp5p/2P3p1/5p2/3p4/7P/PPP1QPP1/RNB1KBNR b KQkq - 0 7|g8e7 e2e5 b8c6 e5h8|1346|acilis sessiz
6k1/2p2ppp/8/3rpq2/8/2P2B2/P4QPP/Rb5K w - - 0 24|f2b2 d5d1 f3d1 f5f1|1347|mat2 oyunsonu feda sonsira
2r5/5R1p/5Pp1/6k1/n7/4P3/2p5/5K2 w - - 0 57|f1g1 c2c1q g1f2 c8c2 f2f3 c1h1 f3g3 h1g2|1348|mat4 oyunsonu terfi
rnq2rk1/pp2p1b1/3ppnp1/7p/2B1P3/2N1BP2/PPP3PP/R2QK2R w KQ - 0 12|d1d4 f6g4|1349|ortaoyun feda sessiz
6k1/3r1p2/R2N1R2/8/5P2/2P3PK/8/8 b - - 0 50|g8g7 d6f5 g7h7 f6h6 h7g8 a6a8 d7d8 a8d8|1356|mat4 oyunsonu sonsira
2r3nr/1p1qk1pp/8/2N2p2/p2n1B2/3B4/PPP1QPPP/RN2R1K1 b - - 0 16|e7d8 c5b7 d7b7 e2e8|1360|mat2 ortaoyun feda sonsira
2r1kr2/6p1/R3p2p/3n4/1P2q1n1/3NB3/1Q2KP2/1N1R4 w - - 0 29|b1d2 f8f2 d3f2 e4e3 e2f1 e3f2|1365|mat3 ortaoyun feda
8/3qb1rk/2bp2p1/4p2p/1PQ1P3/6P1/2PBB2K/5R2 w - - 0 42|e2f3 c6b5 c4d5 b5f1|1373|ortaoyun sessiz
6R1/2P2p1k/8/pp4p1/P6p/1PP4R/4KP1P/8 b - - 0 46|g5g4 g8g4 b5a4 h3h4|1374|mat2 oyunsonu
3R4/5pkq/6p1/8/4P3/4bP1P/1P4Q1/7K b - - 0 60|h7h4 d8d1|1380|oyunsonu sessiz
1rb1kb1r/ppp2ppp/2np1q2/1B6/3QP3/2N2N2/PPP2PPP/R3KR2 b Qk - 0 9|f6g6 d4a7 c8d7 b5c6|1380|acilis feda
4r3/5ppk/p6p/8/7Q/1PPP3P/1P2KP2/1RB4q w - - 0 35|e2d2 h1e1 d2c2 e8e2 c1d2 e2d2|1383|mat3 oyunsonu
8/7p/6p1/4kb2/4p2P/1P2K1P1/r7/8 w - - 0 53|h4h5 f5g4 h5g6 a2e2|1384|mat2 oyunsonu sessiz
8/8/4Q3/2kp4/1n6/2Q5/p3K2P/8 b - - 0 58|c5b5 e6d6 a2a1q c3b4|1385|mat2 oyunsonu sessiz
8/p7/Pp2P3/b2B4/P2P4/2PK4/5k1B/R7 b - - 0 65|a5b4 a1a2 f2f1 a2e2 b4c3 d5g2|1386|mat3 oyunsonu sessiz
r1bk1bnr/pppp1Bp1/5q2/2n1pPp1/7P/3P4/PPP2PP1/RNBQK2R w KQ - 0 9|c1g5 f6g5 h4g5 h8h1 e1d2 h1d1|1388|acilis feda
8/2R5/4R1kp/1p3p2/1P6/4K3/P6P/8 b - - 0 58|g6g5 c7g7 g5h5 e3f4 h5h4 e6h6|1390|mat3 oyunsonu sessiz
3r1k2/2n3p1/3qp3/1p4NQ/p2P4/P7/1P3PB1/4K3 b - - 0 47|f8g8 h5h7 g8f8 h7h8 f8e7 h8g7 e7e8 g7f7|1392|mat4 oyunsonu
8/1p4k1/5p1p/p4P1P/5K2/8/5r2/r7 w - - 0 56|f4g4 a1a3 g4h4 f2f4|1396|mat2 oyunsonu sessiz
3r4/2q2kp1/p2pp2p/2p1p3/2P1Pr2/1P3P2/P2RQKPP/2R5 b - - 0 40|f7f6 g2g3 f6g6 g3f4|1397|oyunsonu sessiz
4k3/1bBp1p2/2n5/1p2p3/1P2P3/2N5/1K3q2/8 w - - 0 31|b2b3 c6d4 b3a3 f2c2 c7e5 c2b3|1398|mat3 oyunsonu sessiz
6k1/1Q1P4/p4p2/P1p5/1p3B2/6Pq/1P3P2/6K1 b - - 0 46|h3d7 b7d7 b4b3 f4h6 c5c4 d7g7|1398|mat3 oyunsonu sessiz
7b/7k/3B1n1p/p1p2P2/P6Q/1P1N3P/2P3P1/5K1R b - - 0 48|h7g7 h4g3 f6g4 g3g4 g7h7 g4g6|1399|mat3 oyunsonu
1r6/p5pp/p7/2p5/5P2/6k1/P3K1p1/8 w - - 0 43|e2e1 b8b2 e1d1 g2g1q|1400|mat2 oyunsonu sessiz terfi
1k6/p1pb2B1/Q1pp4/8/P2P3N/2q4P/5rPK/4r3 w - - 0 30|h4f5 d7f5 a6a7 b8a7 h3h4 c3h3|1400|mat3 ortaoyun feda
8/6k1/pN5p/P1p1b3/6P1/7K/4r3/8 w - - 0 58|g4g5 h6h5 h3h4 e2h2|1400|mat2 oyunsonu sessiz
r2q2k1/1p3p2/3p3p/p1PP1b2/P2P4/1B1n4/1P3P1n/R2Q2K1 w - - 0 29|g1h2 d8h4 h2g2 h4f2 g2h1 f5e4 d1f3 e4f3|1400|mat4 ortaoyun
rnb2b1r/pp1k1pp1/4p3/4P1Bp/4p3/PN6/1PP2PPP/3RKB1R b K - 0 12|d7c6 b3a5 c6b6 g5d8 b6c5 b2b4|1403|mat3 ortaoyun
4rrk1/3R1p2/8/R3p2Q/Pp2P1P1/1P4P1/8/5K2 b - - 0 42|e8a8 a5a8 g8g7 a8f8 g7f6 h5h6|1403|mat3 oyunsonu
r1bq1rk1/ppp2pbp/2np1np1/4p3/P1PPP3/2N2N2/1P2BPPP/R1BQ1RK1 b - - 0 8|c8e6 d4d5 e6d7 d5c6|1405|acilis sessiz catal
4kb1r/1q4p1/1pn1Qp2/4p2p/2P1N3/P4N1P/3R1PP1/4KR2 b k - 0 29|b7e7 e4d6 e8d8 e6c8|1406|mat2 ortaoyun sonsira
rn2kb1r/pppb1p1p/5ppP/q2P4/P7/4P3/1P3PP1/1RBQKBNR w Kkq - 0 14|d1d2 f8b4 d2b4 a5b4|1409|ortaoyun sessiz
1r4k1/1p1q1p2/1n1p2pb/pNpPp3/P1P1P2Q/1PN5/2K5/3R4 b - - 0 43|g8h7 d1h1 h7g7 h4h6|1409|ortaoyun sessiz
r4rk1/p1p2ppp/1p6/3P4/3b4/N4q1K/PP5P/R1Q4R w - - 0 26|h3h4 d4f2 h4g5 f7f6|1410|mat2 ortaoyun
7r/8/7n/pN3pp1/PbP3kp/1P1R3q/4Q3/R5K1 b - - 0 41|g4f4 d3d4 f4g3 e2f2|1410|mat2 ortaoyun
r3rk2/5pp1/pp5p/8/PbPp3P/5q2/1B1P1P1K/1R6 w - - 0 32|b2c1 b4d6 h2g1 e8e1|1410|mat2 oyunsonu sonsira
rnQ2br1/1p2k2p/4P3/p5p1/1P6/4K3/P4q1P/RN3qNR w - - 0 18|e3e4 f2f5 e4d4 f1d3|1410|mat2 ortaoyun
7k/6pp/2p1q3/8/3P1B2/2Q3PP/2p2PK1/3rN3 w - - 0 40|e1c2 e6e4 c3f3 d1g1 g2g1 e4f3|1412|oyunsonu feda
8/2p4k/1N5p/1P5P/5b2/2r5/3prPK1/8 w - - 0 44|b6d7 c3g3 g2h2 e2f2 h2h1 d2d1q|1415|mat3 oyunsonu feda terfi
r4r2/pppb1pk1/7p/q2PR3/P1PQ4/2P3P1/5K1P/5B1R b - - 0 22|a8d8 e5g5 g7h7 d4g7|1418|mat2 ortaoyun feda acarak
1r1q1k2/pp1bppb1/3p2p1/1B1Nn3/1P2P3/2P1B1Pr/P3QP2/3R1RK1 w - - 0 24|e3d4 d7g4 d4e5 g4e2|1421|ortaoyun sessiz
6k1/p6p/1p6/4n1p1/7K/PP6/8/2q5 w - - 0 43|h4h5 c1f4 a3a4 f4h4|1424|mat2 oyunsonu sessiz
8/4k3/4p3/pp1p2p1/P7/5rPn/1PNr3P/R6K w - - 0 45|a1c1 f3f2 a4b5 f2h2|1424|mat2 oyunsonu sessiz
r1b1k2r/2q2pp1/2p2n2/p1bpn3/5N2/P1N4P/1PQBPPB1/3R1RK1 b kq - 0 25|c7b6 c3a4 c5f2 f1f2|1425|ortaoyun sessiz
3r2k1/1p3p2/8/p2P1p2/P6p/7P/2r3PK/8 w - - 0 37|h2h1 c2c1 h1h2 d8d5 g2g3 d5d2|1426|mat3 oyunsonu
1rb1k1r1/p2p1pp1/2nQ3p/1p1P3N/4P3/5P2/q2N1RPP/4K3 w - - 0 21|d5c6 a2a1 e1e2 b8b6 c6d7 c8d7|1426|ortaoyun sessiz
4r3/8/1p6/1P1b4/p2k4/P7/3K3p/8 w - - 0 64|d2d1 d4c3 d1c1 h2h1q|1432|mat2 oyunsonu sessiz terfi
r1b2bnQ/2p2k1p/2p3p1/p2pP3/7q/8/PPPP1PPP/RNB1K2R w KQ - 0 11|d2d4 f8g7 h8g7 f7g7|1433|acilis sessiz
r2qk1nr/1pp1bpp1/2n1b3/pN1p3p/3P1P1P/P2BP3/1PQ3P1/R1B1K1NR b KQkq - 0 11|d8d7 f4f5 e6f5 d3f5|1433|ortaoyun sessiz
rnb1kb1r/pp2pppp/2p5/3P2B1/N1PN2n1/q7/P4PPP/R2QKB1R b KQkq - 0 11|c6d5 d4b5 a3b4 g5d2|1437|ortaoyun sessiz
6k1/1pR2r2/1P4p1/2BNpp2/8/2P5/4K2P/8 b - - 0 53|f7g7 d5f6 g8h8 c7c8 g7g8 c8g8|1438|mat3 oyunsonu sonsira
2r2bq1/3k4/1Q6/p4ppp/8/P2NPP2/5P1P/3K3R w - - 0 33|b6a5 g8b3 d1e2 c8c2 e2f1 b3d3|1439|oyunsonu catal
4r3/1p3kpp/8/p2N4/5B2/P1P5/5PPP/6K1 w - - 0 25|f4d2 e8e2 h2h4 e2d2|1440|oyunsonu sessiz
3r4/4b1p1/k1p5/P1Pp4/5rbR/6p1/8/6K1 w - - 0 51|g1g2 e7h4 g2h1 g4h3 h1g1 f4f1|1442|mat3 oyunsonu sessiz sonsira
8/2P1k3/6p1/5p2/5P2/7p/PP5P/3RK3 b - - 0 57|e7f8 d1d7 f8e8 c7c8q|1443|mat2 oyunsonu sessiz terfi
7k/p6p/5p1P/5P2/8/1p1qB3/r4P2/3BK3 w - - 0 40|e3c1 d3e4 c1e3 e4h1|1445|mat2 oyunsonu sonsira
3k4/8/4P3/4K3/7P/P2R4/8/8 b - - 0 65|d8e8 e5f6 e8f8 d3d8|1447|mat2 oyunsonu sessiz sonsira
8/1k6/3R4/pPK5/P3P2p/7P/2P5/8 b - - 0 56|b7c8 c5b6 c8b8 d6d8|1447|mat2 oyunsonu sessiz sonsira
r1bk1BQ1/pppp3p/8/4N3/3PpnP1/6K1/P1P2P1P/q7 b - - 0 23|f4e2 g3h4 a1a2 g8g5 d8e8 g5e7|1447|mat3 ortaoyun sessiz
3r1r1k/p5pp/Pp6/4p3/3pq2P/2P5/1P4P1/3R3K w - - 0 36|c3d4 f8f2 d4e5 e4g2|1448|mat2 oyunsonu sessiz
1k6/6R1/6N1/1PP3Pp/1P5P/6K1/5P2/8 b - - 0 53|b8c8 b5b6 c8d8 b6b7 d8e8 b7b8q|1448|mat3 oyunsonu sessiz terfi
8/4k3/p1p5/1b3K2/2r5/8/2p5/8 w - - 0 64|f5g6 c2c1q g6h5 c1g1 h5h6 c4h4|1448|mat3 oyunsonu terfi sessiz
k6r/6R1/1N6/8/2P5/5P1B/P1r3P1/1R5K b - - 0 38|a8b8 b6c8 c2b2 b1b2 b8a8 g7a7|1450|mat3 oyunsonu acarak
r1b4r/8/5k1p/p1bP4/1p3PPp/PP2R2P/1q6/7K w - - 0 45|e3g3 h4g3 g4g5 f6f5 a3b4 b2h2|1450|mat3 oyunsonu sessiz
5r2/6k1/p1p1qp2/P1Q1p1p1/2NnP1Pp/5P1P/1PP4K/4R3 w - - 0 36|c5a7 f8f7 a7a6 d4f3 h2h1 f3e1|1452|oyunsonu sessiz catal
8/8/8/p2R1N2/P1P4P/6P1/4k1K1/8 b - - 0 44|e2e1 g2f3 e1f1 d5d1|1455|mat2 oyunsonu sessiz
5Q2/2pkr3/2p5/3p2Bp/p7/N4P2/2P2KPP/r7 b - - 0 35|e7e5 f8d8 d7e6 d8e7 e6f5 e7f6|1458|mat3 oyunsonu
rn3R2/pQ5p/3pk1p1/PP1n4/3p4/6K1/1P4P1/2R4q b - - 0 40|h1c1 b7f7 e6e5 f8e8 d5e7 e8e7|1458|mat3 oyunsonu
4r3/pp3ppk/7p/2p5/6P1/PK1q2P1/1P6/2b2R2 w - - 0 34|b3a4 a7a6 f1f7 d3b5|1460|mat2 oyunsonu sessiz
8/P7/5p1k/1R3Ppp/2p1N2P/P5P1/2P4K/8 b - - 0 49|c4c3 a7a8q h6g7 b5b7 g7h6 a8f8|1461|mat3 oyunsonu terfi
4R3/5p2/p1Q1p1kp/8/2pP3P/4P3/5PK1/5N2 b - - 0 51|g6f5 c6f3 f5g6 e8g8 g6h7 f3f7|1466|mat3 oyunsonu
4k1r1/pp3p2/n3pB1p/2p3pP/1P6/P7/4KPP1/5R2 b - - 0 31|c5b4 f1d1 b4a3 d1d8|1471|mat2 oyunsonu sessiz sonsira
8/5p2/4b1p1/7p/6kP/2r5/5PK1/8 w - - 0 55|g2h1 g4h3 h1g1 c3c1|1471|mat2 oyunsonu sessiz sonsira
2b2r2/1pQ3p1/p3pkpp/8/2P2P2/7P/P2RP1P1/4KBq1 b - - 0 28|b7b6 d2d8 f8d8 c7d8|1472|oyunsonu sessiz catal
r4rk1/1Q2np2/p1pq2p1/3p4/pP1Pp1PN/7P/1BP2P1K/2RR4 w - - 0 33|h2g2 f8b8 b7a8 b8a8|1472|ortaoyun sessiz
5krr/pBp2p1p/2pNbBp1/8/8/7P/PPP2PP1/3R1RK1 b - - 0 19|c7d6 d1d6 e6d7 d6d7 c6c5 d7d8|1474|mat3 ortaoyun sonsira
8/4r2p/6k1/2p4p/8/1PP2K2/4r3/8 w - - 0 58|f3f4 e2e3 b3b4 e7e4|1475|mat2 oyunsonu sessiz
4k2r/2q1bp1p/8/rp1Ppb2/1p2N3/1P3QR1/2P2P2/6RK b k - 0 30|c7c8 g3g8 h8g8 g1g8 e7f8 e4d6|1475|ortaoyun catal feda
8/1P6/6k1/R4N1p/3P1P1P/5P2/1P5K/8 b - - 0 48|g6h7 b7b8q h7g6 b8f8 g6h7 f8g7|1476|mat3 oyunsonu terfi sessiz
1R6/5k2/p5p1/8/P3R1P1/2P5/5P2/4K3 b - - 0 52|a6a5 g4g5 f7g7 e4e7|1483|mat2 oyunsonu sessiz
N1b2br1/1p3k2/p1q1p3/P3Pp2/3Q4/6p1/1P1BPR2/3R2K1 w - - 0 27|f2g2 f8c5 d4c5 c6c5|1484|ortaoyun sessiz
8/1q2p1k1/p2p2p1/2p1b3/6p1/P1P1Q2r/1P6/1R3RK1 w - - 0 34|e3d2 h3h1 g1f2 b7f3 f2e1 h1f1|1486|mat3 oyunsonu sonsira
k7/1p6/6R1/3K3p/3B1p1P/P7/5PP1/8 b - - 0 42|b7b5 d5c6 f4f3 g6g8|1487|mat2 oyunsonu sessiz sonsira
8/5pk1/6p1/8/7p/5q2/5P1K/4R3 w - - 0 55|h2g1 h4h3 g1f1 h3h2 e1e3 h2h1q|1488|mat3 oyunsonu sessiz terfi
3Q1b1k/2p2r1p/p5p1/8/8/p5PP/4r3/6KR w - - 0 35|d8c8 a3a2 c8f8 f7f8 h1h2 a2a1q|1488|mat3 oyunsonu sessiz terfi
r1b1k2r/1p1ppp1p/p2q2p1/3n4/P1PNB1n1/8/1P3PPP/1R1Q2KR w kq - 0 18|d1g4 d5f6 g4e2 d6d4|1488|ortaoyun sessiz
1k6/1p1R4/5b1p/4p3/2P3p1/4n3/5r2/7K w - - 0 58|d7h7 g4g3 h7b7 b8b7 h1g1 f2f1|1488|mat3 oyunsonu sessiz sonsira
7Q/2q2kR1/3b4/p6p/P3P3/2P3P1/7P/7K b - - 0 47|f7e6 h8h6 e6e5 h6f4 e5e6 f4f5|1489|mat3 oyunsonu
r3k2r/1p2p2p/p4ppb/3n2N1/4P2P/PP4nb/8/R1KR1q2 w kq - 0 26|c1d2 f1e2 d2c1 a8c8 c1b1 e2c2|1490|mat3 ortaoyun
8/8/3p4/2k4p/5Pn1/4rb2/P7/4K3 w - - 0 44|e1f1 e3d3 f1g1 d3d1|1491|mat2 oyunsonu sessiz sonsira
r4b1r/2k1p1pp/2ppbp2/p7/4N2Q/qP6/P1P1BPPP/R5KR w - - 0 16|e4c3 a3b2 a1d1 b2c3|1492|ortaoyun sessiz catal
8/3k4/6p1/2p5/p4b2/1n1K1Pp1/8/5b2 w - - 0 58|d3e4 g3g2 e4f4 g2g1q f4e5 g1d4|1492|mat3 oyunsonu sessiz terfi
3b3k/2pq1pp1/2nprn2/1Q2p2p/4P3/P1PPBN1P/4rPP1/RN3RK1 w - - 0 26|f1e1 c6d4|1499|ortaoyun feda sessiz
2kr3r/1p5p/pqnbpnpB/4p3/3pP2P/5BP1/PPPQ1P2/2RNK2R w K - 0 18|a2a4 d6b4 c2c3 d4c3|1500|ortaoyun sessiz
r1b1qrk1/ppp2ppp/2n5/1B1Pp1N1/1b6/8/PPPPQPPP/R1B2RK1 b - - 0 9|c6d4 e2h5 c8f5 b5e8|1500|acilis sessiz
r1bqkb1r/ppp2p1p/2np1np1/1B1Np3/3PP3/5Q2/PPP2PPP/R1B1K1NR b KQkq - 0 6|f6d5 e4d5 a7a6 d5c6 a6b5 c6b7 c8b7 f3b7|1500|acilis catal
2r5/1p3q2/5k1p/2p2p2/p4P1K/8/3p3P/8 w - - 0 48|h2h3 f7b3 h4h5 b3h3|1503|mat2 oyunsonu sessiz
7R/8/6p1/p1p2p2/P1P1nk2/1PPB3P/4Kp1r/8 w - - 0 45|h8c8 h2h1 d3e4 f2f1q e2d2 f1d1|1503|mat3 oyunsonu sessiz terfi
1n1qk2r/r3bp1p/p1b1pn2/2p3p1/1p1P1Q2/3NP3/PP2BPPP/1RBN1RK1 w k - 0 15|f4g5 h8g8 g5g8 f6g8|1504|ortaoyun sessiz
5kr1/8/4p3/2bpP3/P4qp1/1pr5/6PN/3QR1K1 w - - 0 38|g1h1 f4h2 h1h2 g8h8|1510|mat2 ortaoyun feda
rn2kr2/ppp2pp1/5q1p/2bP4/P2N2b1/2N5/1P2PPPP/R2QKB1R w KQq - 0 11|h2h3 c5d4 c3e4 f6e5 h3g4 e5e4|1510|acilis sessiz
2rr2k1/1p1q2p1/5p2/3np1Bp/P3p3/bP3bPP/3Q1P2/4RRK1 w - - 0 29|g5h6 d7h3 d2d5 d8d5 e1e4 h3h1|1510|mat3 ortaoyun sonsira
8/8/6k1/4K3/8/R3P1P1/8/8 b - - 0 55|g6h5 e5f5 h5h6 a3a7 h6h5 a7h7|1515|mat3 oyunsonu sessiz
8/4R3/8/2Q2ppk/8/3P4/5P2/6K1 b - - 0 59|f5f4 c5f5 f4f3 e7h7|1515|mat2 oyunsonu sessiz
4rNk1/pp4p1/2p3PB/3n4/qP1P3R/2Pn2P1/P2Q2P1/R2K4 w - - 0 24|d2c2 d5c3 d1d2 e8e2 d2d3 a4c2 d3c4 c3d5|1516|mat4 ortaoyun feda acarak
8/3k3R/3P4/p7/P2K1B1P/4N3/8/4r3 b - - 0 55|d7d8 f4g5 d8c8 d6d7 c8c7 d7d8q c7c6 d8f6|1518|mat4 oyunsonu terfi acarak
1r4k1/1pp4N/p1n3Q1/3R1p2/6P1/8/PPP2P1K/4r3 b - - 0 38|g8h8 h7f6 e1h1 h2h1 a6a5 g6h6|1520|mat3 oyunsonu sessiz
8/5p2/7p/n6P/5qP1/3k1P2/6K1/8 w - - 0 57|g2f2 f4h2 f2f1 d3e3 f3f4 h2f2|1520|mat3 oyunsonu sessiz
2Q1k1r1/Q2nqp2/1r1pp1p1/8/P1RPP1p1/8/1P3PBP/1NR3K1 b - - 0 33|e7d8 a7d7 e8f8 c8d8 f8g7 d7f7 g7f7 c4c7|1520|mat4 ortaoyun feda catal
8/8/8/6k1/2R1K3/2P4P/2N5/8 b - - 0 62|g5h5 e4f5 h5h6 c4c7 h6h5 c7h7|1523|mat3 oyunsonu sessiz
7k/1p6/p6p/P4KpP/1P6/6P1/4r3/2R5 b - - 0 60|e2h2 f5g6 h2f2 c1c8 f2f8 c8f8|1523|mat3 oyunsonu sessiz sonsira
5k2/1R1p4/3P1p2/p6P/1p5p/1B5P/PP3K2/8 b - - 0 35|f6f5 h5h6 a5a4 b7b8|1530|mat2 oyunsonu sessiz sonsira
8/5p2/p5p1/P3r3/5pk1/8/5K2/8 w - - 0 55|f2f1 g4g3 f1g1 e5e1|1530|mat2 oyunsonu sessiz sonsira
7k/1p2p3/r1p3p1/p1P5/P7/1P2K1p1/5P1r/3q4 w - - 0 37|f2g3 e7e5 b3b4 d1e2|1531|mat2 oyunsonu sessiz
8/P7/3k1p2/3p4/5n1P/5BKP/8/q5r1 w - - 0 50|g3h2 a1e1 f3d5 e1g3|1531|mat2 oyunsonu sessiz
1rb5/p7/1pp1k3/8/2P1q2P/2b5/P2N1PPR/4K3 w - - 0 27|e1d1 e4d3 d1e1 d3d2 e1f1 d2e1|1536|mat3 oyunsonu sessiz acarak sonsira
8/2p3p1/2p3k1/p6r/2P4p/1P6/P6r/4K3 w - - 0 38|e1d1 h5g5 d1e1 g5g1|1538|mat2 oyunsonu sessiz sonsira
8/2p2p2/2Bp1qpk/p3p3/P2bP1p1/3P3b/3NRP1P/6K1 w - - 0 32|d2b3 f6f3 b3a5 f3g2|1542|mat2 oyunsonu sessiz
5rk1/R6p/1p1n4/6P1/PPP5/8/3q4/5K2 w - - 0 52|f1g1 d2e3 g1h1 e3h3 h1g1 f8f1|1553|mat3 oyunsonu sonsira
5k2/2pp2p1/8/8/8/6P1/4q1KP/8 w - - 0 51|g2h3 g7g5 g3g4 e2f3|1562|mat2 oyunsonu sessiz
rb5r/3p4/p2p2k1/1b4Pp/pPP5/4pP2/6K1/7r w - - 0 55|g2g3 e3e2 c4b5 e2e1q g3g2 e1g1|1563|mat3 oyunsonu sessiz terfi
8/1k4p1/1p3bP1/p1p2P1p/P6P/1P6/K7/3r4 w - - 0 49|b3b4 c5c4 b4a5 d1a1|1566|mat2 oyunsonu sessiz
8/1pp2p2/5p1k/P4K2/7p/1P1r3P/4r1P1/8 w - - 0 51|b3b4 d3d4 f5f6 d4f4|1566|mat2 oyunsonu sessiz
8/8/1Q4k1/1N3p2/1p3K2/7p/P5PP/8 b - - 0 44|g6h5 b6f6 h3g2 f6g5|1566|mat2 oyunsonu sessiz
8/8/7k/8/2P2PN1/3P3P/1Q5K/8 b - - 0 51|h6g6 b2b7 g6h5 b7h7|1570|mat2 oyunsonu sessiz
8/qp1Q1pb1/2p2p1k/p6p/P2P3P/1b1B1NP1/5P2/7K b - - 0 40|a7b6 d7f5 b3a4 f5h7|1574|mat2 oyunsonu sessiz
5k2/rp2R3/p1r2np1/Pb1N3p/8/7P/2P2R2/2K5 w - - 0 56|e7h7 f8g8 d5f6 c6f6 f2f6 g8h7|1575|ortaoyun sessiz
6k1/1rP2p1p/4pNp1/p2p1n2/P2P3Q/8/6P1/2B3K1 b - - 0 39|g8g7 f6h5 g6h5 h4g5 g7f8 c7c8q|1577|mat3 oyunsonu feda terfi
4r1q1/1k3p1p/1Q6/4P3/2p5/4B1P1/2P2P1P/2KR4 b - - 0 38|b7c8 b6c6 c8b8 d1d7 g8g5 c6b7|1580|mat3 oyunsonu sessiz
r3kb1r/pb1p1ppp/Ppn1p2n/1Bp3N1/4P2q/2N5/1PPPQP2/R1B1K1R1 b Qkq - 0 12|h4h2 g5f3 h2c7 a6b7|1583|ortaoyun sessiz
2rqk3/2nnb3/1p2p3/3pPp2/3P1NPr/2B4P/1PB5/3RKQ2 b - - 0 34|f5g4 c2g6 e8f8 f4e6 f8g8 f1f7 g8h8 f7g7|1586|mat4 ortaoyun feda acarak catal
6k1/p5p1/7p/2pb1r1P/8/1P3r1P/P5K1/2R3R1 w - - 0 44|h3h4 f3f2 g2g3 f5f3 g3g4 d5e6|1592|mat3 oyunsonu acarak
3R4/5R2/k6B/p5PP/5K2/3P4/8/5R2 b - - 0 60|a5a4 f1b1 a4a3 d8a8|1594|mat2 oyunsonu sessiz
rnb2r2/1p2k3/1Pq1pN2/pB6/P2pN3/5Q2/1PP2PPP/R4RK1 b - - 0 22|c6c2 f6g8 f8g8 f3f6|1600|mat2 ortaoyun feda
5k2/5pp1/7p/p6q/4P3/6P1/1p6/4K3 w - - 0 64|e4e5 h5h2 e1f1 b2b1q|1601|mat2 oyunsonu sessiz terfi
3rk2r/pp3ppp/2p2n2/4p3/1bB1P1b1/1PN5/P1P2PPP/R1B1K2R w KQk - 0 10|c1d2 d8d2 e1d2 f6e4 d2e3 e4c3|1610|acilis feda
r7/1bn3Q1/1pk1p3/2p3B1/2P1P3/p2K4/P2N2P1/7R b - - 0 47|a8e8 h1h7 e8d8 g5d8 b6b5 g7c7|1615|mat3 ortaoyun sessiz
6k1/1p3pNp/p1rp4/3q3P/1P6/2Bb1P2/P3r1P1/R5KR w - - 0 30|a1c1 d5g5 h1h2 g5c1 c3e1 c1e1|1615|mat3 ortaoyun sessiz catal sonsira
8/2R5/6p1/1kB3P1/4P3/2K5/8/8 b - - 0 64|b5a5 c3c4 a5a6 c7a7|1617|mat2 oyunsonu sessiz
2k5/5P2/7p/3K4/4P3/5PP1/8/R7 b - - 0 65|h6h5 d5c6 c8d8 f7f8q|1617|mat2 oyunsonu sessiz terfi
6Q1/1p3p2/2p1k2p/4P3/7P/P3b1P1/2P4K/5q2 w - - 0 48|g8b8 e3g1 h2h1 g1f2 h1h2 f1g1 h2h3 g1g3|1621|mat4 oyunsonu acarak
1k6/5p2/6p1/PK6/2Q3P1/8/8/8 b - - 0 59|f7f6 b5b6 f6f5 c4g8|1621|mat2 oyunsonu sessiz sonsira
5R2/r4p2/pr1k4/6Rp/P1qp3P/1p3p2/5K2/3b4 w - - 0 58|g5g3 c4e2 f2g1 f3f2 g1h1 f2f1q g3g1 f1h3|1625|mat4 oyunsonu terfi
7R/P3k3/8/4PPP1/8/3B4/2P5/4K3 b - - 0 51|e7f7 a7a8q f7g7 a8f8|1626|mat2 oyunsonu terfi
2Rn4/8/5kp1/1p6/1P5P/5Q2/P4PP1/7K b - - 0 55|f6g7 c8c7 g7g8 f3a8 g6g5 a8d8|1627|mat3 oyunsonu sessiz sonsira
3k4/8/5Rp1/3N2Pp/3P1B1P/4K3/8/8 b - - 0 54|d8d7 d5b6 d7e7 f4d6 e7d8 f6f8|1639|mat3 oyunsonu sonsira
6r1/1ppR3p/2p1pk2/8/p4pP1/P3b3/2r4P/7K w - - 0 32|d7c7 g8g4 c7f7 f6f7 h2h3 g4g1|1640|mat3 oyunsonu sonsira
r2q2k1/ppp2ppp/1b3n2/1Q1P4/2B5/N1P2P2/PP4KP/R1B1r3 w - - 0 20|a1b1 e1g1 g2h3 d8c8 b5d7 c8d7 h3h4 b6f2|1641|mat4 ortaoyun
8/2k2r2/p2p4/P1pP3R/1rn1P2P/5N2/1b2P1B1/2R1K3 w - - 0 42|f3g5 b2c3 c1c3 b4b1 c3c1 b1c1|1648|mat3 ortaoyun feda sonsira
2kr4/p1p2Npp/8/2p3B1/2b4P/5PP1/PbP1r3/6KR w - - 0 23|g5d8 b2d4 g1f1 e2h2 f1e1 d4c3 e1d1 h2h1|1653|mat4 oyunsonu feda acarak catal sonsira
6k1/6R1/5P1p/2r3p1/6P1/1P1B1KP1/r1P5/1R6 b - - 0 44|g8h8 b1h1 c5f5 d3f5 a2c2 h1h6|1654|mat3 oyunsonu sessiz
4Q3/7k/6pp/2N1np2/p2P4/P4qP1/2P4P/1R4K1 b - - 0 57|f3e3 g1f1 e3f3 f1e1 f3e3 e1d1|1657|oyunsonu sessiz
5n2/7p/pQ2p1p1/P1k5/5pP1/5P1P/3RK3/2r5 b - - 0 48|c5c4 d2d4 c4c3 b6b4 c3c2 d4c4|1663|mat3 oyunsonu catal
4r1k1/5r1p/ppQ3pB/q3p3/2P5/6Pb/1R3P2/3R2K1 b - - 0 36|e8c8 c6c8 h3c8 d1d8 f7f8 d8f8|1665|mat3 ortaoyun feda catal sonsira
r3r1k1/2p3pp/8/8/3P2R1/5b1P/8/5K2 w - - 0 34|g4g5 e8e2 g5g7 g8g7 f1g1 a8a1|1666|mat3 oyunsonu sessiz sonsira
8/5k2/5Bp1/2P3Pp/Rr2b2P/1P6/3p2P1/3n2K1 w - - 0 41|a4b4 d1c3 f6c3 d2d1q|1677|oyunsonu feda sessiz terfi
5k2/3R4/4P3/2P2Pp1/p5P1/2P2KP1/P7/8 b - - 0 38|a4a3 c5c6 f8g8 c6c7 g8h8 c7c8q|1677|mat3 oyunsonu sessiz terfi
5k2/p1Q3r1/p5p1/3K1p1p/1b3P2/1P4P1/P7/7q w - - 0 43|d5e6 h1e4 e6f6 b4e7 c7e7 e4e7|1679|mat3 oyunsonu
8/8/8/k3p1p1/3p1qK1/8/8/8 w - - 0 61|g4h3 d4d3 h3g2 d3d2 g2h3 d2d1q h3g2 d1f1|1682|mat4 oyunsonu sessiz terfi
2R3k1/8/3B4/3R1Kp1/p7/P3r3/1P6/8 b - - 0 51|g8g7 d6e5 e3e5 d5e5 g5g4 e5e7 g7h6 c8h8|1684|mat4 oyunsonu
r1bN1k2/npppb3/p4p2/2PNp2B/P6P/3QP3/1P4P1/R1B2RK1 b - - 0 21|a7c6 d3h7 c6d8 h7h8|1685|mat2 ortaoyun sessiz sonsira
r2qkr2/ppp2pbp/2np2p1/4p2n/3PP2P/2N1BbP1/PPP2P2/R2QKBR1 w Qq - 0 11|d1f3 e5d4 e3g5 f7f6|1686|acilis catal sessiz
1kr1r3/4BR2/4p2p/p3q3/P2pP1p1/1P4P1/2P1Q2P/6K1 b - - 0 41|e5c7 e7d6|1689|oyunsonu feda sessiz
6k1/2N2pp1/Bp3n1p/8/8/1Pb1r2P/P2r2P1/1KR5 w - - 0 35|a6b7 d2b2 b1a1 e3e1 c1e1 b2b3|1691|mat3 ortaoyun sessiz feda acarak
1R6/4q1pk/2p4p/4N3/2PP4/8/4K1P1/8 b - - 0 50|e7d6 b8h8 h7h8 e5f7 h8g8 f7d6|1692|oyunsonu feda catal
6k1/5R2/4p1B1/4P1p1/2P3p1/6P1/5PK1/8 b - - 0 45|g8h8 c4c5 h8g8 c5c6 g8h8 c6c7 h8g8 c7c8q|1694|mat4 oyunsonu sessiz terfi
6k1/3R4/8/7p/2P1K2p/7P/1P4P1/8 b - - 0 55|g8f8 c4c5 f8g8 c5c6 g8h8 c6c7 h8g8 c7c8q|1698|mat4 oyunsonu sessiz terfi
2kr1b1r/pbppq1p1/1pn2n1p/4N3/P2PBB2/7P/1P3PP1/RN1QK2R w KQ - 0 12|e4f3 d7d6 f3c6 b7c6 e1g1 d6e5|1706|ortaoyun sessiz
7k/1b3p1p/p7/6R1/3p4/1N5r/P3r3/6K1 w - - 0 55|g1f1 d4d3 a2a3 h3h1 g5g1 b7g2|1706|mat3 oyunsonu sessiz feda
3k4/8/8/1Qp3pp/6PP/KP6/4R3/8 b - - 0 44|h5g4 b5c6 g5h4 e2e8|1712|mat2 oyunsonu sessiz sonsira
5r2/5ppk/4pB2/3p3p/2qP4/4QP1P/5RP1/r3K3 w - - 0 28|e1d2 c4c1 d2d3 a1a3 d3e2 a3e3|1715|mat3 oyunsonu
2k5/6R1/5P2/1p1B3p/1K5P/P3P3/8/8 b - - 0 48|c8d8 d5e6 d8e8 g7g8|1720|mat2 oyunsonu sessiz sonsira
8/3nk3/p4p2/P4P1p/7p/3p3P/6PK/1rb5 w - - 0 39|h2g1 c1e3 g1h2 b1g1 g2g3 h4g3|1729|mat3 oyunsonu acarak sessiz
1k6/p1pr4/6pp/2p2n2/3P4/2P5/P5q1/RKB5 w - - 0 34|d4c5 d7d1 a2a3 g2d2 a3a4 d1c1|1730|mat3 oyunsonu sessiz feda sonsira
1Q6/5rpk/p6p/8/8/7P/P1q2bPK/1RB5 w - - 0 27|c1f4 f2a7 b8b3 c2b3 a2b3 f7f4|1738|oyunsonu sessiz
8/6k1/4p1pp/2n2p1P/1r1b1P2/6P1/5r2/4R2K w - - 0 49|e1g1 b4b2 g1g2 f2g2 h5g6 g2h2|1749|mat3 oyunsonu sessiz
8/8/5R2/1k2PN2/2p3Pp/K6P/1B4P1/8 b - - 0 51|b5a5 f5d4 c4c3 b2c3|1755|mat2 oyunsonu sessiz
8/8/5Q2/4P1k1/P1P5/6P1/8/7K b - - 0 60|g5h5 h1g2 h5g4 f6g6|1763|mat2 oyunsonu sessiz
8/4P1R1/3k1p2/2p5/BpP2P2/5p1p/2K2P1P/8 b - - 0 48|b4b3 c2d3 b3b2 e7e8n d6e6 a4d7|1771|mat3 oyunsonu sessiz terfi
Q2r2k1/1Qp3pp/5p2/1Np5/6P1/2P4q/1P1B1P1b/2R3K1 w - - 0 36|g1h1 h2g3 h1g1 h3h2 g1f1 h2f2|1774|mat3 ortaoyun feda acarak
5R2/8/8/P1R5/6p1/6k1/8/5K2 b - - 0 53|g3h2 c5c3 h2h1 f8h8|1775|mat2 oyunsonu sessiz
3R4/p1R3k1/8/1P4P1/7p/7K/8/8 b - - 0 54|g7g6 h3g4 h4h3 d8g8|1787|mat2 oyunsonu sessiz
4k3/3R4/Pb1NP3/8/1P5P/K7/8/8 b - - 0 60|e8f8 d7f7 f8g8 e6e7 b6a7 e7e8q|1796|mat3 oyunsonu sessiz terfi
8/5p2/2p5/1p1p2Pk/1P1P4/7p/3r4/5K2 w - - 0 45|f1e1 d2a2 e1f1 h3h2 f1e1 h2h1q|1807|mat3 oyunsonu sessiz terfi
4R3/7k/r1P3p1/p2P4/P2B3K/6P1/6P1/8 b - - 0 44|g6g5 h4h5 a6a8 e8a8 g5g4 a8h8|1826|mat3 oyunsonu sessiz
1k4r1/bpp5/2p1R1pp/2P2p2/pP1p1q1P/3P3b/P1Q2P2/1R3NK1 w - - 0 35|e6e7 f4g4 f1g3 g4f3 e7e8 g8e8 c2a4 f3g2|1829|mat4 ortaoyun sessiz
1k6/8/P5R1/5K2/5B2/7P/8/8 b - - 0 63|b8c8 f5e6 c8d8 g6g8|1858|mat2 oyunsonu sessiz sonsira
7Q/2k5/5K2/5R2/8/p7/P7/8 b - - 0 61|c7d7 f5c5 d7d6 h8f8 d6d7 f8e7|1859|mat3 oyunsonu sessiz
8/5p2/p2p3k/BP1P1P2/1P1Pp2p/P7/2K1NP2/R6R b - - 0 36|a6b5 a1g1 h6h5 e2f4 h5h6 h1h4|1875|mat3 oyunsonu sessiz
8/8/p6k/6p1/P4p2/1pr2p2/8/6K1 w - - 0 59|g1f1 c3c2 f1g1 b3b2 g1h1 b2b1q|1878|mat3 oyunsonu sessiz terfi
4k3/7R/7P/pPp1p3/4P3/P1PB4/6P1/2N4K b - - 0 58|a5a4 h7a7 c5c4 h6h7 c4d3 h7h8q|1898|mat3 oyunsonu sessiz terfi
q3n3/3k4/7p/3p4/5ppP/8/2r3P1/1R2K3 w - - 0 39|g2g3 a8a6 b1b7 a6b7 g3f4 b7b1|1899|mat3 oyunsonu sessiz sonsira
4r3/rpq2p1k/p3b3/4p1Q1/8/P1P1P3/5RPP/3R2K1 b - - 0 31|a7a8 f2f6 c7c3 f6h6|1910|mat2 ortaoyun sessiz
8/8/1r6/2k5/1pPbb2p/5p1P/P7/2K5 w - - 0 60|a2a3 d4c3 a3b4 b6b4 c1d1 b4b1|1954|mat3 oyunsonu sessiz sonsira
1r6/2p2p1k/1P1p1Bp1/R1n1p3/4P2P/8/6PK/8 b - - 0 46|b8b6 a5a8 g6g5 h4h5 b6b8 a8b8 c5e4 b8h8|1978|mat4 oyunsonu sessiz
8/7n/3k2KP/6p1/p7/1P6/8/8 w - - 0 63|b3a4 g5g4 g6h7 g4g3 h7g6 g3g2 h6h7 g2g1q|1994|oyunsonu sessiz terfi
8/5pk1/p1p4p/8/pn6/8/3r4/5K2 w - - 0 56|f1e1 d2c2 e1f1 a4a3 f1g1 a3a2 g1h1 a2a1q|2010|mat4 oyunsonu sessiz terfi
r5k1/2pP1n2/4pB1p/pPq3pQ/2P1P2P/8/5PP1/1R1R2K1 b - - 0 35|g8f8 h5g6 c5f2 g1f2 g5h4 g6g7|2053|mat3 ortaoyun sessiz
r2k4/2R5/7R/2pN4/2P2P1p/5P1K/5b2/8 b - - 0 44|f2d4 h6g6 d4g7 g6g7 a8b8 g7g8|2088|mat3 oyunsonu sessiz sonsira
8/1p4k1/2b3p1/8/1R4p1/4p3/1p5r/4K3 w - - 0 63|b4b6 c6f3 b6g6 g7g6 e1f1 b2b1q|2100|mat3 oyunsonu sessiz terfi
8/rk6/4pp2/3q4/6p1/6P1/8/1K6 w - - 0 54|b1b2 d5c4 b2b1 c4e2 b1c1 a7a1|2112|mat3 oyunsonu sessiz sonsira
`.trim().split('\n').map((s, no) => { const [fen, h, p, t] = s.split('|'); return { no, fen, hamleler: h.split(' '), puan: +p, konular: t.split(' ') }; });
