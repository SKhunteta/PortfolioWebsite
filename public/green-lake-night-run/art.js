const $ = (id) => document.getElementById(id);
const city = new Image();
city.src = "places.webp";
const icons = {
  pin: "M4 3H6V1H12V3H14V5H16V11H14V13H12V15H10V17H8V15H6V13H4V11H2V5H4ZM7 5V10H11V5Z",
  play: "M3 1H6V3H9V5H12V7H15V11H12V13H9V15H6V17H3Z",
  pad: "M3 3H15V5H17V9H18V15H14V13H12V11H6V13H4V15H0V9H1V5H3ZM4 5V7H2V9H4V11H6V9H8V7H6V5ZM11 8V10H13V8ZM14 5V7H16V5Z",
  map: "M1 4L6 2L12 4L17 2V14L12 16L6 14L1 16ZM3 5V13L5 12V4ZM7 4V12L11 14V6ZM13 6V14L15 13V5Z",
  sound:
    "M1 6H4L9 2V16L4 12H1ZM11 6H13V12H11ZM13 3H15V5H13ZM15 5H17V13H15ZM13 13H15V15H13Z",
  mute: "M1 6H4L9 2V16L4 12H1ZM11 6H13V8H11ZM15 6H17V8H15ZM13 8H15V10H13ZM11 10H13V12H11ZM15 10H17V12H15Z",
  expand:
    "M1 1H7V3H3V7H1ZM11 1H17V7H15V3H11ZM1 11H3V15H7V17H1ZM15 11H17V17H11V15H15Z",
  shrink:
    "M5 1H7V7H1V5H5ZM11 1H13V5H17V7H11ZM1 11H7V17H5V13H1ZM11 11H17V13H13V17H11Z",
  pause: "M3 2H7V16H3ZM11 2H15V16H11Z",
  x: "M2 4L4 2L9 7L14 2L16 4L11 9L16 14L14 16L9 11L4 16L2 14L7 9Z",
  heart: "M1 4H3V2H7V4H11V2H15V4H17V10H15V12H13V14H11V16H7V14H5V12H3V10H1Z",
  star: "M8 1H10V3H11V6H17V8H15V10H13V13H14V16H12V15H10V14H8V15H6V16H4V13H5V10H3V8H1V6H7V3H8Z",
  jump: "M8 1H10V3H12V5H14V7H16V9H12V7H10V16H8V7H6V9H2V7H4V5H6V3H8Z",
  bolt: "M9 1H15L10 7H15L5 17L7 10H3Z",
  cat: "M2 2H4V4H6V6H12V4H14V2H16V8H17V13H15V15H12V16H6V15H3V13H1V8H2ZM4 9V11H7V9ZM11 9V11H14V9Z",
};
function icon(k) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 18 18"><path fill-rule="evenodd" d="' +
    icons[k] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((s) => (s.innerHTML = icon(s.dataset.icon)));
function seed(n) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
}
const random = seed(71);
for (let j = 0; j < 68; j++) {
  const e = document.createElement("i");
  e.className = "spark";
  let s = j % 3 ? 1 : 2;
  e.style.cssText =
    "left:" +
    random() * 99 +
    "%;top:" +
    (j < 38 ? random() * 32 : 64 + random() * 35) +
    "%;width:" +
    s +
    "px;height:" +
    s +
    "px;--d:" +
    (2.1 + random() * 3) +
    "s;--t:-" +
    random() * 5 +
    "s";
  $("sparkles").append(e);
}
// Hand-lettered display type. Each hex character pair is a scanline.
const letters = {
  G: "3e7fc3c0c0cfcfc3c37f3e",
  R: "fcfec3c3c3fefcccccceC7",
  E: "ffffc0c0c0fefec0c0ffff",
  N: "c3e3f3f3fbdbdfcfcfc7c3",
  L: "c0c0c0c0c0c0c0c0c0ffff",
  A: "3c7ee7c3c3ffffc3c3c3c3",
  K: "c3c7cedcf8f0f8dccec7c3",
  I: "ffff18181818181818ffff",
  H: "c3c3c3c3ffffc3c3c3c3c3",
  T: "ffff181818181818181818",
  U: "c3c3c3c3c3c3c3c3e77e3c",
  S: "7effc3c0e07e3f03c3ff7e",
};
function type(str, c, top, bottom, fancy = false) {
  const draw = c.getContext("2d"),
    w = Array.from(str).reduce((n, a) => n + (a === " " ? 5 : 9), -1);
  c.width = w * 4 + (fancy ? 8 : 0);
  c.height = 44 + (fancy ? 16 : 0);
  const rows = str
    .split("")
    .map((k) =>
      k === " " ? null : letters[k].match(/../g).map((x) => parseInt(x, 16)),
    );
  function pass(px, py, pad, clr) {
    let x = px;
    draw.fillStyle = clr;
    for (const a of rows) {
      if (a) {
        for (let j = 0; j < 11; j++)
          for (let i = 0; i < 8; i++)
            if (a[j] & (128 >> i))
              draw.fillRect(
                x + i * 4 - pad,
                py + j * 4 - pad,
                4 + 2 * pad,
                4 + 2 * pad,
              );
      }
      x += a ? 36 : 20;
    }
  }
  if (fancy) {
    pass(4, 12, 4, "#030a32");
    pass(4, 4, 4, "#030a32");
    for (let j = 9; j >= 3; j--)
      pass(4, j + 3, 1, bottom === "#ff673d" ? "#a31c51" : "#126296");
    let g = draw.createLinearGradient(0, 4, 0, 48);
    g.addColorStop(0, "#fffdeb");
    g.addColorStop(0.095, top);
    g.addColorStop(0.48, top);
    g.addColorStop(0.49, bottom === "#ff673d" ? "#ff9954" : "#9cfff3");
    g.addColorStop(1, bottom);
    pass(4, 5, 0, bottom);
    pass(4, 3, 0, g);
  } else pass(0, 0, 0, top);
}
const logo = $("logo");
logo.width = 365;
logo.height = 125;
const letterC = logo.getContext("2d");
letterC.imageSmoothingEnabled = false;
function lineType(str, x, y, w, h, t, b) {
  let c = document.createElement("canvas");
  type(str, c, t, b, true);
  letterC.drawImage(c, x, y, w, h);
}
lineType("GREEN LAKE", 4, 0, 356, 58, "#f8fff2", "#47f7e2");
lineType("NIGHT RUN", 4, 56, 356, 68, "#ffdb79", "#ff673d");
document
  .querySelectorAll("canvas[data-type]")
  .forEach((e) => type(e.dataset.type, e, "#061437"));
const ctx = $("world").getContext("2d", { alpha: false });
let W = 500,
  H = 270,
  G = 208,
  PX = 116,
  scale = 2;
const round = Math.round,
  max = Math.max,
  min = Math.min,
  abs = Math.abs,
  sin = Math.sin,
  cos = Math.cos,
  PI = Math.PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
function rect(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(round(x), round(y), round(w), round(h));
}
function poly(points, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2)
    ctx.lineTo(round(points[i]), round(points[i + 1]));
  ctx.closePath();
  ctx.fill();
}
function line(x, y, x2, y2, c, w = 1) {
  ctx.beginPath();
  ctx.moveTo(round(x), round(y));
  ctx.lineTo(round(x2), round(y2));
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.stroke();
}
function disk(x, y, r, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(round(x), round(y), r, 0, PI * 2);
  ctx.fill();
}
function glow(x, y, r, c) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c);
  g.addColorStop(1, c.slice(0, 7) + "00");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function label(t, x, y, size, col = "#fff", a = "center") {
  ctx.font = "bold " + size + "px Grotesk, sans-serif";
  ctx.fillStyle = col;
  ctx.textAlign = a;
  ctx.fillText(t, round(x), round(y));
}
function sparkle(x, y, r, c) {
  rect(x - r, y, 2 * r + 1, 1, c);
  rect(x, y - r, 1, 2 * r + 1, c);
  rect(x - 1, y - 1, 3, 3, c);
}
function at(x, y, scaleX, scaleY, f) {
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.scale(scaleX, scaleY);
  f();
  ctx.restore();
}

const bulbs = ["#ff5060", "#ffd864", "#42f5d0", "#ff9b4d", "#8bbfff"];
function fairy(x, y, w, n, t = 0, drop = 5) {
  for (let i = 0; i <= n; i++) {
    const a = x + (w * i) / n,
      b = y + sin((i * PI) / n) * drop,
      c = bulbs[i % bulbs.length];
    if (i)
      line(a - w / n, y + sin(((i - 1) * PI) / n) * drop, a, b, "#09273a", 1.4);
    glow(a, b + 2, 7 + sin(t * 3 + i * 2) * 2, c + "ae");
    disk(a, b + 2, 1.7, c);
    rect(a, b + 1, 1, 1, "#fffad0");
  }
}
function fir(x, y, h, t, rich = false) {
  at(x, y, h / 140, h / 140, () => {
    rect(-7, -40, 14, 43, "#4d2135");
    for (let j = 4; j >= 0; j--) {
      const r = 16 + j * 7,
        u = -94 + j * 19;
      for (let k = 0; k < 3; k++) {
        const b = u - k * 4,
          w = r - 3 * k;
        poly(
          [
            -w,
            b,
            -w * 0.78,
            b - 14,
            -w * 0.79,
            b - 11,
            0,
            b - 45,
            w * 0.82,
            b - 13,
            w * 0.71,
            b - 12,
            w,
            b - 1,
            w * 0.49,
            b - 6,
            w * 0.6,
            b - 1,
            0,
            b - 7,
            -w * 0.72,
            b + 1,
            -w * 0.57,
            b - 5,
          ],
          ["#061d32", "#084a50", "#0c7060"][k],
        );
      }
      if (!rich)
        for (let m = -1; m <= 1; m++)
          rect(m * r * 0.5 - 5, u - 10, 11, 2, "#97cbe4");
      fairy(-r * 0.82, u - 12, r * 1.64, 4 + j * 2, t, 8);
      for (let k = 0; k < j + 1; k++) {
        let a = (k - j * 0.5) * 13,
          b = u - 16 - (k % 2) * 5;
        disk(a, b, 3, k % 2 ? "#fac553" : "#ed3153");
        rect(a - 1, b - 2, 2, 1, "#fff9d9");
      }
    }
    glow(0, -138, 25, "#ffc45abb");
    const star = [];
    for (let i = 0; i < 10; i++) {
      let a = (i * PI) / 5,
        r = i % 2 ? 5 : 11;
      star.push(sin(a) * r, -138 - cos(a) * r);
    }
    poly(star, "#ffc537");
    sparkle(0, -138, 5, "#fff9be");
  });
}
function flakes(t, w, h, count) {
  for (let i = 1; i <= count; i++) {
    let x =
        ((((i * 119.84 - t * 8 + sin(i + t * 1.3) * 7) % (w + 16)) + w + 16) %
          (w + 16)) -
        5,
      y = (i * 57.3 + t * (11 + (i % 14))) % h;
    if (i % 12 === 0) sparkle(x, y, 2, "#dcf7ffbd");
    else
      rect(
        x,
        y,
        i % 4 ? 1 : 2,
        i % 4 ? 1 : 2,
        i % 3 ? "#e5f7ffad" : "#a3d7fc88",
      );
  }
}
function ginger(x, y, k) {
  at(x, y, k, k, () => {
    const c = "#bf682a";
    disk(0, -3, 2.4, c);
    line(-3, 0, 3, 0, c, 2.4);
    rect(-2, -1, 4, 4, c);
    line(-1, 2, -2, 4, c, 2);
    line(1, 2, 2, 4, c, 2);
    rect(-1, -4, 1, 1, inkCookie);
    rect(1, -4, 1, 1, inkCookie);
    rect(-2, -1, 4, 1, "#00c6ac");
    rect(0, 1, 1, 1, "#ffe6b4");
  });
}
const inkCookie = "#4d2026";
function knit(n) {
  const c = n ? "#ffebc4" : "#ec2341";
  rect(-9, -6, 17, 10, c);
  rect(-7, -7, 13, 1, n ? "#fff6da" : "#ff5671");
  rect(-9, 3, 17, 2, n ? "#dfa47d" : "#970e37");
  for (let a of [-10, 5]) {
    rect(a, -6, 3, 11, "#bc1333");
    rect(a, -6, 1, 10, "#ff5055");
  }
  if (n) {
    ginger(-4, -2, 0.71);
    ginger(2, 0, 0.72);
  } else {
    ginger(0, 0, 0.97);
    rect(-6, -4, 2, 2, "#fff2cb");
    rect(-5, 2, 3, 1, "#ffe6d8");
  }
}

function resize() {
  const b = $("stage").getBoundingClientRect(),
    ratio = b.width / b.height;
  W = max(300, round(270 * ratio));
  H = round(W / ratio);
  if (ratio < 1) ((W = max(296, round(395 * ratio))), (H = round(W / ratio)));
  G = round(H * (ratio < 1 ? 0.699 : 0.756));
  PX = round(clamp(W * 0.23, 71, 153));
  scale = clamp(Math.round((b.width * min(devicePixelRatio, 1.5)) / W), 2, 3);
  if (matchMedia("(pointer:coarse)").matches || b.width <= 950) scale = 2;
  $("world").width = W * scale;
  $("world").height = H * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = false;
}

export {
  $,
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
  flakes,
  ginger,
  glow,
  icon,
  icons,
  knit,
  label,
  line,
  logo,
  max,
  min,
  poly,
  rect,
  resize,
  round,
  seed,
  sin,
  sparkle,
};
