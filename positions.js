// result: "white" | "black" | "draw"; strong: side that is better (the side to play as on Lichess for a draw is the other one)
// level: 1 (easiest) .. 5. Results verified with Stockfish 16 (depth 30-40).
const POSITIONS = [
  { id: 1, level: 1, fen: "8/8/8/4k3/8/8/3Q4/4K3 w - - 0 1", result: "white", strong: "white", title: "King and queen vs king" },
  { id: 2, level: 1, fen: "4k3/3q4/8/8/4K3/8/8/8 b - - 0 1", result: "black", strong: "black", title: "King and queen vs king" },
  { id: 3, level: 1, fen: "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", result: "white", strong: "white", title: "King and rook vs king" },
  { id: 4, level: 1, fen: "r3k3/8/8/8/4K3/8/8/8 b - - 0 1", result: "black", strong: "black", title: "King and rook vs king" },
  { id: 5, level: 2, fen: "8/8/3K4/3P4/8/8/6k1/8 w - - 0 1", result: "white", strong: "white", title: "King and pawn, king in front" },
  { id: 6, level: 2, fen: "8/8/4k3/4P3/4K3/8/8/8 w - - 0 1", result: "draw", strong: "white", title: "King and pawn, opposition" },
  { id: 7, level: 2, fen: "8/3k4/8/3P4/3K4/8/8/8 w - - 0 1", result: "draw", strong: "white", title: "King and pawn, key squares" },
  { id: 8, level: 2, fen: "k7/8/K7/P7/8/8/8/8 w - - 0 1", result: "draw", strong: "white", title: "Rook pawn" },
  { id: 9, level: 2, fen: "8/8/8/8/8/8/7p/5k1K b - - 0 1", result: "draw", strong: "black", title: "Rook pawn, king in the corner" },
  { id: 10, level: 3, fen: "8/8/8/4k3/8/8/8/2BBK3 w - - 0 1", result: "white", strong: "white", title: "Two bishops vs king" },
  { id: 11, level: 3, fen: "8/8/8/4k3/8/8/8/3KNN2 w - - 0 1", result: "draw", strong: "white", title: "Two knights vs king" },
  { id: 12, level: 3, fen: "7k/8/8/7P/8/8/8/2B1K3 w - - 0 1", result: "draw", strong: "white", title: "Wrong-coloured bishop" },
  { id: 13, level: 3, fen: "7k/8/8/8/8/8/6p1/5K1Q w - - 0 1", result: "white", strong: "white", title: "Queen vs pawn on the seventh" },
  { id: 14, level: 4, fen: "8/8/8/4k3/8/8/8/3KBN2 w - - 0 1", result: "white", strong: "white", title: "Bishop and knight mate" },
  { id: 15, level: 4, fen: "4k3/8/1r6/3KP3/8/8/8/R7 w - - 0 1", result: "draw", strong: "white", title: "Philidor position" },
  { id: 16, level: 4, fen: "7k/8/5K2/8/8/8/r7/6R1 b - - 0 1", result: "draw", strong: "white", title: "Rook vs rook" },
  { id: 17, level: 5, fen: "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1", result: "white", strong: "white", title: "Lucena position" },
  { id: 18, level: 5, fen: "8/2k5/8/8/8/K7/7P/6r1 w - - 0 1", result: "black", strong: "black", title: "Rook vs rook pawn" },
];
