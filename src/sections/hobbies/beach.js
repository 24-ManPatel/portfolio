/* Pixel art for the volleyball scene. One canvas pixel is one art pixel; CSS scales it up. */
import { drawTrainer, TRAINER_H, TRAINER_W } from "../../ui/sprite.jsx";
import { BALL_RADIUS } from "./rally.js";

const TOKENS = {
  sky: "--water-lit", sea: "--water", sand: "--path", sandDark: "--path-edge", cloud: "--paper",
  cloudDark: "--cream-deep", ink: "--ink", line: "--paper", leaf: "--tree", leafLit: "--tree-lit",
  trunk: "--tree-trunk", sail: "--paper", accent: "--copper",
};
/* The scene follows the region colours, so read them again whenever the region changes. */
export function readColors() {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(Object.entries(TOKENS).map(([key, token]) => [key, style.getPropertyValue(token).trim()]));
}

function stamp(ctx, rows, x, y, palette) {
  rows.forEach((row, ry) => [...row].forEach((cell, rx) => {
    if (!palette[cell]) return;
    ctx.fillStyle = palette[cell];
    ctx.fillRect(Math.round(x) + rx, Math.round(y) + ry, 1, 1);
  }));
}

/* ---------- Backdrop ---------- */
const CLOUD = [
  "........####............",
  "......########..###.....",
  "...################.....",
  "..####################..",
  ".######################.",
  "########################",
  ".dddddddddddddddddddddd.",
];
const SMALL_CLOUD = [
  "....#####.....",
  ".###########..",
  "##############",
  ".dddddddddddd.",
];
const BOAT = [
  ".....s......",
  "....ss......",
  "...sss.s....",
  "..ssss.ss...",
  ".sssss.sss..",
  ".......k....",
  "aaaaaaaaaaaa",
  ".aaaaaaaaaa.",
];
const PALM = [
  "......llll.....llll.......",
  "....llLLLLl..llLLLLll.....",
  "..llLLLLLLLllLLLLLLLLll...",
  ".lLLLll..lLLLLLl..llLLLl..",
  "lLLl...lllLLLLLlll...lLLl.",
  "lLl..llLLLLttLLLLLll..lLl.",
  "ll..lLLLll.tt.llLLLLl..ll.",
  "l..lLLl....tt....llLLl..l.",
  "...lLl.....tt......lLl....",
  "...ll.....tt........ll....",
  "...l......tt.........l....",
];

const SAND_DEPTH = 16; // sand behind Man's feet, up to the water
const SEA_DEPTH = 17;

export function paintBackdrop(ctx, { width, height, court, ground }, colors) {
  const shore = ground - SAND_DEPTH;
  const horizon = shore - SEA_DEPTH;
  const fill = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

  fill(colors.sky, 0, 0, width, height);
  const puff = { "#": colors.cloud, d: colors.cloudDark };
  const right = court.x + court.width;
  stamp(ctx, CLOUD, right - 30, court.y + 14, puff);
  stamp(ctx, SMALL_CLOUD, court.x - 2, court.y + 34, puff);
  if (court.width > 130) stamp(ctx, CLOUD, court.x + 14, court.y + 4, puff);
  if (width - right > 40) stamp(ctx, SMALL_CLOUD, right + 26, court.y + 2, puff);

  fill(colors.sea, 0, horizon, width, SEA_DEPTH);
  stamp(ctx, BOAT, court.x + court.width * 0.12, horizon - 6, { s: colors.sail, k: colors.ink, a: colors.accent });

  fill(colors.sand, 0, shore, width, height - shore);
  // Wet sand along the water, then a scatter of grains.
  for (let x = 0; x < width; x += 8) fill(colors.sandDark, x, shore + ((x / 8) % 3 === 0 ? 1 : 0), 8, 1);
  let seed = 7; // a fixed seed, so the beach looks the same after every resize
  const roll = (max) => { seed = (seed * 48271) % 2147483647; return seed % max; };
  for (let i = 0; i < (width * (height - shore)) / 90; i++) {
    fill(colors.sandDark, roll(width), shore + 4 + roll(height - shore), 1 + (i % 4 === 0), 1);
  }

  // Court tape: a front line, a back line and a slanted side.
  const net = netX(court);
  fill(colors.line, court.x + 2, ground + 8, net - court.x - 2, 1);
  fill(colors.line, court.x + 18, ground - 8, net - court.x - 2, 1);
  for (let i = 0; i < 16; i++) fill(colors.line, court.x + 2 + i, ground + 8 - i, 1, 1);
}

/* Only where the screen is wide enough to leave room past the court. */
function paintPalm(ctx, { width, court, ground }, colors) {
  const x = court.x + court.width + 10;
  if (width - x <= 6) return;
  const top = ground - 56;
  ctx.fillStyle = colors.sandDark;
  ctx.fillRect(x - 6, top + 58, 16, 2);
  for (let y = 8; y < 58; y++) {
    const lean = x + 6 - Math.round((y / 58) ** 2 * 7);
    ctx.fillStyle = colors.trunk;
    ctx.fillRect(lean, top + y, y > 52 ? 5 : 4, 1);
    ctx.fillStyle = colors.ink;
    if (y % 5 === 0) ctx.fillRect(lean, top + y, 2, 1);
  }
  stamp(ctx, PALM, x - 5, top, { l: colors.leaf, L: colors.leafLit, t: colors.trunk });
}

function paintWaves(ctx, { width, ground }, colors, time) {
  const horizon = ground - SAND_DEPTH - SEA_DEPTH;
  ctx.fillStyle = colors.sky;
  for (let row = 0; row < 4; row++) {
    const drift = Math.floor(time * (1 + row * 0.6)) * (row % 2 ? 1 : -1);
    for (let x = -30; x < width + 30; x += 26) {
      ctx.fillRect(((x + row * 11 + drift) % (width + 40)), horizon + 3 + row * 4, 5 + row * 2, 1);
    }
  }
}

/* ---------- Net ---------- */
export const NET_WIDTH = 26;
const netX = (court) => court.x + court.width - NET_WIDTH;
/* Seen from the side of the court, so it slants away from us. */
function paintNet(ctx, { court, ground }, colors, part) {
  const x = netX(court);
  const far = 16;
  const top = 33;
  const post = (px, base) => {
    ctx.fillStyle = colors.ink; ctx.fillRect(px - 1, base - top - 3, 4, top + 4);
    ctx.fillStyle = colors.accent; ctx.fillRect(px, base - top - 2, 2, top + 2);
  };
  if (part === "back") {
    post(x + far, ground - 8);
    for (let i = 0; i < far; i++) {
      const tape = ground + 8 - top - i;
      ctx.fillStyle = colors.ink;
      for (let row = 2; row < 15; row++) if (i % 3 === 0 || row % 3 === 0) ctx.fillRect(x + 1 + i, tape + row, 1, 1);
      ctx.fillStyle = colors.line;
      ctx.fillRect(x + 1 + i, tape, 1, 2);
      ctx.fillRect(x + 1 + i, tape + 15, 1, 1);
    }
  } else post(x, ground + 8);
}

/* ---------- Ball ----------
   Three groups of three parallel panels, like the real thing. One sprite per step of spin. */
const PANELS = ["#fffaf0", "#e8b03c", "#fffaf0"];
const SEAMS = ["#fffaf0", "#3b6ea5", "#fffaf0"];
const SPINS = 12;
const balls = [];
function ballSprite(spin) {
  const index = ((Math.round((spin / (Math.PI * 2)) * SPINS) % SPINS) + SPINS) % SPINS;
  if (balls[index]) return balls[index];
  const size = BALL_RADIUS * 2 + 1;
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext("2d");
  const third = (Math.PI * 2) / 3;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x - BALL_RADIUS, dy = y - BALL_RADIUS;
    const distance = Math.hypot(dx, dy);
    if (distance > BALL_RADIUS + 0.3) continue;
    const angle = (((Math.atan2(dy, dx) - (index / SPINS) * Math.PI * 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const group = Math.floor(angle / third);
    const across = distance * Math.sin(angle - group * third);
    const panel = Math.min(2, Math.max(0, Math.floor(across / 1.7)));
    ctx.fillStyle = distance > BALL_RADIUS - 0.6 ? "#241a16" : (group % 2 ? SEAMS : PANELS)[panel];
    ctx.fillRect(x, y, 1, 1);
  }
  balls[index] = sprite;
  return sprite;
}

/* ---------- Man ---------- */
/* Forearms drawn over the sprite, which faces right here. Offsets are from its top-left corner. */
const ARMS = {
  hold: { x: 8, y: 13, rows: ["KKKKK.....", "CCCCSKKKK.", "cCCCSSSSSK", "KKKKKKKKK."] },
  brace: { x: 8, y: 12, rows: ["KKKK......", "CCCCKKKKK.", "cCCCSSSSSK", "KKKKssssK.", "....KKKK.."] },
  bump: { x: 8, y: 9, rows: [".......KKKK", ".....KKSSSK", "...KKSSSssK", "KKKCCSSsKK.", "CCCCCsKK...", "cCCCKK.....", "KKKK......."] },
  set: { x: 8, y: -3, rows: ["..KK..KK", ".KSSKKSSK", ".KSSKKSSK", ".KsSKKsSK", "..KSSKSSK", "..KSSSSK.", "..KCCSCK.", "..KCCCCK.", "..KCCCCK.", "..KCCCK..", "..KCCCK..", "..KCCK...", ".KCCK....", ".KCCK....", ".KCK....."] },
  dig: { x: 8, y: 13, rows: ["KKKK......", "CCCCKK....", "cCCCSSKKK.", "KKKKSSSSSK", "....KssssK", ".....KKKK."] },
};
const SKIN = { K: "#2c182c", C: "#862e76", c: "#5c1c56", S: "#f2c29c", s: "#d49676" };

function paintMan(ctx, x, y, man, phase) {
  const frame = man.moving ? 1 + (Math.floor(man.walked / 5) % 2) : 0;
  const dir = man.moving < 0 ? "left" : phase === "over" ? "down" : "right";
  drawTrainer(ctx, { x, y, dir, frame });
  const arms = dir === "right" && ARMS[man.pose];
  if (arms) stamp(ctx, arms.rows, x + arms.x, y + arms.y, SKIN);
}

/* ---------- Rally count, up in the sky ---------- */
const DIGITS = [
  "01110100011000110001100011000101110", "00100011000010000100001000010001110",
  "01110100010000100010001000100011111", "11111000100010000010000011000101110",
  "00010001100101010010111110001000010", "11111100001111000001000011000101110",
  "00110010001000011110100011000101110", "11111000010001000100010000100001000",
  "01110100011000101110100011000101110", "01110100011000101111000010001001100",
];
function paintCount(ctx, { court }, colors, { count, range }) {
  const unit = 4;
  const text = String(count);
  const cells = [];
  let x = Math.round(court.x + (range.min + range.max) / 2 - (text.length * 6 * unit - unit) / 2);
  for (const digit of text) {
    [...DIGITS[digit]].forEach((on, i) => { if (on === "1") cells.push([x + (i % 5) * unit, court.y + 3 + Math.floor(i / 5) * unit]); });
    x += 6 * unit;
  }
  ctx.fillStyle = colors.ink;
  for (const [cx, cy] of cells) ctx.fillRect(cx - 1, cy - 1, unit + 2, unit + 3);
  ctx.fillStyle = colors.cloud;
  for (const [cx, cy] of cells) ctx.fillRect(cx, cy, unit, unit);
}

/* ---------- One frame ---------- */
export function paintFrame(ctx, scene, colors, game) {
  const { state } = game;
  const { court, ground, backdrop } = scene;
  const { ball, man, flight, phase } = state;
  ctx.drawImage(backdrop, 0, 0);
  paintWaves(ctx, scene, colors, state.time);
  if (phase !== "ready") paintCount(ctx, scene, colors, state);
  paintPalm(ctx, scene, colors);
  paintNet(ctx, scene, colors, "back");

  const shadow = (cx, half) => {
    ctx.fillStyle = colors.sandDark;
    ctx.fillRect(Math.round(cx - half), ground - 1, half * 2 + 1, 2);
    ctx.fillRect(Math.round(cx - half + 2), ground - 2, half * 2 - 3, 4);
  };
  const ballX = court.x + ball.x;
  shadow(court.x + man.x, 7);
  if (phase !== "ready") shadow(ballX, Math.max(3, Math.round(7 - ball.height / 16)));

  if (phase === "rally") {
    // Brackets on the sand close in on the landing spot and light up when a tap will connect.
    const open = 4 + Math.round(12 * Math.max(0, 1 - flight.age / flight.duration));
    const x = Math.round(court.x + flight.toX);
    ctx.fillStyle = game.inWindow() ? colors.accent : colors.line;
    for (const side of [-1, 1]) {
      ctx.fillRect(x + side * open - (side > 0 ? 0 : 1), ground + 2, 2, 5);
      ctx.fillRect(x + side * open - (side > 0 ? 2 : 0), ground + 6, 3, 1);
    }
  }

  const hop = Math.round(Math.sin(man.hop * Math.PI) * 4);
  paintMan(ctx, Math.round(court.x + man.x - TRAINER_W / 2), ground - TRAINER_H + 1 - hop, man, phase);
  ctx.drawImage(ballSprite(ball.spin), Math.round(ballX) - BALL_RADIUS, Math.round(ground - ball.height) - BALL_RADIUS);
  paintNet(ctx, scene, colors, "front");

  ctx.fillStyle = colors.sandDark;
  for (const speck of state.dust) ctx.fillRect(Math.round(court.x + speck.x), Math.round(ground - speck.height), 2, 2);
}
