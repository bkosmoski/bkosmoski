// ----- Tabs -----
const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.panel');
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(t => t.classList.toggle('active', t === tab));
  panels.forEach(p => p.classList.toggle('active', p.id === tab.dataset.target));
}));

// ----- Fun facts (edit the list to add more) -----
const facts = [
  'Fun Fact #1: My favorite drink is matcha',
  'Fun Fact #2: I love reading books!',
  'Fun Fact #3: I love cybersecurity',
  'Fun Fact #4: I LOVE PENN STATE!!!',
  'Stay tuned for more fun facts <3'
];
let factIndex = 0;
document.getElementById('fact-btn').addEventListener('click', () => {
  document.getElementById('fact-text').textContent = facts[factIndex];
  factIndex = (factIndex + 1) % facts.length;
});

// ----- Block blast -----
const N = 8;
const SHAPES = [
  [[1]], [[1,1]], [[1,1,1]], [[1],[1]], [[1],[1],[1]],
  [[1,1],[1,1]], [[1,1,1],[1,1,1],[1,1,1]],
  [[1,0],[1,1]], [[0,1],[1,1]], [[1,1],[1,0]], [[1,1],[0,1]],
  [[1,1,1],[1,0,0]], [[1,1,1],[0,0,1]], [[1,1,1,1]]
];
const boardEl = document.getElementById('board');
const piecesEl = document.getElementById('pieces');
const scoreEl = document.getElementById('score');
const msgEl = document.getElementById('game-msg');
let grid, pieces, selected, score;

function newGame() {
  grid = Array.from({length: N}, () => Array(N).fill(0));
  score = 0; selected = null; msgEl.textContent = '';
  boardEl.innerHTML = '';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const b = document.createElement('button');
    b.className = 'cell'; b.dataset.r = r; b.dataset.c = c;
    b.setAttribute('aria-label', `Row ${r+1}, column ${c+1}`);
    b.addEventListener('click', () => place(r, c));
    b.addEventListener('mouseenter', () => preview(r, c));
    b.addEventListener('mouseleave', clearPreview);
    boardEl.appendChild(b);
  }
  deal(); draw();
}
function deal() {
  pieces = Array.from({length: 3}, () => ({shape: SHAPES[Math.floor(Math.random()*SHAPES.length)], used: false}));
  selected = null; drawPieces();
}
function fits(shape, r, c) {
  return shape.every((row, i) => row.every((v, j) =>
    !v || (r+i < N && c+j < N && !grid[r+i][c+j])));
}
function canPlaceAnywhere(shape) {
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(shape, r, c)) return true;
  return false;
}
function place(r, c) {
  if (selected === null) { msgEl.textContent = 'Pick a piece first.'; return; }
  const p = pieces[selected];
  if (!fits(p.shape, r, c)) { msgEl.textContent = "That piece doesn't fit there."; return; }
  msgEl.textContent = '';
  p.shape.forEach((row, i) => row.forEach((v, j) => { if (v) { grid[r+i][c+j] = 1; score++; } }));
  p.used = true; selected = null;
  clearLines();
  if (pieces.every(x => x.used)) deal();
  draw();
  const left = pieces.filter(x => !x.used);
  if (left.length && !left.some(x => canPlaceAnywhere(x.shape))) {
    msgEl.textContent = `Game over! Final score: ${score}. Press New game to play again.`;
  }
}
function clearLines() {
  const rows = [], cols = [];
  for (let i = 0; i < N; i++) {
    if (grid[i].every(v => v)) rows.push(i);
    if (grid.every(row => row[i])) cols.push(i);
  }
  rows.forEach(r => grid[r].fill(0));
  cols.forEach(c => grid.forEach(row => row[c] = 0));
  const n = rows.length + cols.length;
  if (n) { score += n * 10; msgEl.textContent = n > 1 ? `Combo! ${n} lines cleared!` : 'Line cleared!'; }
}
function preview(r, c) {
  clearPreview();
  if (selected === null) return;
  const s = pieces[selected].shape, ok = fits(s, r, c);
  s.forEach((row, i) => row.forEach((v, j) => {
    const cell = boardEl.children[(r+i)*N + (c+j)];
    if (v && r+i < N && c+j < N && cell) cell.classList.add(ok ? 'preview' : 'bad');
  }));
}
function clearPreview() {
  boardEl.querySelectorAll('.preview,.bad').forEach(e => e.classList.remove('preview','bad'));
}
function draw() {
  [...boardEl.children].forEach((cell, k) => cell.classList.toggle('on', !!grid[Math.floor(k/N)][k%N]));
  scoreEl.textContent = score;
  drawPieces();
}
function drawPieces() {
  piecesEl.innerHTML = '';
  pieces.forEach((p, idx) => {
    const el = document.createElement('button');
    el.className = 'piece' + (p.used ? ' used' : '') + (selected === idx ? ' sel' : '');
    el.setAttribute('aria-label', `Piece ${idx+1}`);
    el.style.gridTemplateColumns = `repeat(${p.shape[0].length}, 14px)`;
    p.shape.forEach(row => row.forEach(v => {
      const d = document.createElement('div');
      d.className = 'pc' + (v ? ' f' : '');
      el.appendChild(d);
    }));
    el.addEventListener('click', () => { selected = idx; msgEl.textContent = ''; drawPieces(); });
    piecesEl.appendChild(el);
  });
}
document.getElementById('restart').addEventListener('click', newGame);
newGame();

// ----- Resume pop-up -----
const modal = document.getElementById('resume-modal');
function openResume(){ modal.hidden = false; document.body.style.overflow = 'hidden'; }
function closeResume(){ modal.hidden = true; document.body.style.overflow = ''; }
document.getElementById('resume-open').addEventListener('click', openResume);
document.getElementById('resume-thumb').addEventListener('click', openResume);
document.getElementById('resume-close').addEventListener('click', closeResume);
modal.addEventListener('click', e => { if (e.target === modal) closeResume(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeResume(); });
