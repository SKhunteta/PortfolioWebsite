import { U, paintWorld } from "./scenery.js";
import {
  demon,
  endingLength,
  homecoming,
  ink,
  introLength,
  kitty,
  opening,
  pale,
  runner,
} from "./characters.js";
import {
  approach,
  legName,
  locate,
  mapView,
  milesOut,
  total,
} from "./route.js";
import {
  $,
  G,
  H,
  PI,
  PX,
  W,
  abs,
  at,
  clamp,
  cos,
  ctx,
  disk,
  flakes,
  glow,
  icon,
  icons,
  label,
  max,
  min,
  poly,
  rect,
  resize,
  round,
  seed,
  sin,
  sparkle,
} from "./art.js";

const TAU = 2 * PI;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = () => matchMedia("(pointer:coarse)").matches || innerWidth < 700;
const get = (k, f) => {
  try {
    return localStorage.getItem("glrun." + k) ?? f;
  } catch {
    return f;
  }
};
const set = (k, v) => {
  try {
    localStorage.setItem("glrun." + k, v);
  } catch {
    /* Storage and audio are optional. */
  }
};
let audio = null,
  sound = get("sound", "on") === "on",
  best = +get("winterBest", 0),
  beat = 0,
  beatTime = 0;
function resumeSound() {
  if (!sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
  } catch {
    /* Storage and audio are optional. */
  }
}
function tone(freq, len, volume, wave = "sine", end = 0, offset = 0) {
  if (!sound || !audio || audio.state !== "running") return;
  let o = audio.createOscillator(),
    v = audio.createGain(),
    time = audio.currentTime + offset;
  o.type = wave;
  o.frequency.setValueAtTime(freq, time);
  if (end) o.frequency.exponentialRampToValueAtTime(end, time + len);
  v.gain.setValueAtTime(0.0001, time);
  v.gain.linearRampToValueAtTime(volume, time + 0.009);
  v.gain.exponentialRampToValueAtTime(0.0001, time + len);
  o.connect(v);
  v.connect(audio.destination);
  o.start(time);
  o.stop(time + len + 0.01);
}
// The introduction and the standalone short share a score and timing sheet.
function scoreSheet() {
  const notes = [],
    hz = (n) => 440 * 2 ** ((n - 69) / 12);
  function key(time, n, d = 0.68, v = 0.05, wave = "sine", end = 0) {
    notes.push([time, hz(n), d, v, wave, end ? hz(end) : 0]);
  }
  function bell(t, n, v = 0.065) {
    key(t, n, 0.72, v);
    key(t, n + 12, 0.37, v * 0.41);
    key(t + 0.004, n + 19, 0.17, v * 0.23);
  }
  const chords = [
    [50, 57, 66, 69],
    [55, 59, 62, 71],
    [52, 59, 67, 71],
    [45, 52, 61, 69],
    [50, 57, 66, 69],
    [47, 54, 62, 66],
    [55, 59, 62, 71],
    [45, 52, 64, 69],
    [50, 57, 62, 66],
  ];
  const melody = [
    [78, 0, 78, 0, 78, 0, 76, 74],
    [79, 78, 76, 0, 74, 0, 0, 0],
    [76, 0, 79, 0, 83, 0, 81, 79],
    [76, 0, 73, 0, 69, 0, 0, 0],
    [78, 76, 74, 0, 81, 0, 78, 0],
    [74, 0, 78, 81, 83, 0, 81, 0],
    [79, 0, 83, 0, 86, 0, 83, 81],
    [76, 78, 79, 76, 81, 0, 85, 0],
    [86, 0, 81, 0, 78, 0, 74, 0],
  ];
  chords.forEach((ch, i) => {
    let a = 0.14 + i * 2.1;
    for (let j = 0; j < 8; j++) {
      let t = a + j * 0.2625,
        n = melody[i][j];
      if (n) bell(t, n, 0.05 + (j % 4 ? 0 : 0.016));
      key(t, ch[[0, 2, 1, 3, 1, 2, 3, 2][j]], 0.53, 0.035, "triangle");
      if (j % 4 === 0) key(t, ch[j / 4] - 12, 0.92, 0.09, "triangle");
      if (j % 2 === 1)
        for (let k = 0; k < 4; k++)
          key(t + k * 0.013, 101 + k * 3, 0.088, 0.005);
    }
  });
  for (let t of [2.33, 3.71]) {
    key(t, 56, 0.29, 0.071, "triangle", 88);
    key(t + 0.24, 74, 0.19, 0.039, "sine", 43);
  }
  for (let t of [5.72, 6.12, 9.45, 11.72, 14.23]) {
    key(t, 64, 0.11, 0.1, "sine", 39);
    key(t + 0.032, 81, 0.15, 0.023, "sine", 71);
  }
  for (let t of [11.86, 14.34, 16.84])
    for (let j = 0; j < 6; j++)
      bell(t + j * 0.115, [74, 78, 81, 86, 90, 93][j], 0.032);
  for (let j = 0; j < 3; j++)
    key(18.99 + j * 0.048, [62, 69, 78][j], 0.58, 0.056);
  return notes.sort((a, b) => a[0] - b[0]);
}
function listNotes() {
  const notes = [];
  for (let [i, n] of [
    62, 69, 74, 78, 74, 69, 62, 69, 74, 78, 74, 69, 71, 0, 75, 0, 79, 0, 0, 0,
  ].entries()) {
    if (n)
      notes.push([
        0.14 + i * 0.22,
        440 * 2 ** ((n - 69) / 12),
        0.6,
        i % 6 ? 0.052 : 0.075,
        "triangle",
        0,
      ]);
  }
  for (let i = 0; i < 2; i++) {
    notes.push(
      [0.27 + i * 1.35, 760, 0.16, 0.034, "sine", 420],
      [1 + i * 1.35, 590, 0.14, 0.028, "sine", 370],
    );
  }
  notes.push(
    [2.78, 626, 0.25, 0.04, "sine", 970],
    [3.25, 940, 0.8, 0.04, "sine", 1254],
  );
  return notes.sort((a, b) => a[0] - b[0]);
}
const bells = [
  ...listNotes(),
  ...scoreSheet().map(([t, ...rest]) => [t + 4.6, ...rest]),
];
const lullaby = [
  57, 64, 69, 73, 76, 0, 73, 69, 62, 66, 69, 73, 74, 0, 69, 66, 55, 62, 67, 71,
  74, 0, 71, 67, 57, 64, 69, 73, 76, 0, 73, 69, 62, 66, 69, 74, 78, 76, 74, 69,
  62, 0, 69, 0, 74, 0, 0, 0,
].flatMap((n, i) =>
  n
    ? [[0.08 + i * 0.328, 440 * 2 ** ((n - 69) / 12), 1.04, 0.035, "sine", 0]]
    : [],
);
function music(dt) {
  beatTime -= dt;
  if (beatTime > 0) return;
  const pulse = state.mode === "fight" ? 0.155 : 0.225;
  beatTime += pulse;
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const root = [50, 55, 52, 45, 50, 47, 55, 45][Math.floor(beat / 8) % 8];
  const m = [
    78, 0, 78, 0, 78, 0, 0, 0, 78, 0, 78, 0, 78, 0, 0, 0, 78, 0, 81, 0, 74, 0,
    76, 0, 78, 0, 0, 0, 0, 0, 0, 0, 79, 0, 79, 0, 79, 79, 79, 0, 79, 78, 78, 78,
    78, 0, 0, 0, 78, 76, 76, 78, 76, 0, 81, 0, 74, 0, 0, 0, 0, 0, 0, 0,
  ];
  if (beat % 128 < 64 && m[beat % 64]) {
    let n = hz(m[beat % 64]);
    tone(n, 0.43, 0.027);
    tone(n * 2, 0.18, 0.009);
  }
  if (beat % 4 === 0) tone(hz(root - 12), 0.5, 0.043, "triangle");
  tone(
    hz(root + [0, 7, 12, 19, 7, 12, 19, 12][beat % 8]),
    0.27,
    0.022,
    "triangle",
  );
  if (beat % 2 === 1) tone(2470, 0.09, 0.006, "sine", 1800);
  beat++;
}
function chime(s = 1) {
  [392, 523, 659, 784].forEach((n, i) =>
    tone(n * s, 0.31, 0.058, "triangle", 0, i * 0.074),
  );
}
function audioUI() {
  $("audio").innerHTML = icon(sound ? "sound" : "mute");
  $("audio").setAttribute("aria-label", sound ? "Mute sound" : "Enable sound");
  $("audio").title = (sound ? "Mute sound" : "Enable sound") + " (S)";
}
function toggleSound() {
  sound = !sound;
  set("sound", sound ? "on" : "off");
  audioUI();
  if (sound) {
    resumeSound();
    tone(660, 0.2, 0.045);
  } else audio?.suspend();
}
audioUI();
let state = null,
  modal = "",
  lastFocus = null,
  padFire = false,
  keyFire = false,
  queueJump = 0;
const fresh = () => ({
  mode: "run",
  panther: 0,
  perfect: 0,
  longest: 0,
  badges: [],
  note: 0,
  distance: 0,
  time: 0,
  phase: 0,
  walk: 0,
  leg: 1,
  score: 0,
  stars: 0,
  hp: 5,
  chain: 0,
  kills: 0,
  shield: false,
  cats: [0.34, 1.85],
  flash: [0, 0],
  playerY: 0,
  velocity: 0,
  invul: 0,
  cool: 0,
  recoil: 0,
  shake: 0,
  summon: 1.4,
  hazard: 13,
  loot: 4.4,
  wave: 0,
  group: 0,
  catKills: 0,
  shots: [],
  enemies: [],
  particles: [],
  pickups: [],
  notice: "",
  noticeTime: 0,
  boss: null,
  check: { distance: 0, score: 0, kills: 0, stars: 0, catKills: 0 },
  rng: seed(256),
});
const pos = (s) => s.distance;
function resizeGame() {
  let gap = W - PX,
    gy = G,
    oldPX = PX;
  resize();
  if (!state) return;
  let s = state;
  for (let ob of [...s.enemies, ...s.pickups, ...s.shots]) {
    ob.x = PX + ((ob.x - oldPX) * (W - PX)) / gap;
    if (ob.vx) ob.vx *= (W - PX) / gap;
    ob.y += G - gy;
  }
  s.particles = [];
  draw(s);
}
resize();
window.addEventListener("resize", resizeGame);
function showBest() {
  $("best").hidden = !(best > 0);
  $("best").innerHTML = icon("star") + " BEST " + String(best).padStart(6, "0");
}
showBest();
function hint(s, text, dur = 2) {
  s.notice = text;
  s.noticeTime = dur;
}
function start(retry = false) {
  resumeSound();
  closePanel();
  const check = retry ? state.check : null;
  let s = (state = fresh());
  if (check) {
    Object.assign(s, check);
    s.check = check;
    s.badges = (check.badges || []).slice();
    s.walk = pos(s) * U * 1.45;
    s.hazard = 7;
    s.invul = 2;
    hint(s, "Back in the fight!", 1.6);
  } else {
    s.mode = "intro";
  }
  $("intro").hidden = true;
  $("pause").hidden = false;
  $("start").blur();
  refresh(s);
  draw(s);
}
function title() {
  closePanel();
  state = null;
  $("intro").hidden = false;
  $("hud").hidden = true;
  $("skip").hidden = true;
  $("pause").hidden = true;
  showBest();
}
function release() {
  for (const reset of padResets) reset();
  padFire = false;
  keyFire = false;
  queueJump = 0;
  $("fire").classList.remove("down");
  $("jump").classList.remove("down");
}
function burst(s, x, y, color, n = 12, power = 76) {
  for (let j = 0; j < n; j++) {
    let a = Math.random() * TAU,
      v = Math.random() * power;
    s.particles.push({
      x,
      y,
      vx: cos(a) * v,
      vy: sin(a) * v - 18,
      life: 0.25 + Math.random() * 0.35,
      color,
      r: 1 + Math.random() * 2,
    });
  }
}
function pop(s, x, y, text, color) {
  s.particles.push({ x, y, vx: 0, vy: -29, life: 0.8, text, color });
}
function soundHit() {
  tone(150, 0.18, 0.045, "sawtooth", 45);
}
function wound(s) {
  if (s.panther > 0 || s.invul > 0 || s.mode === "lost") return;
  if (s.shield) {
    s.shield = false;
    burst(s, PX, G - 34 - s.playerY, pale, 32, 108);
    s.invul = 1.25;
    hint(s, "Alelo blocked a hit!", 1.1);
    chime(1.2);
    return;
  }
  s.hp--;
  s.shake = 0.26;
  s.invul = 1.55;
  s.chain = 0;
  burst(s, PX, G - 35 - s.playerY, "#ff557e", 13);
  soundHit();
  if (!s.hp) {
    s.mode = "lost";
    release();
    panel("lost");
  }
}
function combo(s) {
  return min(4, 1 + Math.floor(s.chain / 5));
}
function award(s, value) {
  s.score += value * combo(s);
}
function strike(s, target, cat, power) {
  if (target.dead) return;
  target.hit = 0.085;
  target.hp -= power;
  if (target.hp > 0) {
    burst(s, target.x, target.y, "#ffe785", 4, 44);
    tone(190, 0.04, 0.01, "triangle", 120);
    return;
  }
  target.dead = true;
  s.kills++;
  if (cat) s.catKills++;
  s.chain++;
  s.longest = max(s.chain, s.longest);
  if (s.chain === 10 || s.chain === 25 || s.chain === 50)
    badge(s, s.chain + " in a row", 250);
  let amount = target.kind >= 3 ? 1000 : target.kind === 2 ? 200 : 100;
  award(s, amount);
  burst(
    s,
    target.x,
    target.y,
    target.kind >= 3 ? "#ff9854" : "#d989ff",
    target.kind >= 3 ? 55 : 20,
    106,
  );
  burst(s, target.x, target.y, "#fff1ae", 8, 53);
  pop(
    s,
    target.x,
    target.y - 14,
    "+" + amount * combo(s),
    cat ? "#ffaaff" : "#ffea8a",
  );
  tone(466, 0.14, 0.024, "square", 117);
  if (target.kind >= 3) {
    s.shake = 0.19;
    s.boss = null;
    s.enemies = [];
    s.shots = [];
    s.phase = 0;
    chime();
    if (s.leg === 1) {
      s.mode = "turn";
      s.panther = 0;
      s.hp = 5;
      s.playerY = 0;
      s.velocity = 0;
      hint(s, "East Beach clear!   ·   Hearts restored", 2.5);
      s.pickups = [];
    } else {
      s.mode = "finish";
      s.panther = 0;
      s.pickups = [];
      s.velocity = 0;
      s.playerY = 0;
      s.distance = total;
      hint(s, "Back at Northgate Station!", 1.8);
    }
  }
}
function shot(s, x, y, source) {
  let enemy = null;
  for (let e of s.enemies)
    if (
      !e.dead &&
      e.x > PX - 4 &&
      (e.kind >= 3 || e.x < PX + (W - PX) * 0.73) &&
      (enemy === null || e.x < enemy.x)
    )
      enemy = e;
  if (!enemy) return false;
  const boosted = !source && (keyFire || padFire);
  s.shots.push({
    x,
    y,
    source,
    target: enemy,
    power: boosted ? 2 : source ? (s.panther > 0 ? 4 : 2) : 1,
    life: 1.45,
    color: boosted ? "#ffd862" : [pale, "#ff7bb0", "#c68aff"][source],
  });
  if (!source) {
    s.recoil = 0.14;
    tone(720, 0.084, 0.023, "triangle", 230);
  } else tone(source === 1 ? 880 : 1050, 0.13, 0.025, "sine", 560);
  return true;
}
function spawn(s, kind, dx = 0) {
  const boss = kind >= 3,
    hp = [3, 4, 6, 47, 55][kind];
  let e = {
    x: boss ? W - 55 : W + 26 + dx,
    y: G - (boss ? 73 : kind === 1 ? 22 : kind === 2 ? 48 : 51),
    kind,
    hp,
    maxhp: hp,
    hit: 0,
    vx: (W - PX + 26) / (kind === 2 ? 3.4 : kind === 1 ? 2.1 : 2.65),
    dead: false,
    age: 0,
    offset: s.rng() * PI,
  };
  s.enemies.push(e);
  return e;
}
function badge(s, name, bonus) {
  if (s.badges.includes(name)) return;
  s.badges.push(name);
  s.score += bonus;
  pop(s, PX + 24, G - 89, name + "  +" + bonus, "#ffed8d");
  tone(988, 0.22, 0.035, "sine");
}
function checkpoint(s) {
  let {
    distance,
    score,
    kills,
    stars,
    catKills,
    perfect,
    longest,
    chain,
    leg,
    wave,
    group,
  } = s;
  s.check = {
    distance,
    score,
    kills,
    stars,
    catKills,
    perfect,
    longest,
    chain,
    leg,
    wave,
    group,
    badges: s.badges.slice(),
  };
}
function bossStart(s) {
  s.mode = "arrival";
  s.phase = 0;
  s.enemies = [];
  s.pickups = [];
  s.shots = [];
  s.boss = spawn(s, s.leg === 1 ? 3 : 4);
  s.hazard = 1.28;
  s.invul = max(s.invul, 1);
  s.hp = max(4, s.hp);
  s.shield = true;
  s.cats[1] = 13;
  s.playerY = s.velocity = 0;
  hint(
    s,
    s.leg === 1 ? "Something stirs in the lake…" : "Look above the rooftops!",
    1.72,
  );
  tone(183, 0.64, 0.051, "sawtooth", 51);
}
function encounter(s, dt) {
  if (s.mode === "arrival") {
    const water = s.leg === 1,
      b = s.boss,
      k = clamp((s.phase - 0.28) / 1.52),
      u = k * k * (3 - 2 * k);
    b.x = W - min(118, W * 0.29);
    b.y = water ? G + 83 - u * 176 : -100 + u * (G + 8);
    if (water && k > 0.32 && k < 0.93)
      burst(s, b.x + sin(k * 52) * 48, G - 17, "#92ecff", 2, 143);
    if (!water && k > 0.3 && k < 0.98)
      burst(s, b.x + sin(k * 52) * 47, b.y - 34, "#ff6a78", 2, 122);
    if (s.phase > 2.02) {
      s.phase = 0;
      s.mode = "fight";
      s.shake = 0.14;
      hint(s, "Jump over the red wave", 1.4);
    }
  } else if (s.mode === "run") {
    let d = pos(s);
    runTick(s, dt);
    s.walk += (pos(s) - d) * U * 1.45;
  } else if (s.mode === "turn") {
    if (s.phase > 2.35) {
      s.mode = "run";
      s.leg = -1;
      s.summon = 1.2;
      s.loot = 3;
      s.hazard = 7.8;
      s.distance = milesOut;
      s.phase = 0;
      checkpoint(s);
      hint(s, "Roosevelt → Maple Leaf", 2.25);
    }
  } else if (s.mode === "finish" && s.phase > 1.7) {
    s.mode = "home";
    s.phase = 0;
    release();
    chime(0.71);
  }
}
function filmTick(s, dt) {
  const intro = s.mode === "intro";
  s.phase += dt;
  if (intro) {
    while (s.note < bells.length && bells[s.note][0] <= s.phase) {
      const [, pitch, len, gain, wave, end] = bells[s.note++];
      tone(pitch, len, gain, wave, end);
    }
    if (s.phase >= introLength) skipFilm();
  } else {
    for (let [at, pitch, len, gain, wave] of lullaby)
      if (s.phase >= at && s.phase - dt < at) tone(pitch, len, gain, wave);
    if (s.phase - dt < 8.32 && s.phase >= 8.32)
      tone(405, 0.45, 0.018, "triangle", 132);
    if (s.phase - dt < 8.99 && s.phase >= 8.99) chime(1.17);
    if (s.phase - dt < 13.34 && s.phase >= 13.34) chime(0.74);
    if (s.phase === dt) chime(0.78);
    for (let k of [1.8, 2.38, 3.74, 4.45, 4.94, 6])
      if (s.phase >= k && s.phase - dt < k) {
        if (k === 6) chime(0.85);
        else
          tone(k > 4 ? 680 : 285, 0.23, 0.052, "triangle", k > 4 ? 930 : 112);
      }
    if (s.phase >= endingLength) skipFilm();
  }
}
function skipFilm() {
  let s = state;
  if (!s || modal) return;
  if (s.mode === "intro") {
    s.mode = "run";
    s.phase = 0;
    beat = 0;
    beatTime = 0;
    release();
    chime(0.75);
    hint(
      s,
      touch()
        ? "Auto-fire on  ·  Hold Boost"
        : "Auto-fire on  ·  Hold Space to boost",
      3.3,
    );
  } else if (s.mode === "home") {
    s.mode = "won";
    s.phase = endingLength - 0.56;
    if (!s.logged) {
      s.newBest = s.score > best;
      best = max(s.score, best);
      set("winterBest", best);
      s.logged = true;
      if (s.newBest) s.badges.push("Personal best");
      chime(1.25);
    }
    panel("won");
  }
  refresh(s);
}
function hazard(s) {
  let x = s.mode === "fight" ? s.boss.x : W + 15;
  let speed = (x - PX) / (s.mode === "fight" ? 1.68 : 2.32);
  s.pickups.push({
    x,
    y: G - 11,
    type: "flame",
    vx: speed,
    age: 0,
    alerted: false,
  });
  tone(180, 0.16, 0.025, "square", 250);
}
function loot(s) {
  const n = ++s.group;
  for (let j = 0; j < 3; j++)
    s.pickups.push({
      x: W + 15 + j * 32,
      y: G - (n % 3 === 1 ? 29 : 60 + 22 * sin((PI * j) / 2)),
      type: j === 1 && n % 3 === 0 && s.hp < 5 ? "heart" : "star",
      vx: (W - PX + 20) / 2.48,
      age: j * 0.2,
    });
}
function runTick(s, dt) {
  let prev = s.distance;
  s.distance += dt * 0.057;
  if (Math.floor(s.distance) > Math.floor(prev)) {
    const mile = Math.floor(s.distance);
    badge(s, mile + " mi", 100);
  }
  if (s.distance >= (s.leg === 1 ? milesOut : total)) {
    s.distance = s.leg === 1 ? milesOut : total;
    bossStart(s);
    return;
  }
  if (Math.floor(s.distance / 0.72) > Math.floor(prev / 0.72)) checkpoint(s);
  if (prev < approach && s.distance >= approach)
    hint(s, "East Beach  ·  One full lap", 2.2);
  if (prev < milesOut + 1.49 && s.distance >= milesOut + 1.49)
    hint(s, "Maple Leaf  ·  Uphill!", 1.9);
  let near = (s.leg === 1 ? milesOut : total) - s.distance;
  s.summon -= dt;
  s.loot -= dt;
  if (s.summon <= 0 && near > 0.19) {
    s.wave++;
    let kind = s.wave % 5 === 0 ? 2 : s.wave % 3 === 0 ? 1 : 0;
    spawn(s, kind);
    if (s.wave > 5 && s.wave % 4 === 2) spawn(s, kind === 1 ? 0 : 1, 77);
    s.summon = (s.leg === 1 ? 2.08 : 1.64) + s.rng() * 0.68;
  }
  if (s.loot <= 0 && near > 0.2) {
    loot(s);
    s.loot = 6 + s.rng() * 2;
  }
  if (s.time >= 9.75 && s.time - dt < 9.75)
    hint(
      s,
      touch() ? "Tap Jump for high stars" : "Press ↑ to jump for stars",
      2.7,
    );
}
function tick(s, dt) {
  if (s.mode === "intro" || s.mode === "home") {
    filmTick(s, dt);
    return;
  }
  s.time += dt;
  s.phase += dt;
  s.noticeTime -= dt;
  s.shake -= dt;
  s.invul -= dt;
  s.cool -= dt;
  s.recoil -= dt;
  music(dt);
  s.panther = max(0, s.panther - dt);
  encounter(s, dt);
  const combat = s.mode === "run" || s.mode === "fight";
  if (combat) {
    s.hazard -= dt;
    if (
      s.hazard < 0 &&
      (s.mode === "fight" ||
        (s.leg === 1 ? milesOut : total) - s.distance > 0.13)
    ) {
      hazard(s);
      s.hazard =
        s.mode === "fight" ? (s.leg === 1 ? 2.44 : 2.05) : 6.75 + s.rng() * 4;
    }
  }
  if (queueJump > 0 && s.playerY <= 0 && combat) {
    s.velocity = 277;
    queueJump = 0;
    burst(s, PX, G, "#7adbf9", 7, 37);
    tone(288, 0.17, 0.04, "triangle", 778);
  }
  queueJump -= dt;
  s.velocity -= 605 * dt;
  s.playerY += s.velocity * dt;
  if (s.playerY < 0) {
    if (s.velocity < -150) burst(s, PX, G, "#7adbf9", 8, 36);
    s.playerY = 0;
    s.velocity = 0;
  }
  if (combat && s.cool <= 0) {
    if (shot(s, PX + 27, G - 48 - s.playerY, 0))
      s.cool = keyFire || padFire ? 0.25 : 0.46;
    else {
      s.cool = 0.05;
    }
  }
  for (let j = 0; j < 2; j++) {
    s.cats[j] -= dt;
    s.flash[j] -= dt;
    if (!combat || s.cats[j] > 0) continue;
    if (!j && s.enemies.length && shot(s, PX - 33, G - 14 - catY(s, 0), 1)) {
      s.cats[0] = s.panther > 0 ? 0.29 : 1.41;
      s.flash[0] = 0.22;
    }
    if (j && !s.shield) {
      s.shield = true;
      s.cats[1] = 14.8;
      s.flash[1] = 0.41;
      burst(s, PX + 42, G - 24, "#c99fff", 14, 46);
      tone(890, 0.31, 0.031);
    }
  }
  for (let e of s.enemies) {
    e.age += dt;
    e.hit -= dt;
    if (e.kind > 2) {
      if (s.mode === "fight") {
        e.x = W - min(118, W * 0.29) + sin(s.phase * 2) * 11;
        e.y = G - 92 + sin(s.phase * 2.5) * 11;
      }
    } else {
      e.x -= e.vx * dt;
      e.y =
        G -
        (e.kind === 1
          ? 21 + sin(e.age * 11) * 3
          : e.kind === 2
            ? 39 + sin(e.age * 4) * 9
            : 51 + sin(e.age * 4 + e.offset) * 14);
      if (abs(e.x - PX) < 18 && abs(G - 34 - s.playerY - e.y) < 42) {
        e.dead = true;
        wound(s);
      }
      if (e.x < PX - 26) e.dead = true;
    }
  }
  s.enemies = s.enemies.filter((e) => !e.dead);
  if (s.mode === "lost") return;
  for (let b of s.shots) {
    b.life -= dt;
    if (!b.target || b.target.dead)
      b.target = s.enemies.find(
        (e) =>
          e.x >= b.x - 4 &&
          !e.dead &&
          (e.kind >= 3 || e.x < PX + (W - PX) * 0.76),
      );
    let e = b.target,
      dx = e ? e.x - b.x : 1,
      dy = e ? e.y - b.y : 0;
    let len = Math.hypot(dx, dy) || 1,
      v = (W - PX) * 1.28 + 88;
    if (e && len < (e.kind > 2 ? 28 : 14) + v * dt) {
      b.life = -1;
      strike(s, e, b.source, b.power);
      continue;
    }
    b.x += (v * dt * dx) / len;
    b.y += (v * dt * dy) / len;
    b.angle = Math.atan2(dy, dx);
  }
  s.shots = s.shots.filter((b) => b.life > 0 && b.x < W + 27);
  for (let p of s.pickups) {
    p.x -= dt * p.vx;
    p.age += dt;
    if (p.type === "flame") {
      let eta = (p.x - PX) / p.vx;
      if (!p.alerted && eta < 0.65) {
        p.alerted = true;
        hint(s, "Jump!", 0.68);
      }
      if (!p.cleared && eta <= 0 && s.playerY >= 47) {
        p.cleared = true;
        s.perfect++;
        award(s, 75);
        if ([1, 5, 10].includes(s.perfect))
          badge(s, s.perfect + " perfect", 175);
        else pop(s, PX, G - 99, "Perfect!", "#fff196");
      }

      if (abs(p.x - PX) < 13 && s.playerY < 21) {
        p.dead = true;
        wound(s);
      }
    } else if (abs(p.x - PX) < 21 && abs(G - s.playerY - 34 - p.y) < 35) {
      p.dead = true;
      if (p.type === "heart") {
        s.hp = min(5, s.hp + 1);
        chime(1.35);
      } else {
        s.stars++;
        award(s, 40);
        tone(785 + (s.stars % 5) * 90, 0.22, 0.05, "sine");
        if (s.stars % 6 === 0) {
          s.panther = 7;
          s.shield = true;
          hint(s, "Panther power!", 1.48);
          chime(1.5);
          burst(s, PX, G - 18, "#ffacfc", 25, 108);
        }
      }
      burst(s, p.x, p.y, "#fff097", 10, 52);
    }
  }
  s.pickups = s.pickups.filter((p) => !p.dead && p.x > -30);
  for (let p of s.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (!p.text) p.vy += 195 * dt;
    p.life -= dt;
  }
  s.particles = s.particles.filter((p) => p.life > 0);
  if (s.mode === "run" && s.playerY === 0 && s.time % 0.135 < dt)
    burst(s, PX - 8, G + 3, "#63c8e1", 2, 27);
}
function catY(s, i) {
  if (s.mode === "finish" || s.mode === "turn" || s.mode === "won") return 0;
  let q = s.time * (i === 1 ? 0.77 : 0.81) + i * 1.4;
  return (
    max(0, Math.sin(q * 3.9) - 0.78) * 42 +
    max(0, s.playerY * (i ? 0.51 : 0.36) - 4)
  );
}
function shadowCat(x, y, t, i, k, flash, still) {
  const c = i ? "#b584ff" : "#ff537e",
    z = 1.07 + k * 1.57;
  if (k > 0) {
    glow(x, y - 24, 58, c + "9f");
    for (let j = 0; j < 3; j++) {
      const b = y - 20 + sin(t * 9 + j) * 9;
      poly(
        [x, b - 8, x - 72 - j * 12, b + cos(j + t) * 15, x, b + 6],
        c + "74",
      );
    }
  }
  at(x, y, z, z, () => {
    kitty(0, 0, t, 1, i, flash, still);
    if (k > 0.55) {
      // A luminous mane, fangs and an elongated silhouette mark the panther form.
      poly([8, -11, 0, -15, 3, -11, -3, -10, 5, -8, 0, -6, 8, -5], c);
      rect(13, -5, 2, 3, "#fff0ca");
      rect(17, -5, 1, 2, "#fff0ca");
      rect(11, -9, 4, 2, c);
      glow(13, -8, 8, c + "97");
    }
  });
}
function draw(s) {
  if (s.mode === "intro") {
    opening(s.phase);
    return;
  }
  if (s.mode === "home" || s.mode === "won") {
    homecoming(s.phase);
    return;
  }
  let t = s.time,
    dir = 1,
    fx = (a) => a,
    px = PX,
    py = G - s.playerY;
  ctx.save();
  if (s.shake > 0 && !reduced)
    ctx.translate(
      round(sin(t * 133) * s.shake * 10),
      round(cos(t * 145) * s.shake * 10),
    );
  paintWorld(pos(s), t, s.walk, px);
  if (s.boss) {
    const a = s.boss.x,
      b = s.boss.y;
    if (s.mode === "arrival") {
      rect(0, 0, W, H, "#0d092658");
      if (s.leg === 1) {
        for (let n = 0; n < 4; n++) {
          let u = (s.phase * 0.9 + n / 4) % 1;
          ctx.strokeStyle = "#98fbff";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(a, G - 21, 4 + u * 84, u * 10, 0, 0, TAU);
          ctx.stroke();
        }
      } else
        for (let i = 0; i < 3; i++) {
          let xx = a + i * 39 - 39;
          poly(
            [
              xx,
              -4,
              xx + 8,
              32,
              xx,
              36,
              xx + 12,
              b,
              xx - 7,
              33,
              xx - 2,
              29,
              xx - 6,
              -4,
            ],
            "#ffd993",
          );
        }
    }
    if (s.mode === "fight" && s.hazard < 0.88) {
      const r = clamp(1 - s.hazard / 0.88);
      glow(a - 24, b + 17, 19 + 32 * r, "#ff493cba");
      disk(a - 24, b + 17, 4 + 10 * r, "#ff5945");
      disk(a - 24, b + 17, 3 + 6 * r, "#fffcb8");
      for (let j = 0; j < 9; j++)
        rect(PX + ((a - PX) * j) / 9, G - 1, (a - PX) / 16, 2, "#ff876d");
    }
  }
  for (let p of s.pickups) {
    let x = fx(p.x),
      y = p.y;
    if (p.type === "flame") {
      glow(x, y - 9, 27, "#ff3b3688");
      rect(x - 15, y + 10, 30, 2, "#ee3e3b");
      for (let i = 0; i < 3; i++) {
        let a = x + i * 8 - 8,
          h = 16 + sin(i + t * 21) * 4;
        poly(
          [
            a - 7,
            y + 9,
            a - 5,
            y - 5,
            a + 4,
            y - h,
            a + 3,
            y - 5,
            a + 7,
            y - 8,
            a + 6,
            y + 9,
          ],
          "#ff4161",
        );
        poly([a - 4, y + 9, a + 1, y - h / 2, a + 5, y + 9], "#ffbe43");
        rect(a - 1, y + 4, 4, 5, "#fff9a1");
      }
    } else {
      y += sin(p.age * 5) * 3;
      glow(x, y, 18, p.type === "star" ? "#ffc83d90" : "#ff4f91b5");
      at(x, y, 0.92, 0.92, () => {
        ctx.translate(-9, -9);
        ctx.fillStyle = p.type === "star" ? "#ffdb45" : "#ff5777";
        ctx.fill(itemArt[p.type]);
        rect(8, 5, 2, 4, "#fff");
      });
      sparkle(x + 5, y - 7, 1, "#fff5c5");
    }
  }
  for (let e of s.enemies) {
    let x = fx(e.x);
    if (e.dead) continue;
    ctx.save();
    if (e.kind === 3 && s.mode === "arrival") {
      ctx.beginPath();
      ctx.rect(0, 0, W, G - 16);
      ctx.clip();
    }
    demon(x, e.y, t + e.offset, e.kind, e.hit, dir);
    ctx.restore();
    if (e.kind === 2 && e.hp < e.maxhp) {
      rect(x - 13, e.y - 31, 26, 3, ink);
      rect(x - 12, e.y - 30, (24 * e.hp) / e.maxhp, 1, "#ff7a9c");
    }
  }
  ctx.fillStyle = "#070426aa";
  ctx.beginPath();
  ctx.ellipse(px, G + 5, 24, 3, 0, 0, TAU);
  ctx.fill();
  if (s.shield) {
    glow(px, py - 31, 50, "#75ffe949");
    ctx.strokeStyle = "#79ffe6bc";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(px, py - 32, 41, 0, TAU);
    ctx.stroke();
    sparkle(px + cos(t * 3) * 41, py - 32 + sin(t * 3) * 41, 2, "#d9ffff");
  }
  const still = ["arrival", "turn", "finish", "won"].includes(s.mode);
  for (let i = 0; i < 2; i++) {
    let k = clamp(min(s.panther, 7 - s.panther) * 3);
    let xx = fx(
        PX +
          (i ? 43 + k * 31 : -40 - k * min(17, PX - 62)) +
          3 * sin(t * 3 + i),
      ),
      yy = G + 5 + i * 3 - catY(s, i);
    rect(xx - 13, G + 7 + i * 3, 28, 2, "#0406218a");
    shadowCat(xx, yy, t, i, k, s.flash[i], still);
  }
  runner(px, py + 3, t, s.playerY > 0, s.recoil > 0.02, dir, s.invul, still);
  for (let b of s.shots) {
    let x = fx(b.x),
      y = b.y;
    glow(x, y, 14, b.color + "9f");
    at(x, y, dir, 1, () => {
      ctx.rotate(b.angle || 0);
      if (b.power > 1) ctx.scale(1.45, 1.45);
      rect(-16, -1, 17, 3, b.color + "90");
      rect(-8, -3, 11, 7, b.color);
      rect(-5, -1, 9, 3, "#ffffe9");
      rect(-2, -4, 3, 9, "#fffdd2");
    });
  }
  for (let p of s.particles) {
    let x = fx(p.x);
    ctx.globalAlpha = clamp(p.life * 4);
    if (p.text) {
      label(p.text, x, p.y + 1, 11, ink);
      label(p.text, x, p.y, 11, p.color);
    } else rect(x, p.y, p.r, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (!reduced) flakes(t, W, H, min(114, round((W * H) / 1350)));
  if (s.invul > 1.33 && s.hp < 5) rect(0, 0, W, H, "#fe174b25");
}
const itemArt = {
  star: new Path2D(icons.star),
  heart: new Path2D(icons.heart),
};
function txt(id, v) {
  if ($(id).textContent !== v) $(id).textContent = v;
}
function refresh(s) {
  const film = s.mode === "intro" || s.mode === "home";
  if ($("skip").hidden === film) $("skip").hidden = !film;
  const hideHud = film || s.mode === "won";
  if ($("hud").hidden !== hideHud) $("hud").hidden = hideHud;
  if (film) return;
  if (s.shownHP !== s.hp) {
    $("hearts").innerHTML = Array.from(
      { length: 5 },
      (_, i) =>
        '<span class="' +
        (i < s.hp ? "" : "lost") +
        '">' +
        icon("heart") +
        "</span>",
    ).join("");
    s.shownHP = s.hp;
    $("hearts").setAttribute("aria-label", s.hp + " hearts left");
  }
  txt("points", String(s.score).padStart(6, "0"));
  txt("combo", combo(s) > 1 ? "×" + combo(s) : "");
  txt("leg", s.boss && s.leg === 1 ? "Lake loop" : legName(s.distance));
  txt("street", locate(pos(s)));
  txt("miles", s.distance.toFixed(2) + " / " + total.toFixed(1) + " mi");
  $("progress").style.width = (s.distance / total) * 100 + "%";
  if ($("boss").hidden === !!s.boss) $("boss").hidden = !s.boss;
  if (s.boss) {
    txt("bossText", s.leg === 1 ? "LAKE WRAITH" : "ROOFTOP FIEND");
    $("bossHP").style.width = (100 * s.boss.hp) / s.boss.maxhp + "%";
  }
  txt("cue", s.noticeTime > 0 ? s.notice : "");
  txt(
    "status",
    s.panther > 0
      ? "Panthers · " + Math.ceil(s.panther) + "s"
      : (s.shield ? "Shield · " : "") + (s.stars % 6) + " / 6 ★",
  );
}
let last = performance.now();
function render(now) {
  const dt = min((now - last) / 1000, 0.12);
  last = now;
  if (state && !modal) {
    let s = state;
    for (let d = dt; d > 0 && !modal; d -= 0.01667) tick(s, min(0.01667, d));
    draw(s);
    refresh(s);
  }
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
function closePanel() {
  modal = "";
  $("veil").hidden = true;
  $("dialog").className = "";
  last = performance.now();
  release();
  if (lastFocus?.isConnected && lastFocus !== document.body)
    lastFocus.focus({ preventScroll: true });
  lastFocus = null;
}
function panel(type) {
  release();
  if (!modal) lastFocus = document.activeElement;
  modal = type;
  $("veil").hidden = false;
  $("dialog").className = type === "map" ? "wide" : "";
  $("close").hidden = type === "won" || type === "lost";
  $("actions").innerHTML = "";
  let s = state;
  function act(name, fn, primary = false) {
    let b = document.createElement("button");
    b.textContent = name;
    b.className = primary ? "primary" : "textButton";
    b.onclick = fn;
    $("actions").append(b);
  }
  const back = () => (s ? panel("pause") : closePanel());
  let titleText = "",
    markup = "";
  if (type === "help") {
    titleText = "How to play";
    markup = `<p>Your runner runs and fires automatically. Circle Green Lake, beat two bosses and get back to Northgate Station.</p>
 <div class="ctrl">${icon("jump")}<div><strong>Jump or ↑</strong> clears red flames and grabs high stars. Time it well for a perfect jump.</div></div>
 <div class="ctrl">${icon("bolt")}<div><strong>Hold Boost or Space</strong> for stronger, faster magic. Aiming is automatic.</div></div>
 <div class="catdesc">${icon("cat")}<div><strong>Kali</strong> attacks. <strong>Alelo</strong> renews your shield. Every six stars, both become panthers for seven seconds. You’re invincible!</div></div>
 <p>Pause with P or open the route with M. Your best score stays on this device.</p>`;
    act(s ? "Resume run" : "Start run", s ? closePanel : () => start(), true);
  } else if (type === "map") {
    titleText = "Route map";
    markup = mapView(s ? pos(s) : 0, !!s);
    act(s ? "Resume run" : "Start run", s ? closePanel : () => start(), true);
  } else if (type === "pause") {
    titleText = "Run paused";
    markup =
      "<p><strong>" +
      locate(pos(s)) +
      "</strong><br>" +
      s.distance.toFixed(2) +
      " mi  ·  " +
      s.score +
      " points</p>";
    act("Resume run", closePanel, true);
    act("Route map", () => panel("map"));
    act("How to play", () => panel("help"));
    act("Main menu", title);
  } else {
    let win = type === "won";
    titleText = win ? "Home safe!" : "Out of hearts";
    markup = win
      ? `<p>One Christmas run. Two bosses. Three on the couch.</p>`
      : `<p>Pick up from <strong>${locate(s.check.distance)}</strong> with five hearts.</p>`;
    markup += [
      ["Distance", s.distance.toFixed(2) + " mi"],
      ["Demons defeated", s.kills],
      ["Best streak", s.longest],
      ["Perfect jumps", s.perfect],
      ["Stars collected", s.stars],
      [win && s.newBest ? "New personal best" : "Score", s.score],
    ]
      .map(
        ([a, b]) =>
          '<div class="result">' + a + "<strong>" + b + "</strong></div>",
      )
      .join("");
    const highlights = [
      ...[" mi", " perfect", " in a row", "Personal best"].map((suffix) =>
        s.badges.filter((b) => b.endsWith(suffix)).at(-1),
      ),
    ].filter(Boolean);
    if (highlights.length)
      markup +=
        '<div class="badges">' +
        highlights.map((b) => "<span>★ " + b + "</span>").join("") +
        "</div>";
    act(win ? "Run again" : "Retry checkpoint", () => start(!win), true);
    act("Main menu", title);
    if (win)
      act("Replay ending", () => {
        closePanel();
        s.mode = "home";
        s.phase = 0;
        refresh(s);
      });
  }
  txt("modalName", titleText);
  $("content").innerHTML = markup;
  $("dialog").scrollTop = 0;
  $("close").onclick = type === "pause" ? closePanel : back;
  $("actions").firstChild.focus({ preventScroll: true });
}
$("skip").onclick = skipFilm;
$("start").onclick = () => start();
$("help").onclick = () => panel("help");
$("viewmap").onclick = $("location").onclick = () => panel("map");
$("pause").onclick = () => panel("pause");
$("audio").onclick = toggleSound;
if (!document.fullscreenEnabled) $("expand").hidden = true;
$("expand").onclick = async () => {
  try {
    if (!document.fullscreenElement) await $("stage").requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    $("expand").hidden = true;
  }
};
document.addEventListener("fullscreenchange", () => {
  $("expand").innerHTML = icon(
    document.fullscreenElement ? "shrink" : "expand",
  );
  $("expand").title = document.fullscreenElement
    ? "Exit full screen"
    : "Full screen";
  $("expand").setAttribute("aria-label", $("expand").title);
});
const padResets = [];
function bindPad(id, down, up) {
  const e = $(id);
  let active = null;
  padResets.push(() => {
    active = null;
  });
  e.onpointerdown = (ev) => {
    if (modal || !state || active !== null) return;
    ev.preventDefault();
    active = ev.pointerId;
    e.setPointerCapture(active);
    e.classList.add("down");
    down();
  };
  e.onpointerup =
    e.onpointercancel =
    e.onlostpointercapture =
      (ev) => {
        if (ev.pointerId !== active) return;
        active = null;
        up();
        e.classList.remove("down");
      };
  e.oncontextmenu = (ev) => ev.preventDefault();
  e.onclick = (ev) => {
    if (ev.detail === 0) {
      down();
      setTimeout(up, 160);
    }
  };
}
bindPad(
  "fire",
  () => (padFire = true),
  () => (padFire = false),
);
bindPad(
  "jump",
  () => (queueJump = 0.18),
  () => {},
);
function pause() {
  if (state && !modal) panel("pause");
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("blur", pause);
document.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const c = e.code;
  if (c === "KeyS" && !e.repeat) {
    toggleSound();
    return;
  }
  if (modal) {
    if (c === "Space" && e.repeat) {
      e.preventDefault();
      return;
    }
    if (c === "Tab") {
      let f = [...$("dialog").querySelectorAll("button:not([hidden]),a")],
        j = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(j + f.length + (e.shiftKey ? -1 : 1)) % f.length].focus();
      return;
    }
    if (
      (c === "Escape" || c === "KeyP" || (c === "KeyM" && modal === "map")) &&
      !e.repeat
    ) {
      e.preventDefault();
      if (!["won", "lost"].includes(modal)) closePanel();
    }
    return;
  }
  if (
    state &&
    (state.mode === "intro" || state.mode === "home") &&
    ["Space", "Enter", "ArrowUp", "Escape"].includes(c)
  ) {
    if (!e.repeat) skipFilm();
    e.preventDefault();
    return;
  }
  if (c === "KeyM" && !e.repeat) {
    panel("map");
    return;
  }
  if (!state) {
    if (
      (c === "Space" || c === "Enter") &&
      !e.repeat &&
      document.activeElement.tagName !== "BUTTON"
    ) {
      e.preventDefault();
      start();
    }
    return;
  }
  if (["Space", "KeyX", "ArrowUp", "KeyW", "Escape", "KeyP"].includes(c))
    e.preventDefault();
  if (c === "Space" || c === "KeyX") {
    keyFire = true;
    $("fire").classList.add("down");
  }
  if ((c === "ArrowUp" || c === "KeyW") && !e.repeat) {
    queueJump = 0.2;
    $("jump").classList.add("down");
  }
  if ((c === "Escape" || c === "KeyP") && !e.repeat) pause();
});
document.addEventListener("keyup", (e) => {
  if (e.code === "Space" || e.code === "KeyX") {
    keyFire = false;
    $("fire").classList.remove("down");
  }
  if (e.code === "ArrowUp" || e.code === "KeyW")
    $("jump").classList.remove("down");
});
