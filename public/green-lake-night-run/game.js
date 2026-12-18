import { U, paintWorld } from "./scenery.js";
import { demon, ink, kitty, pale, runner } from "./characters.js";
import { locate, mapView, milesOut, total } from "./route.js";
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
  glow,
  icon,
  icons,
  label,
  line,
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
const touch = matchMedia("(pointer:coarse)").matches || innerWidth < 700;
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
  best = +get("best", 0),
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
function music(dt) {
  beatTime -= dt;
  if (beatTime > 0) return;
  beatTime = state.mode === "fight" ? 0.105 : 0.131;
  beat++;
  let root = [45, 41, 48, 43][Math.floor(beat / 16) % 4],
    arp = [0, 7, 12, 15, 19, 15, 12, 7][beat % 8];
  if (root !== 45 && arp === 15) arp++;
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  if (beat % 2 === 0) tone(hz(root + arp + 12), 0.24, 0.022, "triangle");
  if (beat % 4 === 0) tone(hz(root - 12), 0.45, 0.042, "triangle");
  if (beat % 8 === 0 || beat % 8 === 5) tone(104, 0.15, 0.054, "sine", 39);
  if (beat % 8 === 4) tone(187, 0.12, 0.013, "square", 75);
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
  cats: [0.72, 1.45],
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
const pos = (s) =>
  s.leg === 1 ? min(s.distance, milesOut) : max(0, total - s.distance);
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
    s.leg = s.distance >= milesOut ? -1 : 1;
    s.walk = pos(s) * U * 1.47;
    s.hazard = 7;
    s.invul = 2;
    s.wave = Math.floor(s.distance * 12);
    hint(s, "Back in the fight!", 1.6);
  } else
    hint(
      s,
      touch ? "Hold Fire to blast demons" : "Hold SPACE to blast demons",
      3.5,
    );
  $("intro").hidden = true;
  $("hud").hidden = false;
  $("pause").hidden = false;
  $("start").blur();
  chime(0.75);
  refresh(s);
  draw(s);
}
function title() {
  closePanel();
  state = null;
  $("intro").hidden = false;
  $("hud").hidden = true;
  $("pause").hidden = true;
  showBest();
}
function release() {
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
  if (s.invul > 0 || s.mode === "lost") return;
  if (s.shield) {
    s.shield = false;
    burst(s, PX, G - 34 - s.playerY, pale, 32, 108);
    s.invul = 1.25;
    hint(s, "Cat shield saved you!", 1.1);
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
function strike(s, target, cat) {
  if (target.dead) return;
  target.hit = 0.085;
  target.hp -= 1;
  if (target.hp > 0) {
    burst(s, target.x, target.y, "#ffe785", 4, 44);
    tone(190, 0.04, 0.01, "triangle", 120);
    return;
  }
  target.dead = true;
  s.kills++;
  if (cat) s.catKills++;
  s.chain++;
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
      s.hp = 5;
      s.playerY = 0;
      s.velocity = 0;
      hint(s, "East Beach clear!   ·   Hearts restored", 2.5);
      s.pickups = [];
    } else {
      s.mode = "finish";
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
  s.shots.push({
    x,
    y,
    source,
    target: enemy,
    life: 1.45,
    color: [pale, "#ff7bb0", "#c68aff"][source],
  });
  if (!source) {
    s.recoil = 0.14;
    tone(720, 0.084, 0.023, "triangle", 230);
  } else tone(source === 1 ? 880 : 1050, 0.13, 0.025, "sine", 560);
  return true;
}
function spawn(s, kind, dx = 0) {
  const boss = kind >= 3,
    hp = [2, 3, 5, 32, 42][kind];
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
function checkpoint(s) {
  let { distance, score, kills, stars, catKills } = s;
  s.check = { distance, score, kills, stars, catKills };
}
function bossStart(s) {
  s.mode = "fight";
  s.phase = 0;
  s.enemies = [];
  s.pickups = [];
  s.shots = [];
  s.boss = spawn(s, s.leg === 1 ? 3 : 4);
  s.hazard = 1.75;
  s.invul = max(s.invul, 1);
  s.hp = max(3, s.hp);
  hint(s, "Hold fire  ·  Jump over flames", 1.9);
  tone(183, 0.5, 0.059, "sawtooth", 66);
}
function hazard(s) {
  let speed = (W - PX) / (s.mode === "fight" ? 1.75 : 2.32);
  let x = s.mode === "fight" ? s.boss.x : W + 15;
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
  s.distance += dt * (s.leg === 1 ? 0.035 : 0.037);
  if (s.distance >= (s.leg === 1 ? milesOut : total)) {
    s.distance = s.leg === 1 ? milesOut : total;
    bossStart(s);
    return;
  }
  const interval = milesOut / 4;
  if (Math.floor(s.distance / interval) > Math.floor(prev / interval))
    checkpoint(s);
  let near = (s.leg === 1 ? milesOut : total) - s.distance;
  s.summon -= dt;
  s.loot -= dt;
  if (s.summon <= 0 && near > 0.117) {
    s.wave++;
    let kind = s.wave % 5 === 0 ? 2 : s.wave % 3 === 0 ? 1 : 0;
    spawn(s, kind);
    if (s.wave > 5 && s.wave % 4 === 2) spawn(s, kind === 1 ? 0 : 1, 77);
    s.summon = (s.leg === 1 ? 2.08 : 1.64) + s.rng() * 0.68;
  }
  if (s.loot <= 0 && near > 0.16) {
    loot(s);
    s.loot = 6 + s.rng() * 2;
  }
  if (s.time > 9.75 && s.time < 9.75 + dt)
    hint(
      s,
      touch ? "Tap Jump for high stars" : "Press ↑ to jump for stars",
      2.7,
    );
}
function tick(s, dt) {
  s.time += dt;
  s.phase += dt;
  s.noticeTime -= dt;
  s.shake -= dt;
  s.invul -= dt;
  s.cool -= dt;
  s.recoil -= dt;
  music(dt);
  if (s.mode === "run") {
    let d = pos(s);
    runTick(s, dt);
    s.walk += (pos(s) - d) * U * 1.45;
  } else if (s.mode === "turn") {
    if (s.phase > 2.5) {
      s.mode = "run";
      s.leg = -1;
      s.summon = 1.2;
      s.loot = 3;
      s.hazard = 7.8;
      s.distance = milesOut;
      s.phase = 0;
      checkpoint(s);
      hint(s, "Run back to Northgate Station", 2.25);
    }
  } else if (s.mode === "finish") {
    if (s.phase > 2) {
      s.mode = "won";
      s.newBest = s.score > best;
      best = max(s.score, best);
      set("best", best);
      chime(1.25);
      panel("won");
      return;
    }
  }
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
  if (combat && (keyFire || padFire) && s.cool <= 0) {
    if (shot(s, PX + 27, G - 48 - s.playerY, 0)) s.cool = 0.18;
    else {
      s.cool = 0.043;
      s.recoil = 0.115;
    }
  }
  for (let j = 0; j < 2; j++) {
    s.cats[j] -= dt;
    s.flash[j] -= dt;
    if (
      combat &&
      s.cats[j] <= 0 &&
      s.enemies.length &&
      shot(s, PX + (j ? 37 : -37), G - 14 - catY(s, j), j + 1)
    ) {
      s.cats[j] = 2.15;
      s.flash[j] = 0.22;
    }
  }
  for (let e of s.enemies) {
    e.age += dt;
    e.hit -= dt;
    if (e.kind > 2) {
      e.x = W - 64 + 14 * cos(e.age * 2);
      e.y = G - 76 + sin(e.age * 2.8) * 16;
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
      strike(s, e, b.source);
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
      if (!p.alerted && eta < 0.67) {
        p.alerted = true;
        hint(s, "Jump!", 0.7);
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
        if (s.stars % 5 === 0) {
          if (s.shield) award(s, 100);
          s.shield = true;
          hint(s, "Cat shield ready!", 1.2);
          chime(1.5);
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
function draw(s) {
  let t = s.time,
    dir = s.leg,
    fx = (a) => (dir === 1 ? a : W - a),
    px = fx(PX),
    py = G - s.playerY;
  ctx.save();
  if (s.shake > 0 && !reduced)
    ctx.translate(
      round(sin(t * 133) * s.shake * 10),
      round(cos(t * 145) * s.shake * 10),
    );
  paintWorld(pos(s), t, s.walk, px);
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
    demon(x, e.y, t + e.offset, e.kind, e.hit, dir);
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
  const still = ["turn", "finish", "won"].includes(s.mode);
  for (let i = 0; i < 2; i++) {
    let xx = fx(PX + (i ? 40 : -39) + 3 * sin(t * 3 + i)),
      yy = G + 5 + i * 3 - catY(s, i);
    rect(xx - 13, G + 7 + i * 3, 28, 2, "#0406218a");
    kitty(xx, yy, t, dir, i, s.flash[i], still);
  }
  runner(px, py + 3, t, s.playerY > 0, s.recoil > 0.02, dir, s.invul, still);
  for (let b of s.shots) {
    let x = fx(b.x),
      y = b.y;
    glow(x, y, 14, b.color + "9f");
    at(x, y, dir, 1, () => {
      ctx.rotate(b.angle || 0);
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
  if (!reduced) {
    for (let i = 1; i <= 72; i++) {
      let x = ((((i * 119.84 - t * 34) % (W + 16)) + W + 16) % (W + 16)) - 5,
        y = (i * 57.3 + t * 146) % H;
      line(x, y, x - 1.3, y + 5, "#a7e5ff36", 0.66);
    }
  }
  if (s.invul > 1.33 && s.hp < 5) rect(0, 0, W, H, "#fe174b25");
  ctx.restore();
}
const itemArt = {
  star: new Path2D(icons.star),
  heart: new Path2D(icons.heart),
};
function txt(id, v) {
  if ($(id).textContent !== v) $(id).textContent = v;
}
function refresh(s) {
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
  txt("leg", s.leg === 1 ? "To Green Lake" : "To Northgate");
  txt("street", locate(pos(s)));
  txt("miles", s.distance.toFixed(2) + " / " + total.toFixed(2) + " mi");
  $("progress").style.width = (s.distance / total) * 100 + "%";
  $("boss").hidden = !s.boss;
  if (s.boss) {
    txt("bossText", s.leg === 1 ? "LAKE WRAITH" : "NIGHT KING");
    $("bossHP").style.width = (100 * s.boss.hp) / s.boss.maxhp + "%";
  }
  txt("cue", s.noticeTime > 0 ? s.notice : "");
  txt(
    "status",
    s.shield
      ? "✦  Cat shield active"
      : (s.stars % 5) + " / 5 stars  ·  Cat shield",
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
    markup = `<p>Run from Northgate Station to East Beach, beat the Lake Wraith and make it back. You run and turn automatically.</p>
 <div class="ctrl">${icon("bolt")}<div><strong>Hold Fire or Space</strong> to shoot. Your bolts aim at the closest demon.</div></div>
 <div class="ctrl">${icon("jump")}<div><strong>Tap Jump or press ↑</strong> to clear red flames and collect stars and hearts.</div></div>
 <div class="catdesc">${icon("cat")}<div><strong>Kali and Alelo</strong> fire on their own. Every five stars, they give you a shield that blocks one hit.</div></div>
 <p>Build a streak for up to 4× points. Pause with P or open the route with M.</p>`;
    act(s ? "Resume run" : "Start run", s ? closePanel : () => start(), true);
  } else if (type === "map") {
    titleText = "Route map";
    markup = mapView(s ? pos(s) : 0, !!s, s?.leg < 0);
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
    titleText = win ? "Run complete!" : "Out of hearts";
    markup = win
      ? `<p>You, Kali and Alelo cleared the lake and made it back to Northgate Station.</p>`
      : `<p>Pick up from <strong>${locate(s.check.distance >= milesOut ? total - s.check.distance : s.check.distance)}</strong> with five hearts.</p>`;
    markup += [
      ["Distance", s.distance.toFixed(2) + " mi"],
      ["Demons defeated", s.kills],
      ["Cat finishing blows", s.catKills],
      ["Stars collected", s.stars],
      [win && s.newBest ? "New best" : "Score", s.score],
    ]
      .map(
        ([a, b]) =>
          '<div class="result">' + a + "<strong>" + b + "</strong></div>",
      )
      .join("");
    act(win ? "Run again" : "Retry checkpoint", () => start(!win), true);
    act("Main menu", title);
  }
  txt("modalName", titleText);
  $("content").innerHTML = markup;
  $("dialog").scrollTop = 0;
  $("close").onclick = type === "pause" ? closePanel : back;
  $("actions").firstChild.focus({ preventScroll: true });
}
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
function bindPad(id, down, up) {
  const e = $(id);
  let active = null;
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
