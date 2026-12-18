import {
  approach,
  milesOut,
  returning,
  routeGrade,
  stages,
  total,
} from "./route.js";
import {
  G,
  H,
  PI,
  PX,
  W,
  abs,
  at,
  bulbs,
  city,
  clamp,
  cos,
  ctx,
  disk,
  fairy,
  fir,
  glow,
  label,
  line,
  max,
  min,
  poly,
  rect,
  round,
  seed,
  sin,
  sparkle,
} from "./art.js";

const U = 2440;

function background(d, t) {
  const h = min(G, 250),
    y = G - h,
    bg = ctx.createLinearGradient(0, 0, 0, G);
  bg.addColorStop(0, "#030c31");
  bg.addColorStop(1, "#061f5a");
  rect(0, 0, W, H, bg);
  const rain = seed(191);
  for (let j = 0; j < 70; j++) rect(rain() * W, rain() * G, 1, 1, "#6595d1");
  function layer(which, a) {
    if (a < 0.001 || !city.naturalWidth) return;
    const sy = [0, 419, 808][which],
      sh = [415, 384, 444][which];
    const bw = round((h * 1254) / sh),
      shift = round(d * [128, 565, 150][which]);
    ctx.globalAlpha = a;
    for (let i = Math.floor(shift / bw); i * bw - shift < W; i++) {
      let x = i * bw - shift;
      ctx.save();
      ctx.translate(x + (i % 2 ? bw : 0), y);
      if (i % 2) ctx.scale(-1, 1);
      ctx.drawImage(city, 0, sy, 1254, sh, 0, 0, bw, h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  const sub =
      clamp(
        (1 -
          clamp((d - milesOut - 0.28) / 0.26) +
          clamp((d - milesOut - 1) / 0.38)) *
          clamp((total - d - 0.08) / 0.28),
      ) * clamp((d - 0.71) / 0.12),
    lake = clamp((milesOut + 0.18 - d) / 0.14) * clamp((d - 1.59) / 0.088);
  if (sub < 1) layer(0, 1);
  if (lake < 1) layer(1, sub);
  layer(2, lake);
  if (y > 0) {
    let edge = ctx.createLinearGradient(0, y, 0, y + 40);
    edge.addColorStop(0, "#051749");
    edge.addColorStop(1, "#05174900");
    rect(0, y - 1, W, 42, edge);
  }
  let mx = round(W * 0.78 - 12 * d),
    my = round(y + 49);
  if (lake || (!sub && d > approach - 0.3 && d < milesOut + 0.1)) {
    ctx.globalAlpha = 1 - sub + lake;
    glow(mx, my, 45, "#61eaff70");
    disk(mx, my, 16, "#98eafd");
    disk(mx, my, 15, "#fffddf");
    for (let i = 0; i < 19; i++) {
      let xx = rain() * 21 - 11,
        yy = rain() * 20 - 9;
      if (xx * xx + yy * yy < 133)
        rect(mx + xx, my + yy, rain() * 4 + 1, rain() * 3 + 1, "#a3e8f982");
    }
    if (lake > 0)
      for (let i = 0; i < 80; i++) {
        let q = rain();
        rect(
          mx + (rain() - 0.55) * (16 + q * 43) + sin(5 * t + i) * 3,
          G - h * 0.38 + q * h * 0.38,
          2 + rain() * 10,
          1,
          i % 3 ? "#77f9ff9f" : "#fffcefa6",
        );
      }
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 13; i++) {
    let x = rain() * W,
      z = rain();
    if (sin(t * 2 + i * 7) > 0.6) sparkle(x, y + z * 35, 1, "#80ffff");
  }
  rect(0, 0, W, G, "#0d0a403a");
}
function glazing(x, y, w, h, r, lit = false) {
  const active = lit || r() > 0.59;
  rect(x - 1, y - 1, w + 2, h + 3, "#7494bb");
  rect(x - 1, y - 1, w + 2, h + 2, "#0b1a39");
  rect(x, y, w, h, active ? "#ffc068" : "#132d51");
  rect(x, y, w, h * 0.35, active ? "#f2895b" : "#153860");
  if (active) {
    rect(x + 1, y + h * 0.6, w - 2, h * 0.35, "#ffe39a");
    if (r() > 0.35) rect(x + 1, y + 1, 3, h - 2, "#ca7357");
  }
  rect(x + (w >> 1), y, 1, h, "#0c2544");
  rect(x, y + 3, w, 1, "#0c2446");
  if (active) glow(x + w / 2, y + h / 2, 15, "#ffaf5924");
}
function station(x, t) {
  at(x, G - 12, 1, 1, () => {
    for (let j = -185; j < 185; j += 80) {
      rect(j, -65, 14, 68, "#344469");
      rect(j, -64, 3, 66, "#838eab");
      poly([j - 14, -62, j, -45, j + 13, -45, j + 27, -62], "#435885");
    }
    rect(-230, -70, 450, 10, "#46557a");
    rect(-230, -70, 450, 2, "#c0b8c8");
    rect(-230, -63, 450, 3, "#151e45");
    for (let j = -114; j < 140; j += 34) {
      rect(j, -115, 3, 44, "#607b98");
      line(j, -76, j + 19, -118, "#a3abbb", 2);
    }
    rect(-143, -118, 304, 4, "#192542");
    rect(-142, -115, 302, 1, "#94ecff");
    ctx.save();
    ctx.beginPath();
    ctx.rect(-229, -111, 445, 43);
    ctx.clip();
    let off = (((t * 68 + 435) % 850) + 850) % 850;
    for (let i = 0; i < 4; i++) {
      let a = round(-230 + off - i * 135);
      if (a > 220 || a < -368) continue;
      poly(
        [
          a,
          -71,
          a,
          -93,
          a + 7,
          -99,
          a + 125,
          -99,
          a + 132,
          -94,
          a + 137,
          -76,
          a + 132,
          -71,
        ],
        "#abbfda",
      );
      rect(a + 2, -93, 129, 13, "#0e1c37");
      rect(a + 1, -78, 134, 4, "#1b7aaf");
      rect(a + 2, -74, 131, 2, "#56cc8a");
      for (let k = 1; k < 11; k++)
        rect(a + k * 11, -91, 9, 8, k % 4 ? "#ffd192" : "#76c4df");
      for (let k of [26, 90]) {
        rect(a + k, -94, 14, 23, "#617a9a");
        rect(a + k + 1, -91, 12, 11, "#304c70");
        rect(a + k + 6, -94, 1, 23, "#122547");
      }
      rect(a + 122, -94, 10, 12, "#143552");
      rect(a + 131, -79, 3, 3, "#fff2b6");
      glow(a + 132, -78, 13, "#ffbc4b90");
    }
    ctx.restore();
    rect(-113, -58, 148, 58, "#174166");
    for (let j = -109; j < 33; j += 9) {
      rect(j, -55, 6, 53, "#467998");
      rect(j, -55, 6, 19, "#75aec1");
    }
    rect(-84, -114, 116, 13, "#122541");
    rect(-84, -114, 4, 13, "#1fd49e");
    label("Northgate Station", -26, -104, 10);
    fairy(-137, -126, 288, 25, t, 6);
    rect(-134, -5, 207, 5, "#6676a1");
    rect(-154, -1, 230, 4, "#324368");
  });
}
function bridge(x, t) {
  const l = x - 0.145 * U,
    n = 0.365 * U;
  at(l, G - 3, 1, 1, () => {
    rect(0, -28, n, 30, "#14254b");
    for (let k = 0; k < 50; k++) {
      let i = (((k * 67 + (k % 2 ? 1 : -1) * t * 45) % n) + n) % n;
      rect(i, -24 + (k % 20), 8, 2, k % 2 ? "#ff6d63" : "#ffdeaa");
    }
    for (let j = 6; j < n - 4; j += 10) {
      rect(j, -32, 1, 32, "#69829a");
      line(j, -32, j + 9, -3, "#516789");
    }
    for (let j = 0; j < 2; j++) {
      let a = 6 + j * 296;
      for (let i = 0; i <= 296; i += 4) {
        let z = a + i,
          h = 46 + sin((i / 296) * PI) * 69;
        rect(z, -h - 5, 5, 7, "#3c4b68");
        rect(z, -h - 6, 5, 3, "#bfdbdd");
        if (i % 32 === 0) {
          glow(z, -h - 3, 11, bulbs[(i / 32) % 5] + "90");
          disk(z, -h - 3, 2, bulbs[(i / 32) % 5]);
        }
        if (i % 16 === 0) {
          line(z, -h, z, -2, "#788ead", 2);
          line(z + 1, -h, z + 1, -3, "#c2d3d8");
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      rect(i * 296, -54, 10, 55, "#839cb6");
      rect(i * 296, -54, 3, 55, "#c8e1e6");
    }
    for (let j = 0; j < n; j += 48) {
      rect(j, -36, 3, 36, "#94aab5");
      rect(j, -35, 1, 35, "#d0e3e6");
    }
    rect(0, -33, n, 3, "#bfd5da");
    rect(0, -30, n, 2, "#354c6d");
    rect(0, -18, n, 1, "#647da4");
    rect(0, -7, n, 3, "#637ca4");
    for (let k = 0; k < 6; k++) fairy(k * 148, -36, 148, 12, t, 6);
    rect(0, -4, n, 6, "#192543");
    rect(0, -2, n, 2, "#769db4");
  });
}
function campus(x, school) {
  at(x, G - 11, 1, 1, () => {
    let r = seed(154);
    for (let j = 0; j < 3; j++) {
      let w = school ? 103 : 126,
        l = -w * 1.5 + j * w,
        h = (school ? 62 : 74) + (j % 2) * 16;
      rect(l, -h, w, h, school ? "#743d51" : "#55657c");
      for (let k = 0; k < 3; k++) {
        rect(l, -h + 3 + k * 19, w, 13, "#152846");
        for (let a = 3; a < w - 9; a += 11)
          glazing(l + a, -h + 4 + k * 19, 8, 10, r);
      }
      rect(l - 2, -h - 1, w + 4, 3, "#a1acc4");
    }
    for (let i = 0; i < 12; i++) bush(-151 + i * 28, 3, 23, 17, r);
    if (!school) {
      rect(-69, -42, 139, 43, "#233452");
      rect(-69, -41, 4, 41, "#a7e363");
      label("North Seattle", 0, -24, 14);
      label("C O L L E G E", 0, -10, 9, "#beee83");
    } else {
      rect(-92, -37, 184, 32, "#124438");
      rect(-92, -37, 184, 2, "#eac15b");
      label("BISHOP BLANCHET", 0, -22, 12, "#ffdb67");
      label("H I G H   S C H O O L", 0, -11, 8);
    }
  });
}
function bush(x, y, w, h, r) {
  for (let i = 0; i < 38; i++) {
    let a = (r() - 0.5) * w * 1.5,
      b = r() * h * (1 - abs(a) / w);
    rect(
      x + a,
      y - b,
      3 + r() * 6,
      2 + r() * 3,
      b > h * 0.59 ? "#b9e8f5" : b > h * 0.33 ? "#0b525e" : "#05253c",
    );
  }
}
function tree(x, y, h, n) {
  let r = seed(n + 129);
  at(x, y, h / 124, h / 124, () => {
    rect(-4, -89, 8, 90, "#091833");
    rect(2, -82, 2, 82, "#204163");
    for (let j = 0; j < 20; j++) {
      let z = -125 + j * 4.6,
        rad = (j + 2) * 1.65;
      poly(
        [
          0,
          z - 11,
          -rad,
          z + 10,
          -rad / 2,
          z + 8,
          -rad * 0.7,
          z + 12,
          0,
          z + 8,
          rad,
          z + 13,
          rad * 0.8,
          z + 7,
          rad,
          z + 7,
        ],
        "#071937",
      );
      for (let k = 0; k < 6; k++) {
        let a = (r() - 0.5) * rad * 2,
          b = (abs(a) / rad) * 14;
        rect(
          a,
          z + b - 5,
          3 + r() * 6,
          2 + r() * 4,
          r() > 0.5 ? "#0d2441" : "#0c2b4c",
        );
        if (a > 0) rect(a, z + b, 4, 1, "#12516a");
      }
    }
    for (let a = 0; a < 5; a++) {
      let u = 10 + a * 5;
      fairy(-u, -114 + a * 19, u * 2, a + 3, n, 6);
      rect(-u, -115 + a * 19, u * 0.8, 2, "#acceef");
    }
    sparkle(0, -134, 6, "#ffdc72");
    bush(0, 0, 25, 15, r);
  });
}
function light(x, y) {
  rect(x - 2, y - 97, 4, 98, "#101839");
  rect(x + 1, y - 93, 1, 91, "#54648b");
  rect(x - 5, y - 8, 10, 9, "#141b40");
  line(x, y - 87, x + 12, y - 98, "#394969", 2);
  rect(x - 1, y - 98, 24, 2, "#455576");
  rect(x + 15, y - 98, 15, 5, "#182247");
  rect(x + 16, y - 94, 13, 2, "#fff3b4");
  poly(
    [x + 16, y - 92, x + 29, y - 92, x + 65, y + 9, x - 21, y + 9],
    "#ffd48a0c",
  );
  disk(x, y - 75, 7, "#007553");
  disk(x, y - 75, 4, "#111633");
  rect(x - 5, y - 70, 10, 3, "#ff4353");
  glow(x + 22, y - 92, 32, "#ffae4680");
  glow(x + 22, y - 92, 12, "#ffdd8dd6");
}
function streetSign(x, txt) {
  let w = txt.length * 5.35 + 12;
  rect(x - 1, G - 88, 3, 85, "#122040");
  rect(x, G - 88, 1, 85, "#8babbb");
  rect(x - w / 2 - 1, G - 87, w + 2, 16, "#a8ded7");
  rect(x - w / 2, G - 86, w, 14, "#096054");
  label(txt, x, G - 76, 9);
}
function dock(x) {
  at(x, G - 18, 1, 1, () => {
    rect(-66, -16, 172, 4, "#2f2d49");
    rect(-66, -17, 172, 1, "#ac8a75");
    for (let a = -65; a < 103; a += 28) rect(a, -22, 3, 13, "#151d38");
    for (let a of [-25, -12]) {
      rect(a, -47, 2, 32, "#507191");
      rect(a, -47, 1, 30, "#8cc7d4");
    }
    rect(-50, -36, 43, 3, "#c4dee2");
    rect(-26, -48, 16, 2, "#86b6c6");
    for (let a = -33; a < -16; a += 4) rect(-24, a, 11, 1, "#99d3d2");
  });
}
function bench(x) {
  rect(x - 22, G - 26, 44, 5, "#945258");
  rect(x - 22, G - 20, 44, 3, "#b6735e");
  for (let a of [-18, 16]) rect(x + a, G - 27, 2, 22, "#18203b");
  rect(x - 24, G - 14, 48, 4, "#613646");
  rect(x - 24, G - 14, 48, 1, "#ffc783");
}
const signs = [
  [0.2, "I-5"],
  [0.43, "N 100th St"],
  [0.49, "College Way N"],
  [0.626, "N 97th St"],
  [0.75, "N 95th St"],
  [0.82, "Wallingford Ave N"],
  [0.96, "N 92nd St"],
  [1.06, "N 90th St"],
  [1.3, "N 85th St"],
  [1.45, "N 82nd St"],
  [1.55, "N 80th St"],
  [1.66, "Green Lake Trail"],
  [1.9, "Green Lake"],
  [2.15, "East Beach"],
];
function paintWorld(d, t, walk, px) {
  background(d, t);
  atmosphere(d, t);
  const slope = routeGrade(d) * min(1, 450 / W);
  ctx.transform(1, slope, 0, 1, 0, -slope * px);
  rect(0, G - 8, W, H - G + 100, "#071331");
  const X = (p) => round(px + (p - d) * U),
    deck = clamp((d - 0.06) * 25) * clamp((0.43 - d) * 24);
  if (d < 0.35) station(X(0.011), t);
  if (d > 0.18 && d < 0.99) campus(X(0.596), false);
  if (d > 1.11 && d < 1.65) campus(X(1.405), true);
  if (d > 1.83) dock(X(2.17));
  for (let i = 0; i < 27; i++) {
    let p = 0.465 + i * 0.077,
      x = X(p);
    if (
      x < -85 ||
      x > W + 85 ||
      abs(p - 0.596) < 0.035 ||
      abs(p - 1.405) < 0.042
    )
      continue;
    if (p < 1.66 || i % 3 === 1) tree(x, G - 5, 83 + ((i * 27) % 60), i * 19);
    if (p > 1.66 && i % 2 === 0) bench(x);
  }
  if (d < 0.82) bridge(X(0.228), t);
  district(d, t, X);
  passers(d, t);
  rect(0, G - 6, W, 7, "#101d44");
  rect(0, G - 5, W, 1, "#536d97");
  for (let i = 0; i < 28; i++) {
    let p = 0.059 + i * 0.091,
      x = X(p);
    if (
      x < -76 ||
      x > W + 45 ||
      abs(p - 0.596) < 0.035 ||
      abs(p - 1.405) < 0.042
    )
      continue;
    light(x, G - 4);
  }
  for (let [p, s] of [
    ...signs,
    ...stages.filter((v, i) => i % 2 === 0).map(([p, l]) => [p + approach, l]),
    ...returning
      .filter((v, i) => ![3, 8, 9, 10].includes(i))
      .map(([p, l]) => [p + milesOut, l]),
  ]) {
    let x = X(p);
    if (x > -70 && x < W + 70) streetSign(x, s);
  }
  let path = ctx.createLinearGradient(0, G, 0, H);
  path.addColorStop(0, "#313e70");
  path.addColorStop(0.22, "#162452");
  path.addColorStop(1, "#060c2b");
  rect(0, G, W, H - G + 100, path);
  rect(0, G - 3, W, 5, "#9bccec");
  rect(0, G - 3, W, 2, "#e6fcff");
  rect(0, G + 5, W, 1, "#556187");
  let q = seed(996);
  for (let i = 0; i < 230; i++) {
    let x = (((q() * 760 - walk) % 760) + 760) % 760,
      y = G + q() * (H - G) * 0.95;
    rect(
      x,
      y,
      1 + q() * 20,
      1,
      ["#767fbc50", "#232046b0", "#4c619661", "#2892bf52", "#050d2e93"][i % 5],
    );
  }
  for (let i = 0; i < 6; i++) {
    let x = (((i * 203 - walk * 0.98) % 1218) + 1218) % 1218;
    for (let j = 0; j < 24; j++)
      rect(
        x + q() * 35,
        G + q() * min(H - G, 58),
        q() * 24,
        1,
        i % 2 ? "#ff927b55" : "#33c5d96c",
      );
  }
  if (deck > 0) {
    ctx.globalAlpha = deck;
    for (let i = 0; i < 14; i++)
      line(i * 73 - (walk % 73), G, i * 73 - 21 - (walk % 73), H, "#0406207a");
    ctx.globalAlpha = 1;
  }
  if (d > 1.65 && d < milesOut + 0.15) {
    for (let i = -1; i < 12; i++)
      rect(i * 80 - (walk % 80), G + 22, 39, 2, "#bcc0b0ad");
  }
  // Snow and ice pass the camera more quickly than the skyline.
  for (let i = 0; i < 27; i++) {
    let x = (((q() * 800 - walk * 1.24) % 800) + 800) % 800;
    let y = G + q() * 49;
    rect(x, y, 3, 1, "#a2d9f5ce");
    rect(x + 1, y - 2, 2, 2, "#e9f6ff8f");
  }
}
function cafe(x, name, hardware, t) {
  at(x, G - 8, 1, 1, () => {
    const r = seed(83);
    rect(-85, -100, 170, 101, "#291c39");
    rect(-83, -97, 166, 97, hardware ? "#875044" : "#385364");
    for (let i = 0; i < 7; i++) glazing(-76 + 22 * i, -91, 16, 19, r);
    rect(-87, -101, 174, 4, "#c5deed");
    rect(-85, -68, 170, 18, hardware ? "#9e2943" : "#17453e");
    label(name, 0, -55, 12, "#fff5d6");
    for (let i = 0; i < 5; i++) glazing(-78 + i * 32, -42, 27, 41, r, true);
    for (let k = 0; k < 21; k++)
      rect(
        -84 + k * 8,
        -49,
        8,
        k % 2 ? 9 : 11,
        k % 2 ? "#ffefd5" : hardware ? "#c6354b" : "#077c71",
      );
    rect(-13, -42, 27, 43, "#1c3041");
    rect(-10, -38, 21, 24, "#ffb25a");
    rect(6, -15, 2, 5, "#fedd9b");
    fairy(-83, -72, 166, 16, t, 3);
    for (let i of [-42, 47]) {
      rect(i - 12, -14, 24, 4, "#48213a");
      rect(i, -12, 3, 11, "#371f33");
      rect(i - 5, -20, 7, 6, "#fff4cc");
      rect(i + 2, -19, 3, 4, "#ffe2c4");
      for (let k = 0; k < 5; k++)
        rect(i - 2 + sin(t * 4 + k) * 2, -20 - k * 2, 2, 2, "#fff5cb9d");
    }
  });
}
function metro(x, t) {
  at(x, G - 8, 1, 1, () => {
    rect(-58, -37, 119, 34, "#184e57");
    rect(-54, -40, 102, 4, "#c8cbce");
    rect(-42, -43, 62, 3, "#eae2da");
    rect(-57, -36, 116, 19, "#092746");
    rect(-58, -17, 118, 9, "#178277");
    rect(-58, -8, 119, 5, "#eeba4b");
    for (let k = 0; k < 9; k++) {
      let a = k * 13 - 56;
      rect(a, -33, 11, 13, k % 3 ? "#85a6bc" : "#ffbf74");
      if (k % 3) {
        disk(a + 6, -25, 3, "#283045");
        rect(a + 2, -23, 9, 3, "#16253f");
      }
    }
    for (let a of [-14, 40]) {
      rect(a, -33, 11, 29, "#132039");
      rect(a + 1, -31, 4, 24, "#6f99af");
      rect(a + 6, -31, 4, 24, "#6997b3");
    }
    label("METRO", 15, -10, 7);
    rect(-52, -35, 24, 9, "#121b33");
    label("62", -41, -28, 7, "#ffcb52");
    for (let i of [-39, 30]) {
      disk(i, -5, 7, inkBus);
      disk(i, -5, 4, "#978ca0");
      rect(i + 2 * cos(t * 8), -5 + 2 * sin(t * 8), 1, 1, "#fff");
    }
    glow(60, -12, 13, "#ffd6849d");
    rect(58, -12, 3, 3, "#ffedd5");
  });
}
const inkBus = "#080d26";
function reservoir(x, t) {
  at(x, G - 15, 1, 1, () => {
    for (let i of [-24, 24]) {
      rect(i, -95, 5, 97, "#6384a1");
      line(i, -90, -i, 0, "#617592", 2);
      rect(i + 1, -94, 1, 94, "#b0c5d8");
    }
    rect(-32, -124, 64, 41, "#5997ad");
    rect(-29, -123, 7, 40, "#8bc1c9");
    rect(17, -123, 13, 39, "#417e96");
    poly([-35, -122, 0, -132, 35, -122], "#cbdeed");
    rect(-33, -86, 67, 3, "#abc3d1");
    rect(-32, -118, 64, 1, "#a5d6e0");
    poly(
      [
        0, -115, 3, -109, 9, -113, 7, -106, 14, -107, 9, -101, 12, -98, 1, -99,
        1, -92, -1, -92, -1, -99, -12, -98, -8, -101, -14, -107, -7, -106, -9,
        -113, -3, -109,
      ],
      "#d34b3e",
    );
    fairy(-31, -87, 62, 9, t);
  });
}
function ducks(x, t) {
  for (let i = 0; i < 4; i++) {
    let a = x - i * 18 + sin(t) * 5,
      b = G - 42 - (i % 2) * 3 + sin(t * 4 + i) * 1.5;
    rect(a - 10, b + 3, 20, 1, "#8eeaf8");
    rect(a - 8, b + 6, 11, 1, "#5dc6ff");
    rect(a - 7, b - 3, 13, 6, "#d3a677");
    rect(a - 8, b - 3, 10, 4, "#704453");
    rect(a + 4, b - 6, 4, 6, "#f8f3c5");
    disk(a + 6, b - 7, 4, i ? "#926043" : "#078765");
    rect(a + 7, b - 8, 1, 1, "#050924");
    rect(a + 9, b - 6, 4, 2, "#ffae39");
  }
}
function district(d, t, X) {
  let a = d - approach,
    b = d - milesOut;
  if (a > -0.64 && b < 0.12) {
    if (a > 0.28 && a < 1.12) {
      let x = X(approach + 0.73);
      at(x, G - 16, 1, 1, () => {
        for (let i = 0; i < 7; i++) {
          rect(-94 + i * 3, -12 - i * 4, 173 - i * 3, 5, "#8293a7");
          rect(-94 + i * 3, -12 - i * 4, 173 - i * 3, 2, "#c7d9eb");
        }
        rect(-69, -57, 140, 18, "#164568");
        label("GREEN LAKE  ·  AQUA THEATER", 0, -44, 9);
        fairy(-69, -58, 140, 15, t, 3);
      });
    }
    if (abs(b) < 0.32) dock(X(milesOut + 0.013));
    for (let i = 0; i < 16; i++) {
      let p = approach - 0.38 + i * 0.209,
        x = X(p);
      if (x < -120 || x > W + 120) continue;
      if (i % 2 === 0) ducks(x, t);
      else bench(x);
      if (i > 2 && i % 3 === 0) fir(x - 58, G - 7, 86, t);
    }
  }
  if (b < -0.1) return;
  const shopsOnRoute = [
    [0.25, "KEYBANK", true],
    [0.77, "ROOSEVELT  ·  LINK", false],
    [1.27, "COFFEE", false],
    [2.01, "CLOUD CITY COFFEE", false],
    [2.14, "MAPLE LEAF HARDWARE", true],
  ];
  for (let [p, n, h] of shopsOnRoute) {
    let x = X(p + milesOut);
    if (x > -110 && x < W + 110) cafe(x, n, h, t);
  }
  if (abs(b - 1.85) < 0.34) reservoir(X(milesOut + 1.85), t);
  for (let i = 0; i < 39; i++) {
    let p = i * 0.085 + 0.19,
      x = X(p + milesOut);
    if (
      x < -65 ||
      x > W + 65 ||
      p > total - milesOut - 0.12 ||
      shopsOnRoute.some(([u]) => abs(u - p) < 0.052) ||
      abs(1.85 - p) < 0.05
    )
      continue;
    if (i % 3 === 0) fir(x, G - 7, 100 + (i % 5) * 7, t);
    else if (i % 2) tree(x, G - 8, 88 + (i % 5) * 11, i);
    else light(x, G - 6);
  }
  for (let p of [0.62, 1.55, 2.75]) {
    let x = round(PX + (milesOut + p - d) * U * 1.37);
    if (x > -68 && x < W + 68) metro(x, t);
  }
  if (total - d < 0.35) station(X(total + 0.02), t);
}
function passers(d, t) {
  for (let n = 1; n < 19; n++) {
    const x = round(PX + (n * 0.448 + 0.134 - d) * U * 1.29);
    if (x < -30 || x > W + 30) continue;
    at(x, G - 9, 0.79, 0.79, () => {
      let a = sin(t * 11 + n),
        c = n % 2 ? "#c36378" : "#77a5d1";
      for (let i of [1, -1]) {
        line(0, -18, i * a * 8, -10, "#101839", 5);
        line(i * a * 8, -10, i * a * 9 + 3, 0, "#1d2041", 3);
        rect(i * a * 9 - 1, -2, 7, 2, "#b0abbc");
        line(-2, -29, i * a * 6, -22, c, 4);
        line(i * a * 6, -22, i * a * 7 - 5, -25, c, 3);
      }
      line(0, -17, -3, -29, c, 10);
      line(-4, -23, 4, -24, "#cff6c1", 2);
      disk(-4, -37, 6, "#cb896f");
      rect(-11, -43, 14, 6, "#394b69");
      rect(-12, -39, 16, 2, "#abafcf");
    });
  }
}
function atmosphere(d, t) {
  let evening = clamp(1 - d / (approach - 0.4)),
    dawn = clamp((d - milesOut - 0.66) / (total - milesOut - 0.66));
  let warmth = max(evening, dawn);
  if (warmth <= 0) return;
  let h = G,
    y = round(G - min(248, h) * (0.42 + warmth * 0.24));
  ctx.globalAlpha = warmth;
  let g = ctx.createLinearGradient(0, 0, 0, G);
  g.addColorStop(0, dawn ? "#367fcebe" : "#482765da");
  g.addColorStop(0.42, dawn ? "#ff9a89d6" : "#ed5681db");
  g.addColorStop(0.65, "#ffac5d95");
  g.addColorStop(1, "#ff818024");
  rect(0, 0, W, G, g);
  const x = dawn ? W * 0.65 : W * 0.73;
  glow(x, y, 74, "#ff9d50d9");
  disk(x, y, 16, "#ffed9d");
  for (let i = 0; i < 14; i++) {
    let a = (47 * i + t * 3) % W,
      b = y + 22 - (i % 7) * 6;
    rect(a, b, 13 + i * 3, 2, "#ffdcaa88");
    rect(a - 10, b - 2, 28, 1, "#ffa47b77");
  }
  ctx.globalAlpha = 1;
}

export { U, paintWorld };
