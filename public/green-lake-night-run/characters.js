import {
  PI,
  abs,
  at,
  cos,
  ctx,
  disk,
  glow,
  line,
  max,
  min,
  poly,
  rect,
  round,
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
function runner(x, y, t, air, fire, dir, hurt, stand = false) {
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
      if (ay > 25) ay = min(ay, 28 - bob);
      let c = front ? "#292750" : "#191838";
      cord(0, 0, kx, ky, 6);
      cord(kx, ky, ax, ay, 4);
      fillCord(0, 0, kx, ky, 6, c);
      fillCord(kx, ky, ax, ay, 4, c);
      line(1, -2, kx + 2, ky - 1, front ? "#575385" : "#313466", 1.5);
      line(kx + 1, ky, ax + 1, ay - 2, front ? "#454176" : "#393765", 1.2);
      rect(ax - 2, ay - 1, 5, 3, "#fbab7d");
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
  const s = big ? 2.15 : tough ? 1.24 : 1;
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

export { demon, ink, kitty, pale, runner };
