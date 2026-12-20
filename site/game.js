// Calm Dots — a gentle matching game.
// Tap the dots on the board to change their colour until they match the small pattern at the top.

const COLOURS = [
  { name: "pink",     css: "var(--c1)" },
  { name: "blue",     css: "var(--c2)" },
  { name: "green",    css: "var(--c3)" },
  { name: "yellow",   css: "var(--c4)" },
  { name: "lavender", css: "var(--c5)" },
];
const DOT_STEPS = [4, 6, 9, 12];          // how many dots, as the levels go up
const COLUMNS = { 4: 2, 6: 3, 9: 3, 12: 4 };
const ROUNDS_PER_LEVEL = 3;
const BREATH_SECONDS = 8;                 // 4 in, 4 out
const BREATHS = 3;
const SAVE_KEY = "calmDots";

// Every level adds one small thing, in turn: more dots, then more colours, then gentle movement.
function levelSettings(level) {
  const moreDots = Math.floor((level + 1) / 3);   // level 2, 5, 8 ...
  const moreColours = Math.floor(level / 3);      // level 3, 6, 9 ...
  const movement = Math.floor((level - 1) / 3);   // level 4, 7 ...
  return {
    dots: DOT_STEPS[Math.min(moreDots, DOT_STEPS.length - 1)],
    colours: Math.min(2 + moreColours, COLOURS.length),
    movement: Math.min(movement, 2),              // 0 = still, 1 = gentle, 2 = a little more
  };
}

// ---- Saved progress (kept in this browser with localStorage) ----
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved && saved.level >= 1) return saved;
  } catch (e) { /* ignore broken saves */ }
  return { level: 1, round: 1, score: 0, best: 0 };
}
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* private mode etc. */ }
}

const state = load();
let target = [];   // colour number for each target dot
let board = [];    // colour number for each board dot (-1 = empty)
let locked = false;

const $ = (id) => document.getElementById(id);
const boardEl = $("board");
const targetEl = $("target");
const messageEl = $("message");

function randomInt(n) { return Math.floor(Math.random() * n); }

function makeTarget(dots, colours) {
  let pattern;
  do {
    pattern = Array.from({ length: dots }, () => randomInt(colours));
  } while (new Set(pattern).size < Math.min(2, colours)); // always use at least two colours
  return pattern;
}

function updateHeader() {
  $("level").textContent = "Level " + state.level;
  $("score").textContent = state.score;
  $("best").textContent = state.best;
  const pips = $("pips");
  pips.innerHTML = "";
  for (let i = 1; i <= ROUNDS_PER_LEVEL; i++) {
    const pip = document.createElement("span");
    pip.className = "pip" + (i < state.round ? " done" : "");
    pips.appendChild(pip);
  }
  pips.setAttribute("aria-label", `Round ${state.round} of ${ROUNDS_PER_LEVEL}`);
}

function describeDot(i, colour) {
  return `Dot ${i + 1}: ${colour < 0 ? "empty" : COLOURS[colour].name}`;
}

function paintDot(button, i) {
  const colour = board[i];
  button.classList.toggle("empty", colour < 0);
  button.style.backgroundColor = colour < 0 ? "" : COLOURS[colour].css;
  button.setAttribute("aria-label", describeDot(i, colour));
}

function newRound() {
  const s = levelSettings(state.level);
  target = makeTarget(s.dots, s.colours);
  board = Array(s.dots).fill(-1);
  locked = false;

  const cols = COLUMNS[s.dots];
  targetEl.style.setProperty("--cols", cols);
  boardEl.style.setProperty("--cols", cols);
  boardEl.dataset.count = s.dots;
  boardEl.className = "grid board" + (s.movement ? " moving" : "") + (s.movement > 1 ? " more" : "");

  // The small target pattern
  targetEl.innerHTML = "";
  target.forEach((colour) => {
    const mini = document.createElement("span");
    mini.className = "mini";
    mini.style.backgroundColor = COLOURS[colour].css;
    targetEl.appendChild(mini);
  });
  targetEl.setAttribute("aria-label", "Target pattern: " + target.map((c) => COLOURS[c].name).join(", "));

  // The board of big tappable dots
  boardEl.innerHTML = "";
  board.forEach((_, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "dot";
    button.style.setProperty("--delay", (-Math.random() * 6).toFixed(2) + "s");
    button.style.setProperty("--dur", (5 + Math.random() * 3).toFixed(2) + "s");
    paintDot(button, i);
    button.addEventListener("click", () => tapDot(i, button));
    boardEl.appendChild(button);
  });

  messageEl.textContent = "Tap a dot to change its colour.";
  updateHeader();
}

function tapDot(i, button) {
  if (locked) return;
  const colours = levelSettings(state.level).colours;
  board[i] = (board[i] + 1) % colours; // empty (-1) becomes the first colour, then it cycles
  paintDot(button, i);
  if (board.every((c, j) => c === target[j])) roundComplete();
}

function roundComplete() {
  locked = true;
  state.score += board.length;
  state.best = Math.max(state.best, state.score);
  state.round += 1;
  const levelUp = state.round > ROUNDS_PER_LEVEL;
  if (levelUp) { state.round = 1; state.level += 1; }
  save();

  const kind = ["Lovely.", "Beautiful.", "Nicely done.", "Just right."][randomInt(4)];
  messageEl.textContent = kind + " +" + board.length;
  $("score").textContent = state.score;
  $("best").textContent = state.best;
  boardEl.classList.add("celebrate");

  setTimeout(() => {
    boardEl.classList.remove("celebrate");
    if (levelUp) showBreathe(newRound);
    else newRound();
  }, 1400);
}

// ---- The Breathe screen: one dot slowly grows and shrinks for 3 breaths ----
function showBreathe(done) {
  const screen = $("breathe");
  const word = $("breathe-word");
  const count = $("breathe-count");
  $("breathe-level").textContent = "Level " + state.level;
  screen.hidden = false;
  // restart the animation cleanly
  screen.classList.remove("running");
  void screen.offsetWidth;
  screen.classList.add("running");

  const half = (BREATH_SECONDS / 2) * 1000;
  let step = 0; // each step is half a breath
  const tick = () => {
    if (step >= BREATHS * 2) {
      screen.classList.remove("running");
      screen.hidden = true;
      done();
      return;
    }
    word.textContent = step % 2 === 0 ? "Breathe in" : "Breathe out";
    count.textContent = `Breath ${Math.floor(step / 2) + 1} of ${BREATHS}`;
    step += 1;
    setTimeout(tick, half);
  };
  tick();
}

$("restart").addEventListener("click", () => {
  if (!confirm("Start again from Level 1? Your best score is kept.")) return;
  state.level = 1;
  state.round = 1;
  state.score = 0;
  save();
  newRound();
});

newRound();
