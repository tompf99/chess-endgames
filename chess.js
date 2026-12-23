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

  function attacked(board, f, r, byWhite) {
    for (let i = 0; i < 64; i++) {
      const piece = board[i];
      if (!piece || isWhite(piece) !== byWhite) continue;
      const pf = i % 8, pr = Math.floor(i / 8), t = piece.toUpperCase();
      const df = f - pf, dr = r - pr;
      if (t === "P" && Math.abs(df) === 1 && dr === (byWhite ? 1 : -1)) return true;
      if (t === "N" && KNIGHT.some(([a, b]) => a === df && b === dr)) return true;
      if (t === "K" && Math.max(Math.abs(df), Math.abs(dr)) === 1) return true;
      const dirs = t === "Q" ? KING : DIRS[t];
      if (!dirs) continue;
      for (const [a, b] of dirs) {
        let x = pf + a, y = pr + b;
        while (onBoard(x, y)) {
          if (x === f && y === r) return true;
          if (board[idx(x, y)]) break;
          x += a; y += b;
        }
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
      if (!res.ok) throw new Error("Tablebase request failed (" + res.status + ")");
      cache.set(fen, (await res.json()).category);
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

  return { build, toFen, tablebaseResult, idx };
})();
