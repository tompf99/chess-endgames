// Starting positions taken from community Lichess studies of "100 Endgames You Must Know".
// Only each chapter's start position and title are used (comments are not requested).
// Positions with more than 7 pieces can't be checked against the tablebase and are skipped.
const BOOK_STUDIES = ["B5TPL6BV", "ncRKe8x5"];

async function loadBook() {
  const positions = [], seen = new Set();
  for (const id of BOOK_STUDIES) {
    try {
      const res = await fetch(`https://lichess.org/api/study/${id}.pgn?comments=false&variations=false&clocks=false&orientation=false`);
      if (!res.ok) continue;
      for (const game of (await res.text()).split(/\n(?=\[Event ")/)) {
        const fen = (game.match(/\[FEN "([^"]+)"\]/) || [])[1];
        if (!fen) continue;
        const men = (fen.split(" ")[0].match(/[a-zA-Z]/g) || []).length;
        const key = fen.split(" ").slice(0, 2).join(" ");
        if (men < 3 || men > 7 || seen.has(key)) continue;
        seen.add(key);
        const title = (game.match(/\[ChapterName "([^"]+)"\]/) || game.match(/\[Event "([^"]+)"\]/) || [])[1] || "Book position";
        positions.push({ fen, men, title, study: id });
      }
    } catch (e) { /* book positions are optional */ }
  }
  return positions;
}
