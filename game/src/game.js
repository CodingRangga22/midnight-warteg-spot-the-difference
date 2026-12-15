// Midnight Warteg: game state, input, timer, hints and overlays.
import { SCENES, TOTAL_DIFFS } from "./scenes.js";
import { drawBackground, drawItem } from "./art.js";

const $ = (id) => document.getElementById(id);
const els = {
  a: $("panelA"), b: $("panelB"), left: $("leftCount"), score: $("score"),
  streak: $("streak"), timer: $("timer"), timerFill: $("timerFill"),
  sceneLabel: $("sceneLabel"), sceneName: $("sceneName"), tagB: $("panelBTag"),
  message: $("message"), overlay: $("overlay"), captionFound: $("captionFound"),
  hint: $("hintBtn"), lensBtn: $("lensBtn"), restart: $("restartBtn"), lens: $("lens"),
};

const SCENE_SECONDS = 180;
const state = {
  scene: 0, found: new Set(), score: 0, streak: 0, bestStreak: 0,
  hints: 3, seconds: SCENE_SECONDS, totalSeconds: 0, playing: false,
  paused: false, hintId: null, wrong: null, cursor: { x: 400, y: 280, panel: "b" },
  lensOn: false, finished: false,
};

let audioCtx = null;
function beep(freq, dur = .12, type = "sine", gain = .08) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  find() { beep(880, .12); setTimeout(() => beep(1320, .16), 90); },
  wrong() { beep(180, .2, "square", .05); },
  hint() { beep(660, .14, "triangle"); },
  win() { [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => beep(f, .22), i * 130)); },
};

function scene() { return SCENES[state.scene]; }
function itemById(id) { return scene().items.find((it) => it.id === id); }
function leftCount() { return scene().diffs.length - state.found.size; }
function fmt(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function panelSvg(changed) {
  const sc = scene();
  const altById = new Map(sc.diffs.map((d) => [d.id, d.alt]));
  const items = sc.items.map((it) => {
    if (!changed) return drawItem(it);
    const alt = altById.get(it.id);
    if (!alt) return drawItem(it);
    if (alt.hide) return "";
    return drawItem({ ...it, ...alt });
  }).join("");
  const rings = sc.diffs.filter((d) => state.found.has(d.id)).map((d) => {
    const it = itemById(d.id), r = Math.max(46, 64 * (it.s || 1));
    return `<g class="pop"><circle class="ring" cx="${it.x}" cy="${it.y}" r="${r}"/>
      <circle class="ring-inner" cx="${it.x}" cy="${it.y}" r="${r - 9}"/></g>`;
  }).join("");
  let extra = "";
  if (state.hintId) {
    const it = itemById(state.hintId);
    extra += `<circle class="hint-ring" cx="${it.x}" cy="${it.y}" r="${78 * (it.s || 1)}"/>`;
  }
  if (state.wrong && state.wrong.changed === changed) {
    const { x, y } = state.wrong;
    extra += `<g><line class="wrong-x" x1="${x - 22}" y1="${y - 22}" x2="${x + 22}" y2="${y + 22}"/>
      <line class="wrong-x" x1="${x + 22}" y1="${y - 22}" x2="${x - 22}" y2="${y + 22}"/></g>`;
  }
  const curPanel = state.cursor.panel === "b";
  if (changed === curPanel && state.playing && !state.finished && !state.frozen) {
    extra += `<circle class="cursor-ring" cx="${state.cursor.x}" cy="${state.cursor.y}" r="34"/>
      <line x1="${state.cursor.x - 46}" y1="${state.cursor.y}" x2="${state.cursor.x - 38}" y2="${state.cursor.y}" stroke="#fff" stroke-width="4"/>
      <line x1="${state.cursor.x + 38}" y1="${state.cursor.y}" x2="${state.cursor.x + 46}" y2="${state.cursor.y}" stroke="#fff" stroke-width="4"/>`;
  }
  return `<svg viewBox="0 0 640 560" preserveAspectRatio="xMidYMid slice" role="img"
    aria-label="${changed ? "Changed" : "Original"} picture of ${sc.name}">
    ${drawBackground(sc)}${items}${rings}${extra}</svg>`;
}

function render() {
  const sc = scene();
  els.a.innerHTML = panelSvg(false);
  els.b.innerHTML = panelSvg(true);
  els.left.textContent = leftCount();
  const foundLabels = sc.diffs.filter((d) => state.found.has(d.id)).map((d) => d.label);
  els.captionFound.textContent = foundLabels.length
    ? `Found so far: ${foundLabels.join(", ")} - ${leftCount()} to go in ${sc.name}.`
    : `Found so far: nothing yet - ${leftCount()} changes hide in ${sc.name}.`;
  els.score.textContent = state.score;
  els.streak.textContent = `x${state.streak}`;
  els.timer.textContent = fmt(state.seconds);
  els.timerFill.style.width = `${Math.max(0, state.seconds / SCENE_SECONDS * 100)}%`;
  els.sceneLabel.textContent = `Scene ${state.scene + 1} / ${SCENES.length}`;
  els.sceneName.textContent = sc.name;
  els.tagB.textContent = `SPOT ${sc.diffs.length} CHANGES`;
  els.hint.textContent = `Hint (${state.hints})`;
  els.hint.disabled = state.hints <= 0 || !state.playing;
  els.lensBtn.classList.toggle("on", state.lensOn);
}

function say(text) { els.message.textContent = text; }

function startScene(index, keepScore = true) {
  state.scene = index;
  state.found = new Set();
  state.hints = 3;
  state.seconds = SCENE_SECONDS;
  state.streak = 0;
  state.hintId = null;
  state.wrong = null;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  if (!keepScore) { state.score = 0; state.totalSeconds = 0; state.bestStreak = 0; }
  els.overlay.hidden = true;
  say(`${scene().tagline}. Find ${scene().diffs.length} changes.`);
  render();
}

function showOverlay(html) {
  els.overlay.innerHTML = `<div class="card">${html}</div>`;
  els.overlay.hidden = false;
}

function showIntro() {
  state.playing = false;
  showOverlay(`
    <h1>MIDNIGHT WARTEG</h1>
    <p>Spot what changed in the steam.</p>
    <p><b>${SCENES.length} scene${SCENES.length === 1 ? "" : "s"} - ${TOTAL_DIFFS} differences - magnifier - streaks - hints</b></p>
    <div class="rules">
      1. Compare the two pictures and click every change.<br>
      2. A find scores 100, plus 10 for each streak step.<br>
      3. A wrong click costs 5 seconds. A hint costs 10.<br>
      4. Press M for the magnifier. Arrows and Enter play by keyboard.
    </div>
    <button id="startBtn" type="button">Start the night shift</button>`);
  $("startBtn").addEventListener("click", () => startScene(0, false));
  render();
}

function sceneComplete() {
  state.playing = false;
  const bonus = Math.ceil(state.seconds) * 2;
  state.score += bonus;
  sfx.win();
  const last = state.scene >= SCENES.length - 1;
  if (last) {
    state.finished = true;
    showOverlay(`
      <h2>Shift complete. The warteg sleeps.</h2>
      <div class="big-score">${state.score}</div>
      <p>${TOTAL_DIFFS} differences found across ${SCENES.length} scene${SCENES.length === 1 ? "" : "s"}.</p>
      <p>Best streak x${state.bestStreak} - total time ${fmt(state.totalSeconds)}</p>
      <button id="againBtn" type="button">Play again</button>`);
    $("againBtn").addEventListener("click", () => startScene(0, false));
  } else {
    showOverlay(`
      <h2>${scene().name} cleared</h2>
      <div class="big-score">${state.score}</div>
      <p>Time bonus +${bonus}. Next: ${SCENES[state.scene + 1].name}.</p>
      <button id="nextBtn" type="button">Next scene</button>`);
    $("nextBtn").addEventListener("click", () => startScene(state.scene + 1));
  }
  render();
}

function timeUp() {
  state.playing = false;
  sfx.wrong();
  showOverlay(`
    <h2>The steam won this round</h2>
    <p>${leftCount()} differences were still hiding in ${scene().name}.</p>
    <div class="big-score">${state.score}</div>
    <button id="retryBtn" type="button">Try this scene again</button>`);
  $("retryBtn").addEventListener("click", () => startScene(state.scene));
  render();
}

function pick(x, y, changed) {
  if (!state.playing || state.paused) return;
  const hit = scene().diffs.find((d) => {
    if (state.found.has(d.id)) return false;
    const it = itemById(d.id);
    return Math.hypot(x - it.x, y - it.y) <= Math.max(58, 72 * (it.s || 1));
  });
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 10;
    state.score += gained;
    state.hintId = null;
    state.wrong = null;
    say(`Found: ${hit.label}  +${gained}`);
    sfx.find();
    render();
    if (leftCount() === 0) setTimeout(sceneComplete, 650);
  } else {
    state.streak = 0;
    state.seconds = Math.max(0, state.seconds - 5);
    state.wrong = { x, y, changed };
    say("Not there. Minus 5 seconds.");
    sfx.wrong();
    render();
    setTimeout(() => { state.wrong = null; render(); }, 700);
    if (state.seconds <= 0) timeUp();
  }
}

function panelPoint(event, panelEl) {
  const r = panelEl.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) / r.width * 640,
    y: (event.clientY - r.top) / r.height * 560,
  };
}

for (const [el, changed] of [[els.a, false], [els.b, true]]) {
  el.addEventListener("click", (event) => {
    const p = panelPoint(event, el);
    state.cursor = { ...p, panel: changed ? "b" : "a" };
    pick(p.x, p.y, changed);
  });
  el.addEventListener("mousemove", (event) => {
    if (!state.lensOn) return;
    const p = panelPoint(event, el);
    const stage = $("stage").getBoundingClientRect();
    const zoom = 260;
    const svg = panelSvg(changed).replace('viewBox="0 0 640 560"',
      `viewBox="${p.x - zoom / 2} ${p.y - zoom / 2} ${zoom} ${zoom}"`);
    els.lens.innerHTML = svg;
    els.lens.hidden = false;
    els.lens.style.left = `${event.clientX - stage.left - 115}px`;
    els.lens.style.top = `${event.clientY - stage.top - 115}px`;
  });
  el.addEventListener("mouseleave", () => { els.lens.hidden = true; });
}

function useHint() {
  if (!state.playing || state.paused || state.hints <= 0) return;
  const rest = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!rest.length) return;
  state.hints -= 1;
  state.seconds = Math.max(0, state.seconds - 10);
  state.hintId = rest[0].id;
  say("Hint: look inside the blue ring. Minus 10 seconds.");
  sfx.hint();
  render();
  setTimeout(() => { state.hintId = null; render(); }, 2200);
  if (state.seconds <= 0) timeUp();
}

els.hint.addEventListener("click", useHint);
els.lensBtn.addEventListener("click", () => {
  state.lensOn = !state.lensOn;
  els.lens.hidden = true;
  say(state.lensOn ? "Magnifier on. Move over a picture." : "Magnifier off.");
  render();
});
els.restart.addEventListener("click", () => startScene(state.scene));

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 56 : 28;
  if (key === "arrowleft") state.cursor.x = Math.max(20, state.cursor.x - step);
  else if (key === "arrowright") state.cursor.x = Math.min(620, state.cursor.x + step);
  else if (key === "arrowup") state.cursor.y = Math.max(20, state.cursor.y - step);
  else if (key === "arrowdown") state.cursor.y = Math.min(540, state.cursor.y + step);
  else if (key === "tab") { state.cursor.panel = state.cursor.panel === "b" ? "a" : "b"; event.preventDefault(); }
  else if (key === "enter" || key === " ") { pick(state.cursor.x, state.cursor.y, state.cursor.panel === "b"); event.preventDefault(); return; }
  else if (key === "h") { useHint(); return; }
  else if (key === "m") { els.lensBtn.click(); return; }
  else if (key === "r") { startScene(state.scene); return; }
  else if (key === "p") {
    if (!state.playing) return;
    state.paused = !state.paused;
    if (state.paused) showOverlay(`<h2>Paused</h2><p>The steam waits for you.</p>
      <button id="resumeBtn" type="button">Resume</button>`);
    else els.overlay.hidden = true;
    const btn = $("resumeBtn");
    if (btn) btn.addEventListener("click", () => { state.paused = false; els.overlay.hidden = true; });
    return;
  } else return;
  event.preventDefault();
  render();
});

setInterval(() => {
  if (!state.playing || state.paused || state.frozen) return;
  state.seconds -= 1;
  state.totalSeconds += 1;
  if (state.seconds <= 0) { state.seconds = 0; render(); timeUp(); return; }
  render();
}, 1000);

// Screenshot states: deterministic renders of real gameplay for the dossier.
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot === "cover" || shot === "scene") {
  const index = Math.min(SCENES.length - 1, Number(params.get("i") || 0));
  startScene(index, false);
  const n = Number(params.get("found") || 3);
  scene().diffs.slice(0, n).forEach((d) => state.found.add(d.id));
  state.score = n * 100 + 30;
  state.streak = n;
  state.bestStreak = n;
  state.seconds = 161;
  state.frozen = true;
  const nextDiff = scene().diffs[n];
  const nextItem = nextDiff && scene().items.find((it) => it.id === nextDiff.id);
  state.cursor = nextItem ? { x: nextItem.x, y: nextItem.y, panel: "b" } : { x: 320, y: 280, panel: "b" };
  const last = scene().diffs[n - 1];
  if (last) say(`Found: ${last.label}  +120`);
  if (params.get("lens") === "1") state.lensOn = true;
  render();
} else if (shot === "win") {
  startScene(SCENES.length - 1, false);
  scene().diffs.forEach((d) => state.found.add(d.id));
  state.score = 6840;
  state.bestStreak = 8;
  state.totalSeconds = 754;
  state.seconds = 74;
  sceneComplete();
} else {
  showIntro();
}
