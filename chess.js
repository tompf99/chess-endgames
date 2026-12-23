// Minimal board helpers: FEN output, legality checks and Lichess tablebase lookup.
const Chess = (() => {
  const idx = (f, r) => f + r * 8;
  const onBoard = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
  const isWhite = p => p === p.toUpperCase();
  const DIRS = {
    R: [[1, 0], [-1, 0], [0, 1], [0, -1]],
    B: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  };
  const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const KING = [...DIRS.R, ...DIRS.B];

  // Does the piece on square index i attack (f, r)? Ignores pins.
  function pieceAttacks(board, i, f, r) {
    const piece = board[i], white = isWhite(piece);
    const pf = i % 8, pr = Math.floor(i / 8), t = piece.toUpperCase();
    const df = f - pf, dr = r - pr;
    if (t === "P") return Math.abs(df) === 1 && dr === (white ? 1 : -1);
    if (t === "N") return KNIGHT.some(([a, b]) => a === df && b === dr);
    if (t === "K") return Math.max(Math.abs(df), Math.abs(dr)) === 1;
    for (const [a, b] of t === "Q" ? KING : DIRS[t]) {
      let x = pf + a, y = pr + b;
      while (onBoard(x, y)) {
        if (x === f && y === r) return true;
        if (board[idx(x, y)]) break;
        x += a; y += b;
      }
    }
    return false;
  }

  function attacked(board, f, r, byWhite) {
    for (let i = 0; i < 64; i++) {
      if (board[i] && isWhite(board[i]) === byWhite && pieceAttacks(board, i, f, r)) return true;
    }
    return false;
  }

  const VALUE = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };

  // True if the weaker side (by material) is to move and can legally capture any enemy piece or pawn,
  // which would make the position trivial.
  function weakSideCanCapture(board, stm) {
    let diff = 0;
    for (const p of board) if (p) diff += (isWhite(p) ? 1 : -1) * VALUE[p.toUpperCase()];
    if (diff === 0 || (diff > 0) === (stm === "w")) return false; // equal material, or the mover is the strong side
    const weakWhite = stm === "w";
    for (let from = 0; from < 64; from++) {
      const mover = board[from];
      if (!mover || isWhite(mover) !== weakWhite) continue;
      for (let to = 0; to < 64; to++) {
        const target = board[to];
        if (!target || isWhite(target) === weakWhite || target.toUpperCase() === "K") continue;
        if (!pieceAttacks(board, from, to % 8, Math.floor(to / 8))) continue;
        const after = board.slice();
        after[to] = mover; after[from] = null;
        const k = after.indexOf(weakWhite ? "K" : "k");
        if (!attacked(after, k % 8, Math.floor(k / 8), !weakWhite)) return true;
      }
    }
    return false;
  }

  // pieces: [{p: "K", f, r}], r = 0 is rank 1. Returns a board array or null if illegal.
  function build(pieces, stm) {
    const board = new Array(64).fill(null);
    for (const { p, f, r } of pieces) {
      if (!onBoard(f, r) || board[idx(f, r)]) return null;
      if ((p === "P" || p === "p") && (r === 0 || r === 7)) return null;
      board[idx(f, r)] = p;
    }
    for (const white of [true, false]) {
      const k = board.indexOf(white ? "K" : "k");
      if (k < 0) return null;
      // The side NOT to move must not be in check.
      if (white === (stm === "b") && attacked(board, k % 8, Math.floor(k / 8), !white)) return null;
    }
    return board;
  }

  function toFen(board, stm) {
    const rows = [];
    for (let r = 7; r >= 0; r--) {
      let row = "", empty = 0;
      for (let f = 0; f < 8; f++) {
        const p = board[idx(f, r)];
        if (!p) { empty++; continue; }
        if (empty) { row += empty; empty = 0; }
        row += p;
      }
      rows.push(row + (empty || ""));
    }
    return `${rows.join("/")} ${stm} - - 0 1`;
  }

  const cache = new Map();
  // Returns "white" | "black" | "draw", or null when the tablebase answer is not clear-cut.
  async function tablebaseResult(fen) {
    if (!cache.has(fen)) {
      const res = await fetch("https://tablebase.lichess.ovh/standard?fen=" + encodeURIComponent(fen));
      if (res.status === 400) cache.set(fen, "illegal");
      else if (!res.ok) throw new Error("Tablebase request failed (" + res.status + ")");
      else cache.set(fen, (await res.json()).category);
    }
    const stm = fen.split(" ")[1];
    const other = stm === "w" ? "black" : "white";
    const own = stm === "w" ? "white" : "black";
    switch (cache.get(fen)) {
      case "win": return own;
      case "loss": return other;
      case "draw": return "draw";
      default: return null; // cursed wins, blessed losses, unknown
    }
  }

  // Parses a FEN into a board array (index = file + 8 * rank) and side to move.
  function fromFen(fen) {
    const [placement, stm] = fen.split(" ");
    const board = new Array(64).fill(null);
    placement.split("/").forEach((row, i) => {
      let f = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) f += +ch;
        else board[idx(f++, 7 - i)] = ch;
      }
    });
    return { board, stm };
  }

  return { fromFen, build, toFen, tablebaseResult, idx, weakSideCanCapture };
})();
