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

// Second batch.
const dark = (f, r) => (f + r) % 2 === 0;
const oppBishop = (b1) => { let b; do { b = anySquare(); } while (dark(b.f, b.r) === dark(b1.f, b1.r)); return b; };

GENERATORS.push(
  {
    id: "ocb6", level: 5, concept: "Opposite bishops, pawns on the sixth",
    make() {
      const pf = rnd(1, 5), wb = anySquare(), bb = oppBishop(wb);
      return { pieces: [P("K", { f: pf + rnd(0, 1), r: rnd(3, 5) }), P("B", wb), P("P", { f: pf, r: 5 }), P("P", { f: pf + 1, r: 5 }), P("k", { f: rnd(0, 7), r: rnd(6, 7) }), P("b", bb)], stm: "w", ending: 41, expect: "win",
        note: "Connected pawns on the sixth rank with opposite bishops: the pawns are so far advanced that the defence usually collapses." };
    },
  },
  {
    id: "ocb1file", level: 5, concept: "Opposite bishops, pawns one file apart",
    make() {
      const pf = rnd(0, 5), wb = anySquare(), bb = oppBishop(wb), pr = rnd(3, 4);
      return { pieces: [P("K", { f: pf + 1, r: pr + 1 }), P("B", wb), P("P", { f: pf, r: pr }), P("P", { f: pf + 2, r: pr }), P("k", { f: pf + 1, r: 7 }), P("b", bb)], stm: pick(["w", "b"]), ending: 44, expect: "draw",
        note: "Pawns separated by one file are easy for the defending king and bishop to blockade." };
    },
  },
  {
    id: "bvnp", level: 4, concept: "Bishop vs knight and pawn",
    make() {
      const rookPawn = Math.random() < 0.4, pf = rookPawn ? pick([0, 7]) : rnd(2, 5);
      return { pieces: [P("K", anySquare()), P("B", anySquare()), P("k", near(pf, 4, 2)), P("n", near(pf, 4, 2)), P("p", { f: pf, r: rnd(3, 4) })], stm: "w", ending: rookPawn ? 38 : 37, expect: "draw",
        note: "The knight and king together can blockade the pawn; the bishop alone cannot force the win." };
    },
  },
  {
    id: "rbvr", level: 5, concept: "Rook + bishop vs rook, second-rank defence",
    make() {
      return { pieces: [P("K", anySquare()), P("R", anySquare()), P("B", anySquare()), P("k", { f: rnd(0, 7), r: 7 }), P("r", { f: rnd(0, 7), r: 6 })], stm: pick(["w", "b"]), ending: 96, expect: "draw",
        note: "Defending with the king on the back rank and the rook on the second rank is the standard drawing set-up against rook and bishop." };
    },
  },
  {
    id: "rvnedge", level: 5, concept: "Rook vs knight on the edge",
    make() {
      const f = rnd(2, 5);
      return { pieces: [P("k", { f: f + rnd(-1, 1), r: 7 }), P("n", { f: f + rnd(-1, 1), r: rnd(5, 6) }), P("R", anySquare()), P("K", anySquare())], stm: "w", ending: 8, expect: "draw",
        note: "Away from the corners the knight and king protect each other, and the rook cannot make progress." };
    },
  },
  {
    id: "blocked", level: 3, concept: "Blocked pawns and key squares",
    make() {
      const pf = rnd(1, 6), pr = rnd(3, 4), stm = pick(["w", "b"]);
      const attack = Math.random() < 0.5;
      const wk = attack ? { f: pf + rnd(-1, 1), r: pr + 2 } : { f: rnd(0, 7), r: rnd(0, 2) };
      const bk = attack ? { f: pf + rnd(-3, 3), r: 7 } : { f: pf + rnd(-1, 1), r: pr + 2 };
      return { pieces: [P("K", wk), P("P", { f: pf, r: pr }), P("p", { f: pf, r: pr + 1 }), P("k", bk)], stm, ending: 79, expect: attack ? "win" : "draw",
        note: attack ? "The king reaches a key square next to the enemy pawn and wins it." : "With the white king far away and the black king defending its pawn, nothing is won." };
    },
  },
);
