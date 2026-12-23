const MAX_LEVEL = Math.max(...POSITIONS.map(p => p.level));
const GLYPH = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const $ = id => document.getElementById(id);
const state = { level: 1, streak: 0, best: +(localStorage.best || 0), seen: new Set(), current: null };

function renderBoard(fen) {
  const board = $("board");
  board.innerHTML = "";
  fen.split(" ")[0].split("/").forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) { for (let i = 0; i < +ch; i++) addSquare(board, r, f++, ""); }
      else addSquare(board, r, f++, ch);
    }
  });
}
function addSquare(board, r, f, piece) {
  const sq = document.createElement("div");
  sq.className = "sq " + ((r + f) % 2 ? "dark" : "light");
  if (piece) {
    const span = document.createElement("span");
    span.className = piece === piece.toUpperCase() ? "pw" : "pb";
    // Solid glyphs for both colours, tinted by CSS
    span.textContent = GLYPH[piece.toLowerCase()];
    sq.appendChild(span);
  }
  if (f === 0) sq.appendChild(coord("rank", 8 - r));
  if (r === 7) sq.appendChild(coord("file", "abcdefgh"[f]));
  board.appendChild(sq);
}
function coord(kind, text) {
  const el = document.createElement("span");
  el.className = "coord " + kind;
  el.textContent = text;
  return el;
}

function pickPosition() {
  let pool = POSITIONS.filter(p => p.level === state.level && !state.seen.has(p.id));
  if (!pool.length) { state.seen = new Set([...state.seen].filter(id => POSITIONS.find(p => p.id === id).level !== state.level)); pool = POSITIONS.filter(p => p.level === state.level); }
  if (pool.length > 1 && state.current) pool = pool.filter(p => p.id !== state.current.id);
  return pool[Math.floor(Math.random() * pool.length)];
}

function showPosition() {
  state.current = pickPosition();
  state.seen.add(state.current.id);
  renderBoard(state.current.fen);
  const side = state.current.fen.split(" ")[1] === "w" ? "White" : "Black";
  $("turn").textContent = `${side} to move`;
  $("answers").classList.remove("locked");
  $("feedback").hidden = true;
  updateStatus();
}

function updateStatus() {
  $("level").textContent = state.level;
  $("streak").textContent = state.streak;
  $("best").textContent = state.best;
}

const LABEL = { white: "White wins", black: "Black wins", draw: "a draw" };
function lichessUrl(p) {
  const color = p.result === "draw" ? (p.strong === "white" ? "black" : "white") : p.result;
  return { color, url: `https://lichess.org/?fen=${encodeURIComponent(p.fen)}&color=${color}#ai` };
}

function answer(choice) {
  const p = state.current;
  const correct = choice === p.result;
  $("answers").classList.add("locked");
  if (correct) {
    state.streak++;
    state.best = Math.max(state.best, state.streak);
    localStorage.best = state.best;
    if (state.streak % 2 === 0 && state.level < MAX_LEVEL) state.level++;
  } else {
    state.streak = 0;
    if (state.level > 1) state.level--;
  }
  $("verdict").textContent = correct ? "Correct!" : "Not quite.";
  $("verdict").className = correct ? "ok" : "bad";
  const { color, url } = lichessUrl(p);
  $("detail").textContent = `${p.title}: the result is ${p.result === "draw" ? "a draw" : LABEL[p.result]}.`;
  $("lichess").href = url;
  $("lichess").textContent = `Play it on Lichess as ${color === "white" ? "White" : "Black"}`;
  $("feedback").hidden = false;
  updateStatus();
}

document.querySelectorAll("#answers button").forEach(b => b.addEventListener("click", () => answer(b.dataset.answer)));
$("next").addEventListener("click", showPosition);
showPosition();
