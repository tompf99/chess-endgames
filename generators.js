// Each generator builds a random position from a rule of thumb, written from White's point of view
// (White is the stronger side). Colours and files are randomly flipped afterwards.
// Squares: f = file 0..7 (a..h), r = rank 0..7 (1..8). The true result always comes from the tablebase.
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const cheb = (f1, r1, f2, r2) => Math.max(Math.abs(f1 - f2), Math.abs(r1 - r2));
const anySquare = () => ({ f: rnd(0, 7), r: rnd(0, 7) });
const near = (f, r, d) => ({ f: f + rnd(-d, d), r: r + rnd(-d, d) });
const P = (p, sq) => ({ p, f: sq.f, r: sq.r });

const GENERATORS = [
  {
    id: "kqk", level: 1, concept: "King and queen vs king",
    make() {
      return { pieces: [P("K", anySquare()), P("Q", anySquare()), P("k", anySquare())], stm: pick(["w", "b"]), expect: "win",
        note: "Queen against a bare king is a win unless the queen can be captured or it is stalemate." };
    },
  },
  {
    id: "krk", level: 1, concept: "King and rook vs king",
    make() {
      return { pieces: [P("K", anySquare()), P("R", anySquare()), P("k", anySquare())], stm: pick(["w", "b"]), expect: "win",
        note: "Rook against a bare king is a win unless the rook can be captured or it is stalemate." };
    },
  },
  {
    id: "square", level: 2, concept: "Square of the pawn",
    make() {
      const stm = pick(["w", "b"]);
      const pf = rnd(0, 7), pr = rnd(1, 5);
      const d = pr === 1 ? 5 : 7 - pr; // moves the pawn needs to promote
      const reach = stm === "w" ? d - 1 : d; // king moves available before the pawn queens
      const inside = Math.random() < 0.5;
      let bk;
      for (let i = 0; i < 100; i++) {
        bk = anySquare();
        const kd = Math.max(Math.abs(bk.f - pf), 7 - bk.r);
        if (inside ? kd <= reach : kd >= reach + 1) break;
      }
      const wk = { f: pf < 4 ? rnd(4, 7) : rnd(0, 3), r: rnd(0, 1) };
      return { pieces: [P("K", wk), P("P", { f: pf, r: pr }), P("k", bk)], stm, expect: inside ? "draw" : "win",
        note: `The black king is ${inside ? "inside" : "outside"} the square of the pawn. A king inside the square catches the pawn; outside it, the pawn queens.` };
    },
  },
  {
    id: "kpk", level: 2, concept: "King and pawn vs king",
    make() {
      const pf = rnd(1, 6), pr = rnd(2, 4);
      const wk = near(pf, pr, 2), bk = near(pf, pr + 2, 2);
      return { pieces: [P("K", wk), P("P", { f: pf, r: pr }), P("k", bk)], stm: pick(["w", "b"]),
        note: "Key squares and the opposition decide whether the pawn can be escorted home." };
    },
  },
  {
    id: "rookpawn", level: 2, concept: "Rook pawn",
    make() {
      const pf = pick([0, 7]), pr = rnd(3, 5);
      const bk = near(pf, 7, 1), wk = near(pf, pr, 2);
      return { pieces: [P("K", wk), P("P", { f: pf, r: pr }), P("k", bk)], stm: pick(["w", "b"]), expect: "draw",
        note: "A rook pawn is a draw if the defending king reaches the corner in front of it." };
    },
  },
  {
    id: "kbbk", level: 3, concept: "Two bishops vs king",
    make() {
      const dark = (f, r) => (f + r) % 2 === 0;
      let a, b;
      do { a = anySquare(); b = anySquare(); } while (dark(a.f, a.r) === dark(b.f, b.r));
      return { pieces: [P("K", anySquare()), P("B", a), P("B", b), P("k", anySquare())], stm: pick(["w", "b"]), expect: "win",
        note: "Two bishops on opposite colours can force mate." };
    },
  },
  {
    id: "knnk", level: 3, concept: "Two knights vs king",
    make() {
      return { pieces: [P("K", anySquare()), P("N", anySquare()), P("N", anySquare()), P("k", anySquare())], stm: pick(["w", "b"]), expect: "draw",
        note: "Two knights cannot force mate against a bare king." };
    },
  },
  {
    id: "wrongbishop", level: 3, concept: "Rook pawn and bishop",
    make() {
      const pf = pick([0, 7]), pr = rnd(3, 5);
      const promoColour = (pf + 7) % 2;
      const right = Math.random() < 0.5;
      let bishop;
      do { bishop = anySquare(); } while (((bishop.f + bishop.r) % 2 === promoColour) !== right);
      return { pieces: [P("K", near(pf, pr, 2)), P("B", bishop), P("P", { f: pf, r: pr }), P("k", near(pf, 7, 1))], stm: pick(["w", "b"]), expect: right ? "win" : "draw",
        note: `The bishop is ${right ? "the right colour: it controls the promotion square" : "the wrong colour: it cannot control the promotion square"}, so the defending king in the corner ${right ? "can be driven out" : "can hold the draw"}.` };
    },
  },
  {
    id: "qvp", level: 3, concept: "Queen vs pawn on the seventh",
    make() {
      const pf = rnd(0, 7);
      const drawish = [0, 2, 5, 7].includes(pf); // rook and bishop pawns
      return { pieces: [P("K", anySquare()), P("Q", anySquare()), P("k", near(pf, 0, 2)), P("p", { f: pf, r: 1 })], stm: pick(["w", "b"]),
        expect: drawish ? null : "win",
        note: drawish ? "With a rook or bishop pawn on the seventh and its king nearby, the defender can sometimes draw; otherwise the queen wins."
                      : "A queen beats a knight or central pawn on the seventh." };
    },
  },
  {
    id: "kbnk", level: 4, concept: "Bishop and knight mate",
    make() {
      return { pieces: [P("K", anySquare()), P("B", anySquare()), P("N", anySquare()), P("k", anySquare())], stm: pick(["w", "b"]), expect: "win",
        note: "Bishop and knight can force mate, driving the king to a corner of the bishop's colour." };
    },
  },
  {
    id: "philidor", level: 4, concept: "Rook and pawn vs rook",
    make() {
      const pf = rnd(2, 5), passive = Math.random() < 0.6;
      const wk = { f: pf + rnd(-1, 1), r: rnd(3, 4) };
      const bk = { f: pf + rnd(-1, 1), r: 7 };
      let br = { f: rnd(0, 7), r: 5 };
      while (!passive && br.r === 5) br = anySquare();
      return { pieces: [P("K", wk), P("R", anySquare()), P("P", { f: pf, r: 4 }), P("k", bk), P("r", br)], stm: "w", expect: passive ? "draw" : null, concept: passive ? "Philidor position" : undefined,
        note: passive ? "Black keeps the rook on the sixth rank (the Philidor defence), which holds the draw until the pawn advances."
                      : "Black's rook is not on the sixth rank, so this is not the Philidor set-up; the exact placement decides." };
    },
  },
  {
    id: "lucena", level: 5, concept: "Rook and pawn on the seventh",
    make() {
      const pf = rnd(1, 6), side = pick([-1, 1]), cut = Math.random() < 0.7, front = Math.random() < 0.5;
      const wk = { f: front ? pf : pf + side, r: 7 };
      const bkf = cut ? pf - side * rnd(2, 3) : pf - side;
      const pieces = [P("K", wk), P("R", anySquare()), P("P", { f: pf, r: 6 }), P("k", { f: bkf, r: 7 }), P("r", anySquare())];
      if (front && cut) {
        return { pieces, stm: "w", expect: "win", concept: "Lucena position",
          note: "White's king is in front of the pawn and the black king is cut off: the Lucena position, won by building a bridge." };
      }
      return { pieces, stm: "w", expect: null,
        note: front ? "White's king is in front of the pawn, but the black king is not cut off, so the Lucena win is not guaranteed."
                    : "The king is not in front of the pawn, so this is not the Lucena position itself. Whether White wins depends on reaching it or on tactics." };
    },
  },
];

// Flip colours (and optionally mirror files) so the strong side is not always White on the left.
function randomiseOrientation(pieces, stm) {
  const flipColours = Math.random() < 0.5, mirror = Math.random() < 0.5;
  const out = pieces.map(({ p, f, r }) => ({
    p: flipColours ? (p === p.toUpperCase() ? p.toLowerCase() : p.toUpperCase()) : p,
    f: mirror ? 7 - f : f,
    r: flipColours ? 7 - r : r,
  }));
  return { pieces: out, stm: flipColours ? (stm === "w" ? "b" : "w") : stm };
}

function generatePosition(generator) {
  for (let i = 0; i < 500; i++) {
    const g = generator.make();
    const { pieces, stm } = randomiseOrientation(g.pieces, g.stm);
    const board = Chess.build(pieces, stm);
    if (board && !Chess.weakSideCanCapture(board, stm)) return { board, stm, fen: Chess.toFen(board, stm), concept: g.concept || generator.concept, note: g.note, expect: g.expect, id: generator.id };
  }
  throw new Error("Could not generate a legal position for " + generator.id);
}
