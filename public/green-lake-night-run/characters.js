import { approach, itinerary, lap, milesOut, spot, total } from "./route.js";
import {
  H,
  PI,
  W,
  abs,
  at,
  clamp,
  cos,
  ctx,
  disk,
  fairy,
  fir,
  flakes,
  ginger,
  glow,
  icons,
  knit,
  label,
  line,
  logo,
  max,
  min,
  poly,
  rect,
  round,
  seed,
  sin,
  sparkle,
} from "./art.js";

const ink = "#090c2c",
  coral = "#fa442f",
  ember = "#ff942f",
  sea = "#00bec0",
  pale = "#72fff2";
function sprite(rows, colors) {
  const c = document.createElement("canvas");
  c.width = max(...rows.map((a) => a.length));
  c.height = rows.length;
  let pen = c.getContext("2d");
  rows.forEach((row, i) => {
    for (let j = 0; j < row.length; j++)
      if (colors[row[j]]) {
        pen.fillStyle = colors[row[j]];
        pen.fillRect(j, i, 1, 1);
      }
  });
  return c;
}
const face = sprite(
  [
    ".....######.....",
    "...##OOOOOO##...",
    "..#OyyyyyOOOO#..",
    ".#OyOOOROOOOOO#.",
    ".#OORRROOyyOOR#.",
    "#ORRROOOROOROOO#",
    "#ORRROORsRORROO#",
    "#RRRROsssfRffRR#",
    "#RDRROsfffff##R.",
    ".#DDRsfsfffffw#.",
    ".#DRRsfffsfffI#.",
    "..#DDRsfffffshf#",
    "...#DRssffhfff#.",
    "....##ssfffrrf#.",
    ".....#sssssff#..",
    "....#ssff###....",
  ],
  {
    "#": ink,
    O: "#fa5423",
    y: "#ffb838",
    R: "#d52b28",
    D: "#8c1c37",
    s: "#f49061",
    f: "#ffcf93",
    I: "#063550",
    w: "#f2f9ff",
    h: "#ff9775",
    r: "#9a393b",
  },
);
const pawHead = sprite(
  [
    "k...........e.",
    "kp........pek.",
    "kppkkkkkkpekk.",
    "kkkkkkkkkkkkk.",
    "kklkkkkkkkkkk.",
    "kklkkkyykkkyk.",
    "kkkkkkywkkkyk.",
    "kkkkkkkkkkkksk",
    ".kkkkkkllkllk.",
    "..kkkkkkkkkk..",
  ],
  {
    k: "#060719",
    l: "#282347",
    p: "#bc4f79",
    e: "#8cb9eb",
    w: "#fff9c3",
    y: "#ffe356",
    s: "#ff8787",
  },
);
function cord(x, y, b, c, w) {
  line(x, y, b, c, ink, w + 2);
  disk(x, y, w / 2 + 1, ink);
  disk(b, c, w / 2 + 1, ink);
}
function fillCord(x, y, b, c, w, color) {
  line(x, y, b, c, color, w);
  disk(x, y, w / 2, color);
  disk(b, c, w / 2, color);
}
// Eight foot placements per stride. A separate pose gives the airborne leg lift.
const runFrames = [
  [10, 11, 11, 27],
  [7, 12, 1, 28],
  [-1, 14, -9, 26],
  [-7, 12, -21, 17],
  [-5, 12, -20, 10],
  [3, 12, -8, 4],
  [11, 7, 1, 14],
  [14, 5, 14, 18],
];
function runner(x, y, t, air, fire, dir, hurt, stand = false, kick = -2) {
  let step = Math.floor(t * 15) % 8,
    bob = air
      ? 0
      : stand
        ? round(sin(t * 3))
        : round(cos(((step - 1) * PI) / 2) * 1.6);
  at(x, y - 31 + bob, dir, 1, () => {
    if (hurt > 0 && Math.floor(hurt * 13) % 2) ctx.globalAlpha = 0.45;
    const arm = sin(((step + 2) * PI) / 4);
    function leg(front) {
      let [kx, ky, ax, ay] = stand
        ? front
          ? [3, 15, 6, 28]
          : [-4, 14, -7, 28]
        : air
          ? front
            ? [14, 4, 10, 17]
            : [-6, 11, -17, 6]
          : runFrames[(step + (front ? 0 : 4)) % 8];
      let u = kick - (front ? 0 : 0.58);
      if (stand && u > -0.24 && u < 0.25) {
        let v = sin(((u + 0.24) / 0.49) * PI);
        kx += v * 11;
        ky -= v * 4;
        ax += v * 17;
        ay -= v * 7;
      }
      if (ay > 25) ay = min(ay, 28 - bob);
      let c = front ? "#292750" : "#191838";
      cord(0, 0, kx, ky, 6);
      cord(kx, ky, ax, ay, 4);
      fillCord(0, 0, kx, ky, 6, c);
      fillCord(kx, ky, ax, ay, 4, c);
      line(1, -2, kx + 2, ky - 1, front ? "#575385" : "#313466", 1.5);
      line(kx + 1, ky, ax + 1, ay - 2, front ? "#454176" : "#393765", 1.2);
      rect(ax - 2, ay - 1, 5, 3, "#fbab7d");
      if (u >= 0) {
        rect(ax - 3, ay - 1, 9, 5, "#fff4d4");
        rect(ax - 2, ay, 5, 1, coral);
        return;
      }
      ctx.save();
      ctx.translate(ax, ay);
      if (ax < kx - 8) ctx.rotate(0.98);
      else if (ay < 24) ctx.rotate(0.31);
      rect(-3, 0, 12, 5, ink);
      rect(-2, 0, 7, 4, front ? coral : "#a73348");
      rect(5, 2, 3, 2, ember);
      rect(0, 1, 4, 1, "#ffe8bb");
      rect(-2, 3, 11, 1, front ? "#fffcdf" : "#a39fce");
      rect(-1, 4, 5, 1, "#7fe5ff");
      ctx.restore();
    }
    leg(false);
    leg(true);
    function sleeve(front) {
      let u = front ? -arm : arm;
      let ex = stand ? (front ? -4 : 6) : 4 + u * 9,
        ey = stand ? -8 : -11 + cos(u * 1.5) * 3;
      let hx = stand ? (front ? -2 : 9) : ex + 6 + 4 * (1 - u),
        hy = stand ? 0 : ey - 6 - 4 * u;
      if (fire && front) {
        ex = 14;
        ey = -16;
        hx = 26;
        hy = -17;
      }
      let main = front ? "#0cacb4" : "#006380";
      cord(4, -18, ex, ey, 6);
      cord(ex, ey, hx, hy, 4);
      fillCord(4, -18, ex, ey, 6, main);
      fillCord(ex, ey, hx, hy, 4, main);
      line(5, -20, ex + 1, ey - 2, front ? "#57faf1" : "#148f98", 1.5);
      line(ex, ey - 1, hx, hy - 2, sea, 1.4);
      rect(hx - 2, hy - 3, 6, 6, ink);
      rect(hx - 1, hy - 2, 4, 4, "#ffb576");
      rect(hx - 1, hy - 2, 3, 1, "#ffe0a4");
    }
    sleeve(false);
    poly([-6, -8, 7, -9, 6, 2, -5, 3, -6, 0], ink);
    poly([-4, -9, 6, -9, 5, -4, -4, -4], "#ed845e");
    poly([-4, -20, 6, -24, 12, -16, 8, -5, -7, -6, -3, -12], ink);
    poly([-3, -18, 6, -22, 10, -16, 6, -7, -5, -8, -2, -12], "#009797");
    poly([6, -20, 9, -16, 5, -8, 1, -10], "#12c9bc");
    line(7, -19, 5, -9, "#9bffea", 1);
    rect(-6, -8, 13, 2, "#026077");
    rect(-6, -9, 13, 1, "#36d8c6");
    // The ponytail moves with the runner's stride, with a few brighter strands.
    let f = sin(t * 12),
      k = cos(t * 12),
      yy = air ? -4 : 0;
    poly(
      [
        1,
        -35,
        -6,
        -40,
        -13,
        -41 + f * 2,
        -23,
        -37 + k * 2,
        -34,
        -40 + f * 4,
        -30,
        -35 + f * 4,
        -35,
        -31 + f * 3,
        -28,
        -28 + f * 4,
        -34,
        -23 + k * 3 + yy,
        -24,
        -24 + f * 3,
        -16,
        -29,
        -8,
        -31,
        0,
        -29,
      ],
      ink,
    );
    poly(
      [
        0,
        -34,
        -7,
        -39,
        -13,
        -40 + f * 2,
        -23,
        -36 + k * 2,
        -32,
        -38 + f * 4,
        -27,
        -33 + f * 4,
        -33,
        -31 + f * 3,
        -26,
        -29 + f * 4,
        -32,
        -24 + k * 3 + yy,
        -24,
        -26 + f * 3,
        -16,
        -30,
        -7,
        -33,
        0,
        -30,
      ],
      "#b42038",
    );
    poly(
      [
        0,
        -34,
        -8,
        -39,
        -13,
        -40 + f * 2,
        -23,
        -36 + k * 2,
        -31,
        -38 + f * 4,
        -23,
        -33 + f * 3,
        -11,
        -36,
        -21,
        -31,
        -29,
        -29 + k * 3,
        -19,
        -29,
        -8,
        -34,
      ],
      coral,
    );
    line(-5, -37, -12, -39 + f * 2, "#ffb43c", 2);
    line(-12, -39 + f * 2, -23, -35 + k * 2, ember, 2);
    line(-24, -35 + k * 2, -31, -38 + f * 4, ember);
    line(-15, -32, -26, -28 + f * 3, ember);
    rect(-3, -37, 3, 6, "#00efe6");
    ctx.drawImage(face, 0, -37);
    poly([-11, -19, -8, -25, 3, -25, 8, -21, -2, -16], ink);
    poly([-9, -20, -7, -24, 2, -24, 6, -21, -2, -18], "#006c7c");
    line(-8, -23, 2, -24, "#3ff0d2", 2);
    line(2, -24, 6, -21, pale, 1.4);
    sleeve(true);
    if (fire) {
      glow(28, -17, 13, "#49ffeaa3");
      sparkle(29, -18, 4, "#fffee6");
    }
  });
}
function kitty(x, y, t, dir, n, shoot, stand = false) {
  const tint = n ? "#c38bff" : "#ff548a",
    c = "#07071d",
    f = stand ? 0 : sin(15 * t + n * 2);
  at(x, y - 9 - abs(f) * 2, dir, 1, () => {
    let py = stand ? sin(t * 4) * 2 : f * 3;
    let points = [
      [-7, -1],
      [-13, -5 + py],
      [-20, -8 + py],
      [-25, -7 + py],
      [-26, -4 + py],
    ];
    for (let i = 1; i < 5; i++) {
      let [a, b] = points[i - 1],
        [l, j] = points[i];
      fillCord(a, b, l, j, 3, "#0b0b24");
      line(a, b - 2, l, j - 2, "#6f9cc7");
    }
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        let sx = i * 7,
          sy = 1;
        let kx = sx + i * (f * 5 + j * 2),
          ky = 5 + (i === 1 ? 1 : -1) * j;
        let fx = kx + i * (3 * f + j * 2),
          fy = 9 + (1 - abs(f)) * sin(t * 15) * j;
        if (stand) {
          fx = kx = sx + 2 * j;
          fy = 9;
        }
        fillCord(sx, sy, kx, ky, 4, c);
        fillCord(kx, ky, fx, fy, 3, c);
        rect(fx, fy - 1, 3, 2, "#07071e");
      }
    fillCord(-7, 0, 7, -1, 9, c);
    line(-8, -5, 6, -6, "#6096cc", 1.3);
    knit(n);
    line(8, -7, 10, 0, tint, 3);
    rect(10, 0, 2, 2, "#ffcf43");
    ctx.drawImage(pawHead, 6, -13);
    if (shoot > 0) {
      glow(14, -8, 16, tint + "98");
      sparkle(19, -8, 3, "#fffdd1");
    }
  });
}
function demon(x, y, t, kind, hit = 0, dir = 1) {
  const big = kind > 2,
    tough = kind === 2,
    flame = kind === 1;
  let edge =
      kind === 4
        ? "#ff526c"
        : flame
          ? "#f77558"
          : tough
            ? "#bd4af4"
            : "#a65bff",
    mid = kind === 4 || flame ? "#b52859" : tough ? "#761f87" : "#622bcd",
    shade = flame ? "#6c1543" : "#331465",
    eyes = hit > 0 ? "#ffffff" : "#ffbf59";
  const s = big ? min(3, W / 105) : tough ? 1.24 : 1;
  glow(x, y, s * 30, edge + "80");
  at(x, y, -dir * s, s, () => {
    let pulse = sin(t * 9),
      lift = 5 * pulse;
    for (let i = 0; i < 3; i++) {
      let j = i * 6 - 6;
      poly(
        [
          -3,
          j - 5,
          -20,
          j - 4 + sin(i + t * 7) * 4,
          -38 - i * 3,
          j + cos(i + t * 6) * 5,
          -22,
          j + sin(i + t * 7) * 6,
          -5,
          j + 5,
        ],
        i % 2 ? mid : edge + "ba",
      );
    }
    if (big || !flame)
      for (let a of [-1, 1])
        at(0, 0, a, 1, () => {
          let u = big ? 36 : 24;
          poly(
            [
              7,
              -3,
              17,
              -14 - lift,
              u,
              -18 - lift,
              u - 4,
              -10 - lift,
              u - 2,
              4 - lift,
              18,
              1,
              15,
              7,
              8,
              9,
            ],
            ink,
          );
          poly(
            [
              9,
              -2,
              18,
              -13 - lift,
              u - 2,
              -16 - lift,
              u - 6,
              -9 - lift,
              u - 4,
              1 - lift,
              18,
              -1,
              15,
              4,
              8,
              7,
            ],
            mid,
          );
          line(12, -4, 19, -13 - lift, edge, 1.4);
          line(19, -13 - lift, u - 2, -16 - lift, edge, 1.4);
          line(19, -12 - lift, 19, 0, shade, 2);
        });
    for (let a of [-1, 1])
      at(0, 0, a, 1, () => {
        let n = big ? 26 : 20;
        poly([3, -7, 8, -13, 13, -n, 15, -12, 14, -5, 7, -1], ink);
        poly([6, -8, 10, -13, 13, -n + 2, 13, -9, 10, -5], edge);
        rect(10, -11, 4, 2, mid);
        let p = 14 + pulse * 2;
        line(7, 5, p, 11, ink, 5);
        line(7, 5, p, 11, mid, 3);
        for (let i = 0; i < 3; i++)
          rect(p - 2 + i * 2, 11, 1, 3 + sin(i), edge);
      });
    poly(
      [-12, -6, -7, -12, 5, -13, 13, -6, 13, 5, 8, 12, 0, 16, -8, 11, -13, 4],
      ink,
    );
    poly(
      [-11, -6, -6, -11, 5, -12, 12, -5, 12, 4, 7, 11, 0, 14, -8, 9, -12, 3],
      hit > 0 ? "#ffe2ec" : mid,
    );
    poly(
      [-10, -5, -3, -8, 4, -8, 11, -4, 10, 5, 5, 10, 0, 12, -8, 8, -10, 2],
      hit > 0 ? "#e672b2" : "#180c39",
    );
    line(-6, -10, 4, -11, edge, 2);
    for (let a of [-1, 1])
      at(0, 0, a, 1, () => {
        poly([1, 0, 9, -4, 7, 2, 4, 3], coral);
        poly([2, 0, 8, -2, 6, 1, 4, 2], eyes);
      });
    poly([-6, 4, -2, 6, 0, 5, 2, 6, 7, 4, 4, 8, 0, 10, -4, 8], "#ff4b44");
    for (let i = -1; i < 2; i++) rect(3 * i, 6 + (i === 0 ? 1 : 0), 1, 2, eyes);
    if (big) {
      poly(
        [-10, -13, -11, -21, -4, -16, 0, -24, 4, -16, 11, -21, 10, -13],
        "#ffb037",
      );
      rect(-1, -17, 3, 4, "#fb3962");
    }
  });
}

// All scenes use a common 480 by 270 stage, centered on the action.
const introLength = 24.2,
  endingLength = 16;
function ease(v) {
  v = clamp(v);
  return v * v * (3 - 2 * v);
}
function grad(y, h, top, base) {
  let g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, base);
  return g;
}
function stageScene(paint) {
  rect(0, 0, W, H, "#030823");
  const tall = W < H;
  if (tall) {
    flakes(1, W, H, 95);
    let side = min(W * 0.6, (H - W * 0.77) * 0.96);
    if (side > 80)
      ctx.drawImage(
        logo,
        (W - side) / 2,
        (H - W * 0.79) / 4 - side * 0.14,
        side,
        side * 0.34,
      );
  }
  let z = min(W / (tall ? 345 : 420), H / 270);
  at(W / 2, H / 2, z, z, () => {
    ctx.translate(-240, -135);
    ctx.beginPath();
    ctx.rect(-200, 0, 880, 270);
    ctx.clip();
    paint();
  });
}
function gift(x, y, w, c, b) {
  rect(x, y - w * 0.76, w, w * 0.76, c);
  rect(x, y - w * 0.76, w, 8, "#240f384d");
  rect(x - 2, y - w * 0.87, w + 4, w * 0.2, c);
  rect(x + w * 0.42, y - w * 0.87, w * 0.17, w * 0.87, b);
  for (let s of [-1, 1])
    at(x + w / 2, y - w * 0.87, s, 1, () =>
      poly([0, 0, 6, -7, 12, -6, 12, -2, 2, 0], b),
    );
}
function hearth(t, dawn = false) {
  const r = seed(431);
  rect(
    -200,
    0,
    880,
    208,
    grad(0, 215, dawn ? "#3c264d" : "#181632", "#80404a"),
  );
  for (let i = -180; i < 680; i += 18) {
    rect(i, 0, 2, 203, "#ffb27c11");
    rect(i + 3, 0, 1, 203, "#120c2344");
  }
  rect(-200, 178, 880, 28, "#331d35");
  rect(-200, 181, 880, 3, "#b35d49");
  rect(-200, 199, 880, 4, "#120e26");
  rect(-200, 203, 880, 69, grad(202, 65, "#a14b3c", "#351a34"));
  for (let i = 0; i < 5; i++) {
    let y = 204 + i * 9 + i * i * 1.6;
    rect(-200, y, 880, 2, "#45192e");
    for (let j = -3; j < 8; j++) rect(j * 85 + i * 19, y, 2, 14, "#552039");
  }
  for (let j = 0; j < 170; j++)
    rect(r() * 530 - 25, 205 + r() * 60, 6 + r() * 58, 1, "#ffb77929");
  glow(359, 147, 200, "#ef742764");
  // Moonlit city and snow beyond a deeply recessed window.
  at(123, 33, 1, 1, () => {
    rect(-9, -8, 145, 125, "#301c35");
    rect(-5, -5, 137, 119, "#b66954");
    rect(
      0,
      0,
      127,
      107,
      grad(0, 108, dawn ? "#3b5998" : "#081651", dawn ? "#ffb971" : "#2772b5"),
    );
    glow(86, 31, 34, dawn ? "#ffaf79c4" : "#99eeff90");
    disk(86, 31, 13, dawn ? "#ffdfa0" : "#fffdde");
    for (let i = 0; i < 46; i++) rect(r() * 125, r() * 80, 1, 1, "#e0fffe");
    for (let i = 0; i < 14; i++) {
      let x = i * 9,
        y = 60 + r() * 31;
      rect(x, y, 10, 107 - y, "#121939");
      for (let j = 0; j < 5; j++)
        if (r() > 0.4) rect(x + 1, y + 4 + j * 5, 4, 2, "#ffce68");
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 127, 107);
    ctx.clip();
    flakes(t, 127, 107, 55);
    ctx.restore();
    for (let i of [40, 83]) {
      rect(i, 0, 4, 109, "#22142b");
      rect(i + 1, 0, 1, 108, "#945356");
    }
    rect(0, 50, 127, 4, "#3f2341");
    rect(-10, 106, 149, 7, "#cf805a");
    rect(-10, 110, 149, 7, "#461c30");
    for (let i of [-1, 1])
      at(i === 1 ? 0 : 127, 0, i, 1, () => {
        poly([-12, -13, 30, -13, 13, 57, 20, 112, -16, 114], "#781934");
        poly([0, -11, 22, -11, 8, 57, 12, 112, 2, 112], "#bc2e44");
        rect(-10, 57, 25, 5, "#ffb956");
      });
  });
  rect(50, 65, 48, 126, "#180f29");
  rect(54, 69, 40, 122, "#613442");
  rect(57, 73, 34, 117, "#3b2033");
  rect(83, 131, 5, 6, "#ffba6d");
  disk(75, 100, 13, "#006555");
  disk(75, 100, 8, "#3b2033");
  rect(68, 107, 13, 5, "#ff3845");
  for (let a = 0; a < 2; a++) {
    let x = 261 + a * 50;
    rect(x, 52 + a * 12, 40, 49, "#331a36");
    rect(x + 3, 55 + a * 12, 34, 43, "#e39559");
    rect(x + 5, 57 + a * 12, 30, 39, "#23445f");
    poly(
      [x + 6, 88, x + 19, 68 + a * 8, x + 34, 91, x + 34, 95, x + 6, 95],
      "#6bb5c6",
    );
    disk(x + 27, 66 + a * 12, 4, "#ffd879");
  }
  for (let i = -1; i < 5; i++) fairy(112 * i, 5, 112, 10, t, 17);
  fir(370, 198, 163, t, true);
  for (let i = 0; i < 4; i++)
    gift(
      324 + 26 * i,
      210 - (i % 2) * 6,
      27 + (i % 3) * 8,
      ["#f2474c", "#007e7e", "#75366a", "#eb8b3d"][i],
      "#ffe396",
    );
  rect(435, 68, 82, 138, "#31182e");
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 9; i++) {
      let h = 12 + r() * 16;
      rect(
        442 + i * 7,
        100 + j * 32 - h,
        6,
        h,
        ["#da8a5d", "#8c3348", "#397379"][i % 3],
      );
      rect(442 + i * 7, 100 + j * 32 - h + 3, 6, 2, "#eabe8c");
    }
    rect(440, 100 + j * 32, 70, 3, "#9d4c40");
  }
  poly([83, 213, 373, 213, 421, 268, 44, 268], "#4c1630");
  poly([85, 211, 370, 211, 412, 263, 50, 263], "#a22841");
  poly([89, 217, 365, 217, 395, 256, 66, 256], "#ffb96b");
  poly([91, 221, 363, 221, 389, 253, 72, 253], "#761836");
  for (let i = 0; i < 20; i++) {
    let x = 96 + i * 14;
    poly([x, 230, x + 5, 235, x, 240, x - 5, 235], "#bd3e45");
  }
}
function sweater(n) {
  const yarn = n ? "#fff0c8" : "#ec2543",
    dark = n ? "#d89c6c" : "#a21539",
    trim = "#c61538";
  poly(
    [
      -30, -32, -17, -37, 19, -37, 32, -31, 41, -8, 29, -2, 26, 30, -26, 30,
      -28, -3, -41, -8,
    ],
    ink,
  );
  poly(
    [
      -28, -31, -16, -35, 18, -35, 30, -30, 39, -9, 28, -5, 22, -18, 25, 27,
      -24, 27, -22, -17, -29, -5, -39, -9,
    ],
    yarn,
  );
  for (let k = -21; k < 24; k += 4)
    for (let j = -25; j < 25; j += 5) rect(k + (j % 2), j, 1, 3, "#73243d20");
  for (let j of [-1, 1])
    at(0, 0, j, 1, () => {
      line(26, -21, 22, 25, dark, 3);
      line(29, -7, 40, -12, trim, 5);
    });
  rect(-25, 24, 50, 7, trim);
  rect(-19, -38, 38, 9, trim);
  rect(-19, -38, 38, 2, "#ff6757");
  for (let k = -23; k < 25; k += 4) {
    rect(k, 24, 2, 6, "#f33642");
    if (abs(k) < 18) rect(k, -36, 2, 6, "#f33642");
  }
  if (n) {
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++)
        ginger(-15 + k * 15 + (j % 2) * 2, -20 + j * 17, 1.26);
  } else {
    ginger(2, -3, 2.55);
    label("Oh", -10, -16, 10, "#fffdeb");
    label("Snap", 5, 20, 10, "#fffdeb");
  }
}
function bigCat(x, y, n, t, z = 1) {
  at(x, y, z, z, () => {
    const black = "#08091d",
      rim = "#44355b";
    for (let i = 0; i < 16; i++) {
      let a = i / 15;
      disk(18 + 42 * a, -12 - 25 * a + 15 * sin(5 * a + t * 4 + n), 5, black);
    }
    disk(0, -25, 34, black);
    for (let i of [-1, 1]) {
      disk(26 * i, -13, 14, black);
      rect(23 * i - 10, -8, 20, 9, black);
      rect(23 * i - 8, -3, 14, 2, rim);
    }
    at(0, -39, 0.86, 0.91, () => sweater(n));
    rect(-25, -74, 50, 8, n ? "#a25eff" : "#ff7097");
    disk(0, -65, 4, "#ffdc6a");
    at(0, -92 + sin(t * 3 + n), 1, 1, () => {
      ctx.rotate(0.09 * sin(t * 3 + n * 2));
      for (let i of [-1, 1])
        at(0, 0, i, 1, () => {
          poly([6, -18, 29, -38, 31, -28, 31, 2], rim);
          poly([6, -16, 28, -36, 29, 6], black);
          poly([14, -17, 25, -28, 25, -9], "#963458");
        });
      disk(0, -3, 26, black);
      disk(-9, 0, 23, black);
      disk(9, 0, 23, black);
      rect(-16, -26, 20, 2, rim);
      for (let i of [-1, 1])
        at(0, 0, i, 1, () => {
          if (sin(t * 4 + n * 2) > 0.97) line(7, 1, 19, 0, "#fffba9", 2);
          else {
            disk(13, -2, 8, "#dc812b");
            disk(13, -3, 7, n ? "#dffc65" : "#ffd445");
            disk(13 - i * 2, -4, 5, black);
            rect(14, -9, 3, 4, "#fff");
          }
          for (let k = 0; k < 3; k++)
            line(18, 6 + k * 3, 39, 2 + k * 7, "#9e95ad", 0.8);
          line(0, 10, 5, 12, "#957898", 1);
        });
      poly([-4, 6, 4, 6, 0, 10], "#ff8d9a");
    });
  });
}
function paw(x, y, rot, n) {
  at(x, y, 1, 1, () => {
    ctx.rotate(rot);
    rect(-13, -10, 27, 102, ink);
    disk(0, -7, 18, ink);
    for (let k = -1; k <= 1; k++) {
      disk(k * 11, -20 + abs(k) * 3, 7, ink);
      disk(k * 11, -19 + abs(k) * 3, 3, "#c97085");
    }
    disk(0, -5, 7, "#c97085");
    if (n < 0) return;
    rect(-16, 22, 33, 65, n ? "#ffeec0" : "#eb2944");
    rect(-17, 19, 35, 9, "#b61037");
    ginger(0, 46, 2.2);
  });
}
function sneaker(x, y, z, rot = 0) {
  at(x, y, z, z, () => {
    ctx.rotate(rot);
    poly([-6, -7, -1, -7, 2, -4, 10, -3, 11, 1, -6, 1], ink);
    poly([-5, -6, -2, -6, 1, -3, 8, -2, 9, -1, -5, -1], "#ff4a35");
    rect(-5, -1, 15, 2, "#fff4c2");
    line(-3, -4, 3, -3, "#ffdc61");
    rect(-4, 1, 12, 1, "#54cbc4");
  });
}
function caption(words, y = 247) {
  let w = words.length * (W < H ? 7.4 : 6.3) + 32;
  rect(240 - w / 2, y - 14, w, 22, "#050c26ef");
  rect(240 - w / 2, y - 14, 2, 22, "#ffcc63");
  label(words, 240, y + 1, W < H ? 13 : 11, "#fff3d9");
}
// Santa returns to the same list after the run. All poses use local pixel units.
function santa(x, y, size, t, look, tilt, desk = false) {
  at(x, y, size, size, () => {
    const red = "#c51b39",
      deep = "#791435",
      snow = "#fff6dc",
      shade = "#e3ccd0";
    // Boots, fur-lined coat, and belt.
    for (let sign of [-1, 1])
      at(0, 0, sign, 1, () => {
        rect(3, 64, 22, 29, deep);
        rect(2, 77, 26, 16, ink);
        rect(0, 76, 28, 4, shade);
        rect(4, 88, 29, 9, ink);
        rect(21, 89, 9, 2, "#524061");
      });
    disk(0, 43, 40, deep);
    disk(-2, 42, 38, red);
    for (let a of [-1, 1])
      at(0, 0, a, 1, () => {
        if (desk || (a === -1 && t > 10.3 && t < 13.05)) return;
        fillCord(25, 22, 38, 48, 17, deep);
        fillCord(25, 20, 37, 45, 14, red);
        rect(30, 44, 18, 7, snow);
        disk(40, 55, 9, "#185249");
        disk(33, 53, 4, "#45866c");
      });
    rect(-3, 33, 7, 43, snow);
    rect(-40, 49, 80, 10, ink);
    rect(-9, 46, 18, 15, "#ffb537");
    rect(-6, 49, 12, 9, "#442238");
    rect(-4, 51, 10, 4, "#fdc44c");
    for (let i = -3; i <= 3; i++) disk(i * 10, 70 - abs(i) * 1.6, 7, shade);
    rect(-34, 62, 68, 9, snow);
    for (let i = -3; i <= 3; i++) disk(i * 10, 67 - abs(i) * 1.6, 6, snow);
    at(0, round(sin(t * 2)), 1, 1, () => {
      ctx.rotate(tilt);
      for (let i = 0; i < 9; i++)
        disk(cos((i * PI) / 4) * 28, sin((i * PI) / 4) * 20, 10, shade);
      disk(0, -4, 29, "#e47c51");
      disk(-2, -6, 27, "#ffba79");
      for (let a of [-1, 1])
        at(0, 0, a, 1, () => {
          disk(27, -1, 5, "#f39868");
          disk(17, 5, 6, "#f68464");
          disk(25, 13, 10, shade);
          disk(18, 23, 12, shade);
          disk(9, 31, 10, shade);
        });
      disk(0, 37, 7, shade);
      disk(0, 28, 13, snow);
      disk(0, 19, 24, snow);
      for (let i = 0; i < 5; i++)
        disk(-21 + i * 10, 13 + (2 - abs(i - 2)) * 8, 9, snow);
      disk(0, 14, 6, "#6e2338");
      rect(-3, 16, 6, 2, "#e47867");
      for (let a of [-1, 1])
        at(0, 0, a, 1, () => {
          poly([0, 6, 14, 4, 22, 9, 27, 6, 22, 15, 13, 17, 0, 11], "#dfb4af");
          poly([0, 4, 14, 2, 21, 7, 27, 5, 21, 12, 13, 13, 0, 9], snow);
          const b = sin(t * 4) > 0.96;
          if (b) line(7, -4, 14, -4, ink, 2);
          else {
            disk(11 + look * a, -5, 3, ink);
            rect(11 + look * a, -7, 1, 2, "white");
          }
          fillCord(6, -12, 15, -13 - tilt * 10 * a, 3, snow);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = "#804224";
          ctx.beginPath();
          ctx.arc(11, -1, 8, 0, 2 * PI);
          ctx.stroke();
          line(14, 4, 17, 1, "#fff5cd", 1);
          line(19, -1, 28, -4, "#894623", 1);
        });
      disk(0, 4, 6, "#d24a38");
      disk(-1, 2, 5, "#ff8460");
      rect(-3, 0, 4, 2, "#ffe0ae");
      poly(
        [
          -30, -17, -20, -38, 0, -53, 23, -51, 35, -43, 44, -15, 32, -19, 24,
          -24, 28, -13,
        ],
        deep,
      );
      poly(
        [
          -29, -19, -17, -38, 2, -51, 24, -49, 33, -42, 40, -23, 27, -32, 18,
          -36, 24, -20,
        ],
        red,
      );
      line(-22, -27, -10, -41, "#ff5042", 3);
      rect(-32, -25, 62, 10, shade);
      for (let i = -3; i <= 3; i++) disk(i * 9, -21 + i * i * 0.28, 6, snow);
      disk(42, -15 + sin(t * 4) * 2, 9, shade);
      disk(41, -17 + sin(t * 4) * 2, 8, snow);
    });
  });
}
function listScene(t, found) {
  hearth(t, found);
  rect(-200, 0, 880, 270, "#12092685");
  const check = found ? ease((t - 1.16) / 0.61) : 0;
  const scan = found
    ? ease(t / 1.26)
    : sin(PI * clamp(t / 1.35)) + sin(PI * clamp((t - 1.54) / 1.15));
  const y = 109 + sin(t * 3) * 2 + scan * 3;
  santa(
    322,
    y,
    1.83,
    t,
    -2 + scan * 0.9,
    found ? -0.19 + 0.26 * check : -0.05 - 0.2 * scan,
    true,
  );
  at(159, 132 + sin(t * 3), 1, 1, () => {
    const paper = "#ffecbc",
      pen = "#5c2b2d";
    rect(-75, -87, 158, 178, "#230e28a8");
    rect(-79, -95, 158, 185, "#d39051");
    rect(-74, -91, 149, 176, paper);
    for (let b of [-96, 84]) {
      rect(-84, b, 168, 13, "#9f572f");
      rect(-85, b, 168, 9, "#fcc576");
      rect(-83, b + 1, 165, 3, "#ffebb3");
    }
    label("SANTA’S LIST", 0, -58, 16, "#a41834");
    rect(-60, -49, 120, 2, "#d1965a");
    const items = ["Stockings", "Gingerbread", "2 cat sweaters"];
    for (let j = 0; j < 3; j++) {
      let u = -23 + j * 33;
      if (j === 2 && t > 2.33 && !found) rect(-69, u - 16, 138, 25, "#ffc186");
      rect(-63, u - 10, 12, 12, pen);
      rect(-61, u - 8, 8, 8, paper);
      if (j < 2 || check > 0.83) {
        line(-62, u - 5, -57, u, "#08765b", 3);
        line(-57, u, -48, u - 13, "#08765b", 3);
      }
      label(items[j], -43, u, 13, pen, "left");
    }
    if (found && check > 0) {
      line(-45, 39, -45 + 105 * check, 36, "#b21c32", 2);
      if (check === 1) {
        label("DELIVERED", 0, 73, 13, "#04735a");
        sparkle(52, 69, 4, "#dc711f");
      }
    }
    if (!found && t > 2.46) label("MISSING", 0, 73, 13, "#b81939");
  });
  // A mitten turns the page toward the viewer. The pencil scans each row twice.
  disk(84, 159, 13, "#103c3c");
  disk(82, 157, 10, "#317a60");
  disk(90, 150, 6, "#338469");
  const px = found ? 114 + check * 105 : 230,
    py = found
      ? 171 - 3 * check - 26 * ease((t - 1.9) / 0.3)
      : 101 + 79 * ease((t % 1.35) / 1.14);
  if (found ? t < 2.4 : t < 2.7) {
    fillCord(327, 186, px + 50, py + 42, 24, "#901438");
    fillCord(327, 184, px + 50, py + 39, 19, "#d62a3f");
    fillCord(px + 52, py + 30, px + 59, py + 45, 7, "#fff8d7");
    line(px + 8, py + 2, px + 85, py + 42, "#602336", 8);
    line(px + 7, py + 2, px + 81, py + 38, "#fec23d", 6);
    line(px + 2, py, px + 9, py + 3, "#e96243", 4);
    disk(px, py, 2, "#571e37");
    disk(px + 51, py + 32, 15, "#104547");
    disk(px + 48, py + 29, 13, "#26735a");
    disk(px + 42, py + 20, 6, "#4c9070");
  }
  if (!found && t >= 2.7) {
    const a = 1 + 0.08 * sin(t * 8);
    at(260, 53, a, a, () => {
      label("?", 0, 3, 32, ink);
      label("?", 0, 0, 32, "#ffd564");
    });
  }
  if (t > 0.28)
    caption(
      found
        ? "“Ah. Right where they belong.”"
        : t < 2.6
          ? "Checking it twice…"
          : "“Two missing cat sweaters?”",
      251,
    );
  if (!found && (t < 0.35 || t > 4.34)) {
    ctx.globalAlpha = clamp(max(1 - t / 0.35, (t - 4.34) / 0.26));
    rect(-200, 0, 880, 270, ink);
    ctx.globalAlpha = 1;
  }
}
function tuckIn(t) {
  const a = ease((t - 10.5) / 1.8),
    v = sin(a * PI),
    edge = 300 - a * 89,
    top = 169 - v * 22;
  const shoulder =
    334 - 52 * (ease((t - 10.5) / 1.8) - ease((t - 12.35) / 1.02));
  if (t > 6.05) {
    // Knitted red throw with a rolling leading edge, white ribbing and snowflakes.
    for (let x = round(edge); x <= 309; x++) {
      const f = (x - edge) / (310 - edge),
        wave = sin(x * 0.18) * 2;
      const b = round(169 + wave - v * (1 - f) * 22 - 4 * sin(PI * f));
      rect(x, b, 1, 193 - b, "#ab1539");
      rect(x, b + 2, 1, 15, x % 3 ? "#df2540" : "#eb3841");
      rect(x, b, 1, 3, "#fff4db");
      rect(x, 187, 1, 2, "#ffc98a");
      if (x % 4 === 0) rect(x, 191, 1, 4, "#ffac8b");
      if (x % 17 === 0 && x > edge + 3) sparkle(x, b + 9, 3, "#fff2bf");
    }
    for (let [x, k] of [
      [230, 0],
      [267, 1],
    ]) {
      let b = 160 + sin(t * 2 + k) * 0.55;
      if (a < 1)
        at(x, 164, 1, 1, () => {
          rect(-12, -4, 24, 14, ink);
          knit(k);
          rect(-8, 3, 16, 5, k ? "#ffe7c6" : "#cb243a");
        });
      at(x, b, 1, 1, () => {
        poly([-10, 4, -10, -9, -4, -5, 4, -5, 10, -9, 10, 4, 6, 7, -7, 7], ink);
        rect(-6, 1, 4, 1, "#ffd176");
        rect(3, 1, 4, 1, "#ffd176");
        rect(-1, 3, 2, 1, "#ff769e");
        rect(-6, 7, 13, 2, k ? "#bc77ee" : "#ff6a88");
      });
    }
  }
  const arm = ease((t - 10.06) / 0.45) - ease((t - 12.31) / 0.84);
  if (arm > 0) {
    const x = 334 + (edge - 334) * arm,
      y = 140 + (top - 140) * arm;
    fillCord(shoulder + 2, 134, x + 16, y - 8, 15, "#9e1b39");
    fillCord(shoulder + 1, 132, x + 16, y - 10, 10, "#d7253d");
    fillCord(x + 10, y - 12, x + 17, y + 1, 5, "#fff6d7");
    disk(x + 5, y - 4, 8, "#18594d");
    disk(x + 2, y - 7, 5, "#27795f");
  }
  if (t > 12.98)
    for (let j = 0; j < 3; j++) {
      let u = (t - 12.98) * 0.5 - j * 0.2;
      if (u > 0 && u < 1) {
        ctx.globalAlpha = sin(PI * u);
        label("z", 227 + u * 14, 147 - 24 * u, 9 + 6 * u, "#fff6db");
        ctx.globalAlpha = 1;
      }
    }
}
function pocketMap(t) {
  const p = ease((t - 9.4) / 1.2),
    q = ease((t - 11.75) / 1.6),
    r = ease((t - 14.25) / 1.6);
  const d = 0.6 * p + (milesOut - 0.6) * q + (total - milesOut) * r;
  let progress =
    d < 0.6
      ? "Quick run"
      : q < 0.01
        ? "Quick run"
        : r < 0.02
          ? "Add a lake lap"
          : "Via Maple Leaf";
  // A phone in the foreground, with the same route points as the pause map.
  at(240, 133, 1, 1, () => {
    rect(-72, -121, 144, 242, ink);
    rect(-75, -113, 150, 226, ink);
    rect(-72, -111, 144, 220, "#9691ae");
    rect(-71, -118, 142, 235, "#18182e");
    rect(-67, -111, 134, 223, "#122049");
    rect(-67, -111, 134, 25, "#23366c");
    label(progress, 0, -94, 12);
    at(-33, -88, 0.27, 0.27, () => {
      for (let i = -100; i <= 350; i += 27) rect(i, 10, 3, 645, "#1d3057");
      for (let i = 25; i < 645; i += 26) rect(-115, i, 474, 3, "#1d3057");
      poly(
        lap.flatMap(([, x, y]) => [x, y]),
        "#1676ac",
      );
      line(136, 1, 136, 318, "#334e78", 10);
      line(136, 318, 221, 510, "#334e78", 10);
      label("N", -72, 84, 34, "#ffdc8c");
      line(-72, 7, -72, 53, "#ffdc8c", 6);
      poly([-85, 34, -72, 5, -59, 34], "#ffdc8c");
      let prev = itinerary[0].slice(1);
      for (let i = 1; i < itinerary.length; i++) {
        let end = itinerary[i],
          next = spot(min(d, end[0]));
        let c =
          end[0] > milesOut
            ? "#ffd262"
            : end[0] > approach
              ? "#ff7191"
              : "#6bffe5";
        line(...prev, ...next, c, 13);
        disk(...next, 6, c);
        prev = next;
        if (end[0] >= d) break;
      }
      disk(...itinerary[0].slice(1), 17, "#fff");
      disk(...prev, 18, "#ff525e");
      disk(...prev, 10, "#fff");
    });
    rect(-67, 86, 134, 26, "#061636");
    label(d.toFixed(1) + " mi", 0, 104, 14, "#75ffe8");
    rect(-15, 114, 30, 2, "#bbcfdf");
  });
  // One finger lays out the easy run. Two distinctly cuffed paws revise it.
  function swipe(start, end, n, side) {
    let a = ease((t - start + 0.42) / 0.42) - ease((t - end) / 0.55);
    if (a <= 0) return;
    const [x, y] = spot(d);
    let xx = 207 + x * 0.27 + side * 180 * (1 - a),
      yy = 45 + y * 0.27 + 12 + 100 * (1 - a);
    if (n < 0)
      at(xx, yy, 1, 1, () => {
        ctx.rotate(-0.76);
        rect(-7, -4, 16, 104, "#af4b38");
        rect(-6, -4, 13, 100, "#ffb679");
        disk(0, -4, 7, "#ffc28a");
        rect(-3, -8, 7, 9, "#ffdfb3");
        rect(-9, 63, 50, 58, "#ffac73");
        rect(-11, 96, 52, 40, "#038e9d");
      });
    else paw(xx, yy, side > 0 ? -0.91 : 0.91, n);
  }
  swipe(9.4, 10.64, -1, 1);
  swipe(11.75, 13.39, 0, -1);
  swipe(14.25, 15.89, 1, 1);
}
function opening(t) {
  stageScene(() => {
    if (t < 4.6) {
      listScene(t, false);
      return;
    }
    t -= 4.6;
    if (t < 5.2) {
      // A slow push in on the two carefully wrapped knits.
      const z = 1.04 + 0.071 * t;
      at(240, 135, z, z, () => {
        ctx.translate(-240 - 34 * ease(t / 4), -135 - 37 * ease(t / 4));
        hearth(t);
        rect(107, 157, 177, 8, "#352337");
        rect(111, 164, 170, 36, "#482945");
        rect(107, 172, 176, 3, "#a85349");
        const a = ease((t - 2.37) / 0.46),
          b = ease((t - 3.74) / 0.41);
        for (let j = 0; j < 2; j++) {
          let p = j ? b : a,
            x = (j ? 293 : 207) + (j ? 270 : -270) * p,
            v = t - (j ? 3.25 : 1.91),
            k = ease(v / 0.45) - p;
          if (k > 0)
            paw(
              x + (j ? 1 : -1) * (23 + 154 * (1 - k)),
              211 + (1 - k) * 52,
              j ? -1.55 : 1.55,
              -1,
            );
          at(x, 210 - 20 * sin(PI * p), 0.76, 0.72, () => {
            ctx.rotate((j ? 0.1 : -0.15) + (j ? 1 : -1) * p);
            sweater(j);
          });
          if (p > 0 && p < 1)
            for (let i = 0; i < 11; i++)
              rect(
                (j ? 298 : 206) + (j ? 1 : -1) * p * (i * 10),
                194 + i * 4,
                7,
                1,
                "#fff0b5",
              );
        }
        if (b === 1)
          for (let j = 0; j < 5; j++)
            sparkle(198 + j * 24, 207 + sin(t * 4 + j) * 12, 2, "#ffe299");
      });
      if (t < 2.4) caption("Seattle  ·  Christmas Eve", 34);
    } else if (t < 9) {
      hearth(t);
      rect(-190, 0, 860, 270, "#09082470");
      for (let n = 0; n < 2; n++) {
        const a = ease((t - 5.25 - n * 0.39) / 0.57);
        let x = 240 + (n ? 1 : -1) * (72 + 210 * (1 - a));
        bigCat(x, 212 - 46 * sin(PI * a), n, t, 1.19);
        if (a === 1) {
          const y = 40 + sin(4 * t + n) * 2;
          label(n ? "ALELO" : "KALI", x, y + 2, 12, ink);
          label(n ? "ALELO" : "KALI", x, y, 12, n ? "#e3caff" : "#ffabbf");
        }
      }
      sneaker(218, 232, 2.9);
      sneaker(250, 229, 2.9);
      if (t > 6.58) caption("“Just a short run tonight.”", 254);
    } else if (t < 16.8) {
      hearth(t);
      rect(-200, 0, 880, 270, "#060825b0");
      // The runner watches the route change from over her shoulder.
      at(W < H ? 116 : 95, 396, 4.7, 4.7, () =>
        runner(0, 0, t, false, false, 1, 0, true),
      );
      bigCat(W < H ? 344 : 375, 224, 0, t, W < H ? 0.77 : 0.91);
      bigCat(W < H ? 392 : 438, 251, 1, t, W < H ? 0.65 : 0.81);
      pocketMap(t);
      if (t > 11.1 && t < 13.95) caption("Kali adds a lap.", 255);
      if (t >= 14.04) caption("Alelo adds the hill.", 255);
    } else {
      rect(-200, 0, 880, 270, grad(0, 270, "#030e36", "#266196"));
      for (let i = 0; i < 15; i++)
        fir(i * 64 - 82 - (t - 16.8) * 66, 208, 84 + (i % 3) * 21, t);
      rect(-200, 202, 880, 70, grad(202, 70, "#aacfed", "#253c6a"));
      rect(-200, 205, 880, 4, "#e7fbff");
      let x = 2 + 97 * (t - 16.8);
      kitty(x - 45, 218, t, 1, 0, 0);
      kitty(x + 57, 217, t, 1, 1, 0);
      runner(x, 215, t, false, false, 1, 0);
      ctx.drawImage(logo, 105, 20, 270, 94);
      flakes(t, 480, 270, 90);
      label("C H R I S T M A S   E D I T I O N", 240, 252, 10, "#faffea");
    }
    const cover = max(1 - ease(t / 0.46), ease((t - 19.6 + 0.48) / 0.48));
    if (cover > 0) {
      ctx.globalAlpha = cover;
      rect(-200, 0, 880, 270, "#040923");
      ctx.globalAlpha = 1;
    }
  });
}
function homecoming(t) {
  stageScene(() => {
    at(240, 143, 1.2, 1.2, () => {
      ctx.translate(-240, -143);
      hearth(t, true);
      const visit = ease((t - 5.9) / 1.15) - ease((t - 13.45) / 1.45);
      if (visit > 0)
        santa(
          472 -
            150 * visit -
            52 * (ease((t - 10.5) / 1.8) - ease((t - 12.35) / 1.02)),
          104 + sin(t * 4) * 1.5,
          0.94,
          t,
          -1,
          -0.18 + 0.07 * sin(t * 3),
        );
      // Two large seat cushions and a knitted throw.
      rect(160, 145, 164, 69, ink);
      rect(159, 140, 161, 60, "#173654");
      rect(162, 143, 156, 43, "#26627a");
      rect(163, 142, 154, 3, "#4c9b99");
      for (let j of [163, 239]) {
        rect(j, 177, 74, 20, "#2e8493");
        rect(j, 178, 74, 4, "#62b8ab");
      }
      for (let j of [149, 309]) {
        rect(j, 168, 20, 46, ink);
        rect(j + 2, 170, 16, 38, "#194c69");
        rect(j + 1, 169, 18, 8, "#448e96");
      }
      rect(279, 144, 28, 50, "#bd293e");
      for (let i = 0; i < 6; i++) rect(280 + i * 5, 148, 2, 46, "#e75442");
      at(181, 163, 1, 1, () => {
        ctx.rotate(-0.29);
        rect(-13, -16, 29, 29, "#cc6949");
        rect(-11, -14, 25, 25, "#ffb558");
      });
      const entry = ease(t / 1.65),
        fall = ease((t - 3.35) / 0.8),
        settle = sin(PI * fall);
      const open = ease(t / 0.36) - ease((t - 1.38) / 0.53);
      rect(56, 70, 37 * open, 124, "#ffbe72");
      glow(65, 153, 58, "#ffb86255");
      const x = 69 + 99 * entry,
        y = 214;
      if (fall === 0)
        runner(x, y, t * 0.78, false, false, 1, 0, entry === 1, t - 1.8);
      if (fall > 0) {
        const lean = (1 - fall) * 1.42;
        at(168 + 62 * fall, 182 - 15 * (1 - fall) - 24 * settle, 1, 1, () => {
          ctx.rotate(lean);
          let b = sin(t * 3);
          fillCord(0, -8, 31, -10, 9, "#312f55");
          fillCord(31, -10, 53, -4, 6, "#241f47");
          fillCord(0, -5, 26, -15, 9, "#242444");
          fillCord(26, -15, 50, -6, 6, "#302953");
          rect(49, -12, 6, 10, "#fff5df");
          rect(54, -12, 5, 11, "#ffdbbe");
          fillCord(-26, -9, 0, -6, 15, "#008792");
          fillCord(-23, -13, 0, -11 + b, 9, "#0dc7c3");
          fillCord(-28, -12, -48, -13, 11, "#e5422e");
          line(-34, -16, -54, -9, "#ff9335", 4);
          ctx.drawImage(face, -43, -25);
          rect(-31, -17, 4, 2, ink);
          fillCord(-23, -6, -9, -2, 5, "#009bb4");
        });
      }
      for (let i = 0; i < 2; i++) {
        let k = ease((t - 1.8 - i * 0.58) / 0.64);
        if (k > 0)
          sneaker(
            x + 14 - k * (54 - i * 20),
            y - 7 + 13 * k - sin(PI * k) * 33,
            1.15,
            k * 6.28,
          );
        let f = ease((t - 0.55 - i * 0.43) / 1.93),
          p = ease((t - 4.25 - i * 0.48) / 0.75);
        let a = 76 + f * (79 - i * 27) + p * (65 + i * 79),
          b = 221 - p * (i ? 36 : 50) - sin(PI * p) * 38;
        if (t <= 6.05)
          kitty(
            a,
            b,
            t,
            i && p === 1 ? -1 : 1,
            i,
            0,
            p === 1 || (f === 1 && p === 0),
          );
        if (t > 5.65 && t < 7.18) {
          let yy = 134 + sin(t * 3 + i) * 5;
          at(a, yy, 0.55, 0.55, () => {
            ctx.translate(-9, -9);
            ctx.fillStyle = i ? "#d0b0ff" : "#ff6a92";
            ctx.fill(new Path2D(icons.heart));
          });
        }
      }
      if (t >= 6.05) tuckIn(t);
    });
    if (t >= 7.18 && t < 10.5) listScene(t - 7.18, true);
    if (t > 13.22) caption("Merry Christmas!", 243);
    if (t < 0.42 || t > endingLength - 0.4) {
      ctx.globalAlpha = clamp(
        max(1 - t / 0.42, (t - endingLength + 0.4) / 0.4),
      );
      rect(-200, 0, 880, 270, "#030723");
      ctx.globalAlpha = 1;
    }
  });
}

export {
  demon,
  endingLength,
  homecoming,
  ink,
  introLength,
  kitty,
  opening,
  pale,
  runner,
};
