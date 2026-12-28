/* Everything in town that moves by itself. `under` is drawn before Man, `over` after him. */
import { TILE, BUILDINGS, PLAN } from "./map.js";
import { chance, disc, penFor, sprite, stamp } from "./paint.js";

const PIGEON = {
  stand: [".kk......", "kggk.....", "oggkkkk..", ".kgggggk.", "..kgggwwk", "...kkkkk.", "....o.o.."],
  peck: [".........", "....kkkk.", ".kkggggk.", "kggkggwwk", "kggkkkkk.", ".o..o.o..", "........."],
  up: ["ww.....w.", ".ww...ww.", "..wwgww..", "okggggk..", ".kkgggkk.", "....kk...", "........."],
  down: [".........", "..kkk....", "okggggk..", ".wwgggww.", "ww.kk..ww", "w.......w", "........."],
};
const DUCK = ["..kkk......", ".kyyyk.....", "okykyk...k.", ".kyyykkkkyk", "..kyyyyyyyk", "..kywwwwyk.", "...kkkkkk.."];
const BALL = [".kkkk.", "kwwawk", "kwaawk", "kbwwak", "kwbwwk", ".kkkk."];
/* Two beach players. Rows for the head, then ready and hitting bodies. */
const HEADS = {
  front: ["....kkkkk....", "...khhhhhk...", "..khhhhhhhk..", "..khssssshk..", "..kskssskSk..", "...ksssssk..."],
  back: ["....kkkkk....", "...khhhhhk...", "..khhhhhhhk..", "..khhhhhhhk..", "..khhhhhhhk..", "...khhhhhk..."],
};
const READY = [".kkcccccckk..", "kscccccccsk..", "ksccccccckk..", ".kkcccccck...", "..kpppppk....", "..ksk.ksk....", "..kkk.kkk...."];
const HIT = ["..kcccccck...", "..kcccccck...", "..kcccccck...", "..kcccccck...", "..kpppppk....", ".ksk...ksk...", ".kkk...kkk..."];
const ARMS = [".sk......ks..", ".sk......ks..", ".sk......ks..", ".sk......ks..", ".sk......ks..", ".ksk....ksk.."];

function player(face, colors) {
  const pose = (hitting) => sprite(13, 16, (r) => {
    if (hitting) stamp(r, ARMS, colors, 0, 0);
    stamp(r, HEADS[face], colors, 0, 3);
    stamp(r, hitting ? HIT : READY, colors, 0, 9);
  });
  return { ready: pose(false), hit: pose(true) };
}

function gearFrame(c, turn) {
  return sprite(23, 23, (r) => {
    const teeth = (color, reach, half) => {
      for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) {
        const distance = Math.hypot(x, y);
        const angle = ((Math.atan2(y, x) / (Math.PI / 4) + turn) % 1 + 1) % 1;
        if (distance <= reach && (distance < reach - 3 || Math.abs(angle - 0.5) > 0.5 - half)) r(color, 11 + x, 11 + y);
      }
    };
    teeth(c.line, 11, 0.32); teeth(c.amber, 9.8, 0.24);
    disc(r, c.amberSoft, 10, 10, 5); disc(r, c.amber, 11, 11, 5); disc(r, c.line, 11, 11, 3); disc(r, c.metal, 11, 11, 2);
  });
}

export const lifeSprites = (c) => ({
  pigeon: Object.fromEntries(Object.entries(PIGEON).map(([pose, rows]) => [pose, [false, true].map((flip) => sprite(9, 7, (r) =>
    stamp(r, flip ? rows.map((row) => [...row].reverse().join("")) : rows, { k: c.line, g: "#8d96aa", w: "#e8ecf4", o: c.amber })))])),
  duck: [false, true].map((flip) => sprite(11, 7, (r) =>
    stamp(r, flip ? DUCK.map((row) => [...row].reverse().join("")) : DUCK, { k: c.line, y: "#fff6df", w: c.creamDark, o: c.amber }))),
  ball: sprite(6, 6, (r) => stamp(r, BALL, { k: c.line, w: "#ffffff", a: c.amber, b: c.waterLit })),
  far: player("front", { k: c.line, h: "#6b3f22", s: "#c98d5e", S: "#c98d5e", c: c.amber, p: c.velvet }),
  near: player("back", { k: c.line, h: "#2a1d18", s: "#8f5c38", S: "#8f5c38", c: c.waterDark, p: c.paper }),
  gear: [0, 0.34, 0.67].map((turn) => gearFrame(c, turn)),
});

/* ---------- Volleyball ---------- */
const FLIGHT = 1150;                              // ms from one player to the other
const SPOTS = [0, -10, 14, 6, -18, -4, 10, 18];   // where each hit happens, sideways from the middle
const spotFor = (hit) => 48 + SPOTS[((hit % 8) + 8) % 8];
const FAR_Y = 23, NEAR_Y = 86, NET_Y = 58;

function drawRally(ctx, town, time) {
  const { sprites } = town;
  const x0 = BUILDINGS.hobbies.x * TILE, y0 = BUILDINGS.hobbies.y * TILE;
  const hit = Math.floor(time / FLIGHT), part = (time % FLIGHT) / FLIGHT;
  const toFar = hit % 2 === 0;
  // The player who is not hitting next shuffles across to where the ball will come down.
  const along = (isFar) => {
    const mine = isFar === toFar ? hit - 1 : hit;     // their last hit
    const step = (isFar === toFar ? 0.5 : 0) + part / 2;
    const run = Math.max(0, Math.min(1, (step - 0.12) / 0.7));
    return { x: Math.round(spotFor(mine) + (spotFor(mine + 2) - spotFor(mine)) * run), step, busy: run > 0 && run < 1 && spotFor(mine) !== spotFor(mine + 2) };
  };
  const drawPlayer = (isFar) => {
    const { x, step, busy } = along(isFar);
    const swing = step < 0.09 || step > 0.93;
    const bob = busy && Math.floor(time / 110) % 2 ? 1 : 0;
    const feet = isFar ? FAR_Y : NEAR_Y;
    ctx.fillStyle = town.shade;
    ctx.fillRect(x0 + x - 5, y0 + feet - 2, 11, 3);
    ctx.drawImage((isFar ? sprites.far : sprites.near)[swing ? "hit" : "ready"], x0 + x - 6, y0 + feet - 16 - bob - (swing ? 1 : 0));
  };
  const from = toFar ? NEAR_Y : FAR_Y, to = toFar ? FAR_Y : NEAR_Y;
  const ballX = Math.round(spotFor(hit) + (spotFor(hit + 1) - spotFor(hit)) * part);
  const ground = Math.round(from + (to - from) * part);
  const high = Math.round(17 + 4 * 30 * part * (1 - part));
  const drawBall = () => {
    ctx.fillStyle = town.shade;
    ctx.fillRect(x0 + ballX - 2, y0 + ground - 1, 5, 2);
    ctx.drawImage(sprites.ball, x0 + ballX - 3, y0 + ground - high - 3);
  };
  drawPlayer(true);
  if (ground < NET_Y) drawBall();
  ctx.fillStyle = town.shade;
  ctx.fillRect(x0 + 6, y0 + NET_Y - 1, 86, 2);
  ctx.drawImage(sprites.net, x0 + 4, y0 + NET_Y - 32);
  if (ground >= NET_Y) drawBall();
  drawPlayer(false);
}

/* ---------- Pigeons ----------
   They peck around the plaza, take off when Man gets close, and come back when he has gone. */
const PERCHES = [[18.1, 11.7], [20.5, 11.1], [19.9, 12.9], [17.4, 10.4], [22.3, 11.9], [16.1, 9.6], [21.9, 8.9]];

export function createLife() {
  const birds = PERCHES.map(([x, y], i) => ({ home: [x * TILE, y * TILE], x: x * TILE, y: y * TILE, high: 0, mode: "ground", wait: 0, flip: i % 2 === 0, seed: i }));

  function update(dt, time, [mx, my], still) {
    let flying = false;
    for (const bird of birds) {
      const [hx, hy] = bird.home;
      const near = Math.hypot(mx + 8 - hx, my + 14 - hy) < 27;
      if (still) { bird.mode = near ? "away" : "ground"; [bird.x, bird.y] = bird.home; bird.high = 0; continue; }
      if (bird.mode === "ground" && near) {
        bird.mode = "off";
        const side = hx >= mx + 8 ? 1 : -1;
        bird.speed = [side * (46 + chance(bird.seed, 1) * 50), -(18 + chance(bird.seed, 2) * 40)];
        bird.flip = side > 0;
        bird.wait = 0;
      } else if (bird.mode === "off") {
        flying = true;
        bird.wait += dt;
        bird.x += (bird.speed[0] * dt) / 1000;
        bird.y += (bird.speed[1] * dt) / 1000;
        bird.high += (dt / 1000) * (40 + bird.wait * 0.09);
        if (bird.wait > 2200) { bird.mode = "away"; bird.wait = 5000 + bird.seed * 900; }
      } else if (bird.mode === "away") {
        bird.wait -= dt;
        if (bird.wait < 0 && !near) { bird.mode = "back"; bird.wait = 0; }
      } else if (bird.mode === "back") {
        flying = true;
        bird.wait = Math.min(1, bird.wait + dt / 1500);
        const left = (1 - bird.wait) ** 2;
        bird.x = hx + (bird.flip ? -1 : 1) * left * 120;
        bird.y = hy;
        bird.high = left * 130;
        if (bird.wait === 1) { bird.mode = "ground"; bird.high = 0; bird.x = hx; }
      }
    }
    return flying;
  }

  const drawBird = (ctx, town, time, bird) => {
    if (bird.mode === "away") return;
    const flying = bird.mode !== "ground";
    const beat = Math.floor(time / 380 + bird.seed * 1.7) % 7;
    const pose = flying ? (Math.floor(time / 70 + bird.seed) % 2 ? "up" : "down") : beat === 2 || beat === 4 ? "peck" : "stand";
    const x = Math.round(bird.x), y = Math.round(bird.y);
    if (bird.high < 60) { ctx.fillStyle = town.shade; ctx.fillRect(x - 3, y - 1, 7, 2); }
    ctx.drawImage(town.sprites.pigeon[pose][bird.flip ? 1 : 0], x - 4, y - 7 - Math.round(bird.high));
  };

  function under(ctx, town, time) {
    const { colors: c, sprites } = town;
    const r = penFor(ctx);
    for (const [x, y, kind] of town.flowers) ctx.drawImage(sprites.flowers[kind][Math.floor(time / 640 + (x + y) / 48) % 2], x, y);

    // Light on the pond, and its one resident.
    for (const [x, y, seed] of RIPPLES) {
      const beat = Math.floor(time / 520 + seed * 6) % 6;
      if (beat < 3) r(c.waterLit, x + beat, y, beat === 1 ? 7 : 4, 1);
    }
    const lap = (time / 90) % 88, back = lap > 44;
    const duckX = 33 * TILE + Math.floor(back ? 88 - lap : lap), duckY = 14 * TILE + 8 + (Math.floor(time / 700) % 2);
    r(c.waterDark, duckX - 1, duckY + 6, 13, 1); r(c.waterLit, back ? duckX + 11 : duckX - 5, duckY + 7, 5, 1);
    ctx.drawImage(sprites.duck[back ? 0 : 1], duckX, duckY);

    const shop = town.places.projects;
    ctx.drawImage(sprites.gear[Math.floor(time / 170) % 3], shop.x + 62, shop.y + 34);

    // Flags on the arena rim.
    const arena = town.places.battle;
    for (const [dx, dy, color] of [[14, 17, c.copper], [38, 12, c.amber], [73, 12, c.copper], [97, 17, c.amber]]) {
      const x = arena.x + dx, y = arena.y + dy;
      r(c.line, x - 1, y - 17, 3, 18); r(c.paper, x, y - 16, 1, 16);
      for (let i = 0; i < 11; i++) {
        const lift = Math.round(Math.sin(time / 190 - i * 0.75 + dx) * 1.2 * (i / 10));
        r(c.line, x + 2 + i, y - 17 + lift, 1, 9 - Math.floor(i / 3)); r(color, x + 2 + i, y - 16 + lift, 1, 7 - Math.floor(i / 3));
      }
    }
    drawRally(ctx, town, time);
    for (const bird of birds) if (bird.mode === "ground") drawBird(ctx, town, time, bird);
  }

  function over(ctx, town, time, man) {
    const { colors: c } = town;
    const r = penFor(ctx);
    const shop = town.places.projects;
    for (let i = 0; i < 4; i++) {
      const age = (time / 3400 + i / 4) % 1;
      const size = 2 + Math.round(age * 3);
      ctx.globalAlpha = age < 0.5 ? 0.85 : age < 0.75 ? 0.55 : 0.3;
      disc(r, c.paper, shop.x + 80 + Math.round(Math.sin(age * 5 + i) * 3 + age * 9), shop.y - Math.round(age * 34), size);
      ctx.globalAlpha = 1;
    }
    if (man.target) {
      const [tx, ty] = man.target, out = Math.floor(time / 180) % 2;
      for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [15, 0, -1, 1], [0, 15, 1, -1], [15, 15, -1, -1]]) {
        const x = tx * TILE + cx - sx * out, y = ty * TILE + cy - sy * out;
        r(c.line, Math.min(x, x + 4 * sx), y, 5, 1); r(c.line, x, Math.min(y, y + 4 * sy), 1, 5);
        r("#ffffff", Math.min(x + sx, x + 4 * sx), y + sy, 4, 1); r("#ffffff", x + sx, Math.min(y + sy, y + 4 * sy), 1, 4);
      }
    }
    for (const bird of birds) if (bird.mode !== "ground") drawBird(ctx, town, time, bird);
  }

  /* The speech bubble that ties the text box to Man. */
  function bubble(ctx, town, time, man) {
    const { colors: c } = town;
    const r = penFor(ctx);
    const x = man.x + 9, y = man.y - 18;
    r(c.line, x + 1, y, 15, 11); r(c.line, x, y + 1, 17, 9); r(c.paper, x + 1, y + 1, 15, 9);
    r(c.line, x + 2, y + 10, 5, 2); r(c.paper, x + 3, y + 9, 3, 2); r(c.line, x + 2, y + 12, 3, 1);
    for (let i = 0; i < 3; i++) r(Math.floor(time / 160) % 4 > i ? c.copper : c.creamDark, x + 3 + i * 4, y + 5, 3, 3);
  }

  /* Fireflies, drawn on top of the dusk. */
  function lights(ctx, town, time) {
    const r = penFor(ctx);
    FIREFLIES.forEach(([x, y], i) => {
      const glow = (time / 1900 + i * 0.37) % 1;
      if (glow > 0.55) return;
      const px = Math.round(x + Math.sin(time / 1300 + i) * 9), py = Math.round(y + Math.cos(time / 900 + i * 2) * 6);
      r("rgba(255, 226, 130, 0.35)", px - 1, py, 3, 1); r("rgba(255, 226, 130, 0.35)", px, py - 1, 1, 3); r("#fff3b8", px, py);
    });
  }
  return { update, under, over, bubble, lights };
}

const wet = (x, y) => PLAN[y]?.[x] === "~";
const RIPPLES = [];
PLAN.forEach((row, y) => [...row].forEach((mark, x) => {
  if (wet(x, y) && wet(x - 1, y) && wet(x + 1, y) && wet(x, y - 1) && wet(x, y + 1)) {
    RIPPLES.push([x * TILE + Math.floor(chance(x, y, 61) * 7), y * TILE + 3 + Math.floor(chance(x, y, 62) * 10), chance(x, y, 63)]);
  }
}));
const FIREFLIES = [[5, 10], [10, 16], [15, 15], [22, 14], [24, 17], [31, 12], [33, 17], [36, 11], [8, 19], [28, 19.5], [17, 14.4], [2.6, 18]].map(([x, y]) => [x * TILE, y * TILE]);
