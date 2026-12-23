const MAX_LEVEL = Math.max(...GENERATORS.map(g => g.level));
const VALUE = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
const GLYPH = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const $ = id => document.getElementById(id);
const state = { level: 1, streak: 0, best: +(localStorage.best || 0), lastGenerator: null, book: [], current: null, token: 0 };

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

// Per position type: attempts, correct, current run; mastered types (5 in a row) rest for 100 cards.
const MASTER_RUN = 5, REST_CARDS = 100;
const stats = JSON.parse(localStorage.stats || '{"cards":0,"types":{}}');
const typeKey = p => (p.id === "book" ? "book:" + p.concept : p.id);
const resting = key => { const t = stats.types[key]; return !!t && t.run >= MASTER_RUN && stats.cards < t.hideUntil; };
function recordAttempt(p, correct, ms) {
  stats.cards++;
  const t = stats.types[typeKey(p)] ||= { attempts: 0, correct: 0, run: 0, hideUntil: 0, totalMs: 0 };
  t.attempts++;
  t.totalMs = (t.totalMs || 0) + ms;
  if (correct) { t.correct++; t.run++; } else t.run = 0;
  if (t.run >= MASTER_RUN) t.hideUntil = stats.cards + REST_CARDS;
  localStorage.stats = JSON.stringify(stats);
  return t;
}

function pickGenerator() {
  // Mostly the current level, but often revisit easier ideas.
  const easier = state.level > 1 && Math.random() < 0.4;
  const active = GENERATORS.filter(g => !resting(g.id));
  let pool = active.filter(g => (easier ? g.level < state.level : g.level === state.level));
  if (!pool.length) pool = active.length ? active : GENERATORS;
  if (pool.length > 1) pool = pool.filter(g => g.id !== state.lastGenerator);
  return pool[Math.floor(Math.random() * pool.length)];
}

// Only trust explicit numbering such as "12." or "#12" at the start of a chapter title.
function bookEnding(title) {
  const m = title.match(/^\s*#?(\d{1,3})\b(?!\s*[-\/]\s*\d)/);
  return m && ENDINGS[+m[1]] ? +m[1] : undefined;
}

// Generate a position from a rule, then ask the tablebase for the true result.
async function newBookPosition() {
  const easier = state.level > 1 && Math.random() < 0.4;
  const levelOf = p => Math.min(5, Math.max(1, p.men - 2)); // fewer pieces = easier
  let pool = state.book.filter(p => !resting("book:" + p.title) && (easier ? levelOf(p) < state.level : levelOf(p) <= state.level));
  for (let attempt = 0; attempt < 6 && pool.length; attempt++) {
    const entry = pool[Math.floor(Math.random() * pool.length)];
    pool = pool.filter(p => p !== entry);
    const result = await Chess.tablebaseResult(entry.fen);
    if (!result) continue;
    const { board, stm } = Chess.fromFen(entry.fen);
    return { board, stm, fen: entry.fen, result, concept: entry.title, id: "book", ending: bookEnding(entry.title),
      note: "Starting position from a Lichess study of the book 100 Endgames You Must Know." };
  }
  return null;
}

async function newPosition() {
  if (state.book.length && Math.random() < 0.5) {
    const book = await newBookPosition();
    if (book) return book;
  }
  const generator = pickGenerator();
  for (let attempt = 0; attempt < 8; attempt++) {
    const pos = generatePosition(generator);
    const result = await Chess.tablebaseResult(pos.fen);
    if (result) { state.lastGenerator = generator.id; return { ...pos, result }; }
  }
  throw new Error("No clear-cut position found");
}

async function showPosition() {
  const token = ++state.token;
  $("answers").hidden = false;
  $("answers").classList.add("locked");
  $("feedback").hidden = true;
  $("turn").textContent = "Generating position…";
  updateStatus();
  try {
    const pos = await newPosition();
    if (token !== state.token) return;
    state.current = pos;
    state.shownAt = performance.now();
    renderBoard(pos.fen);
    $("turn").textContent = `${pos.stm === "w" ? "White" : "Black"} to move`;
    $("answers").classList.remove("locked");
  } catch (e) {
    if (token !== state.token) return;
    $("turn").textContent = "Couldn't reach the Lichess tablebase. ";
    const retry = document.createElement("button");
    retry.textContent = "Retry";
    retry.onclick = showPosition;
    $("turn").appendChild(retry);
  }
}

function updateStatus() {
  $("level").textContent = state.level;
  $("streak").textContent = state.streak;
  $("best").textContent = state.best;
}

// For a draw the user plays the side with less material (the defender).
function weakerSide(board, stm) {
  let diff = 0;
  for (const p of board) if (p) diff += (p === p.toUpperCase() ? 1 : -1) * VALUE[p.toUpperCase()];
  if (diff === 0) return stm === "w" ? "black" : "white";
  return diff > 0 ? "black" : "white";
}

const LABEL = { white: "White wins", black: "Black wins", draw: "a draw" };
function lichessUrl(p) {
  const color = p.result === "draw" ? weakerSide(p.board, p.stm) : p.result;
  return { color, url: `https://lichess.org/?fen=${encodeURIComponent(p.fen)}&color=${color}#ai` };
}

function answer(choice) {
  const p = state.current;
  const correct = choice === p.result;
  $("answers").hidden = true;
  if (correct) {
    state.streak++;
    state.best = Math.max(state.best, state.streak);
    localStorage.best = state.best;
    if (state.streak % 2 === 0 && state.level < MAX_LEVEL) state.level++;
  } else {
    state.streak = 0;
    if (state.level > 1) state.level--;
  }
  const ms = Math.round(performance.now() - state.shownAt);
  const t = recordAttempt(p, correct, ms);
  $("verdict").textContent = correct ? "Correct!" : "Not quite.";
  $("verdict").className = correct ? "ok" : "bad";
  const { color, url } = lichessUrl(p);
  const holds = !p.expect || (p.expect === "draw") === (p.result === "draw");
  const tag = p.ending && holds ? `Ending #${p.ending}, ${ENDINGS[p.ending]}` : p.concept;
  const why = holds ? p.note : "The usual rule of thumb for this idea doesn't decide it here: the exact placement of the pieces matters.";
  $("detail").textContent = `${tag}: ${p.result === "draw" ? "a draw" : LABEL[p.result]} (Lichess tablebase). ${why} [This type: ${t.correct}/${t.attempts} correct, ${t.run} in a row, this answer ${(ms / 1000).toFixed(1)}s, average ${(t.totalMs / t.attempts / 1000).toFixed(1)}s${t.run >= MASTER_RUN ? ", resting for 100 cards" : ""}]`;
  $("lichess").href = url;
  $("lichess").textContent = `Play as ${color === "white" ? "White" : "Black"}`;
  $("feedback").hidden = false;
  updateStatus();
}

document.querySelectorAll("#answers button").forEach(b => b.addEventListener("click", () => answer(b.dataset.answer)));
$("next").addEventListener("click", showPosition);
showPosition();
loadBook().then(book => { state.book = book; });
