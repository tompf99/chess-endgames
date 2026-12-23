// More rule-based generators, one family per group of book endings (numbers from endings.js).
// `expect` is the book's verdict for the rule; the ending number is only shown if the tablebase agrees.

GENERATORS.push(
  {
    id: "rook2p", level: 4, concept: "Rook vs two connected pawns",
    make() {
      const pf = rnd(1, 5), pr = 5; // connected pawns on the sixth rank
      const kind = pick([30, 31]);
      const pawns = [P("P", { f: pf, r: pr }), P("P", { f: pf + 1, r: pr })];
      const far = () => ({ f: pick([0, 1, 2, 5, 6, 7]), r: rnd(0, 1) });
      let wk, bk;
      if (kind === 30) { wk = far(); bk = { f: pick([0, 7]), r: rnd(0, 1) }; }
      else if (kind === 31) { wk = { f: pf + rnd(0, 1), r: rnd(3, 4) }; bk = { f: pf + rnd(-1, 2), r: rnd(6, 7) }; }
      const rook = anySquare();
      return { pieces: [P("K", wk), ...pawns, P("k", bk), P("r", rook)], stm: "w", ending: kind, expect: "win",
        note: kind === 30 ? "Two connected pawns on the sixth rank beat a rook when neither king can help in time."
            : "Both kings are in the fight: the pawns' king gives the support needed to break through." };
    },
  },
  {
    id: "qvrp", level: 5, concept: "Queen vs rook and pawn",
    make() {
      const rookPawn = Math.random() < 0.4, pf = rookPawn ? pick([0, 7]) : pick([1, 2, 3, 4, 5, 6]);
      const pr = rnd(3, 5);
      return { pieces: [P("K", anySquare()), P("Q", anySquare()), P("k", near(pf, pr + 1, 1)), P("r", near(pf, pr, 2)), P("p", { f: pf, r: pr })], stm: pick(["w", "b"]), ending: rookPawn ? 100 : 99, expect: "win",
        note: "A queen usually beats a rook and a pawn when the pawn has not yet reached the seventh rank." };
    },
  },
  {
    id: "rpvb", level: 5, concept: "Rook and pawn vs bishop",
    make() {
      const pf = pick([2, 5]), pr = 5;
      return { pieces: [P("K", near(pf, 3, 2)), P("R", anySquare()), P("P", { f: pf, r: pr }), P("k", near(pf, 7, 2)), P("b", anySquare())], stm: "w", ending: 97, expect: "win",
        note: "Rook and a sixth-rank bishop pawn against a bishop is a win: the defender has no fortress." };
    },
  },
  {
    id: "rvbcorner", level: 5, concept: "Rook vs bishop",
    make() {
      const corner = pick([[0, 0], [7, 0], [0, 7], [7, 7]]);
      const bishop = { f: corner[0] === 0 ? rnd(0, 1) : rnd(6, 7), r: corner[1] === 0 ? rnd(0, 1) : rnd(6, 7) };
      const bk = { f: corner[0], r: corner[1] };
      return { pieces: [P("K", anySquare()), P("R", anySquare()), P("k", bk), P("b", bishop)], stm: "w", ending: 7, expect: "draw",
        note: "The defending king sits in a corner next to its bishop, which is the drawing fortress against a rook." };
    },
  },
);
