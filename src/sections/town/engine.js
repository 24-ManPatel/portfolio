/* The running town: Man, the camera, the signs and the frame loop. No React in here.
   One canvas pixel is one art pixel. CSS scales the canvas up by a whole number of device
   pixels, which keeps every pixel square and makes each frame cheap to draw. */
import { TILE, COLS, ROWS, BUILDINGS, PLAZA, ENTRANCE, DIRS, isOpen, doorAt, findPath } from "./map.js";
import { bakeTown, MARGIN_X, MARGIN_Y } from "./scenery.js";
import { createLife } from "./life.js";
import { drawTrainer, TRAINER_W, TRAINER_H } from "../../ui/sprite.jsx";

const STEP = 160;            // ms per tile at a stroll
const LONGEST_TRIP = 1400;   // long trips speed up to fit in this
const INTRO = 1000;
const GAP = 10;              // CSS px kept between the panels and anything important
const SIGN_H = 44;
const STEP_FRAMES = [1, 0, 2, 0];

/* The part of the map the camera keeps in the uncovered part of the screen. */
const CORE = { left: 8, top: 14, right: COLS * TILE - 8, bottom: ROWS * TILE - 26 };

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const overlap = (a, b) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

function bakeMan() {
  const frames = {};
  for (const dir of Object.keys(DIRS)) {
    frames[dir] = [0, 1, 2].map((frame) => {
      const canvas = document.createElement("canvas");
      canvas.width = TRAINER_W; canvas.height = TRAINER_H;
      drawTrainer(canvas.getContext("2d"), { dir, frame });
      return canvas;
    });
  }
  return frames;
}

/* `on`: { arrive(key, byKeyboard), leave(), bump() }. `signs`: { key: element }. */
export function createTown(canvas, { signs, night, reduced, spot, intro, on }) {
  const ctx = canvas.getContext("2d");
  const manFrames = bakeMan();
  const life = createLife();
  let town = null;
  let screen = null;

  const start = intro ? ENTRANCE : spot;
  const man = { x: start[0], y: start[1], dir: "down", path: [], pace: STEP, moving: null, t: 0, walked: 0, talking: false };
  let goal = null;               // tile or building we are walking to
  let atDoor = doorAt(man.x, man.y);
  let held = [];                 // direction keys that are down, newest last
  let lead = [0, 0];             // camera offset from Man; only used while he walks in
  let entering = intro;
  let idle = 0;                  // ms spent standing still
  let focused = null;            // building whose sign has keyboard focus
  let frame = 0, last = 0, lastDraw = 0, running = false;
  let time = reduced ? 1700 : 0; // held still, the ball hangs over the net

  if (intro) {
    man.path = findPath(ENTRANCE, PLAZA);
    man.pace = INTRO / man.path.length;
    lead = [(PLAZA[0] - ENTRANCE[0]) * TILE, (PLAZA[1] - ENTRANCE[1]) * TILE];
  }

  /* ---------- Walking ---------- */
  const position = () => {
    const [dx, dy] = man.moving ? DIRS[man.moving] : [0, 0];
    return [Math.round((man.x + dx * man.t) * TILE), Math.round((man.y + dy * man.t) * TILE)];
  };
  function arrive(byKeyboard) {
    atDoor = doorAt(man.x, man.y);
    if (!atDoor) return;
    if (!byKeyboard) man.dir = "down"; // he turns round to tell you about it
    on.arrive(atDoor, byKeyboard);
  }
  function begin(dir) {
    man.dir = dir;
    if (!isOpen(man.x + DIRS[dir][0], man.y + DIRS[dir][1])) return false;
    if (atDoor) { atDoor = null; on.leave(); }
    man.moving = dir;
    man.t = 0;
    return true;
  }
  function next() {
    if (man.path.length) begin(man.path.shift());
    else if (held.length) { man.pace = STEP; begin(held[held.length - 1]); }
  }
  /* Left alone, he glances around. */
  function lookAround(dt) {
    if (reduced || man.talking || (idle === 0 && man.dir !== "down")) return;
    idle += dt;
    const beat = idle % 5200;
    man.dir = beat < 3400 ? "down" : beat < 4100 ? "left" : beat < 4300 ? "down" : beat < 5000 ? "right" : "down";
  }
  function walk(dt) {
    if (!man.moving) next();
    if (!man.moving) { man.walked = 0; lookAround(dt); return; }
    idle = 0;
    man.walked += dt;
    man.t += dt / man.pace;
    while (man.moving && man.t >= 1) {
      const carry = man.t - 1;
      man.x += DIRS[man.moving][0];
      man.y += DIRS[man.moving][1];
      const byPath = Boolean(goal);
      man.moving = null;
      man.t = 0;
      if (!man.path.length) {
        if (entering) man.dir = "down";
        entering = false;
        goal = null;
        arrive(!byPath);
      }
      if (atDoor) break;
      next();
      if (man.moving) man.t = carry;
    }
  }
  /* The rest of the walk-in is skipped: the camera glides to wherever he is now. */
  function stopEntering() {
    if (!entering) return;
    const [x, y] = position();
    lead = [PLAZA[0] * TILE - x, PLAZA[1] * TILE - y];
    entering = false;
    man.path = [];
  }
  function send(tile) {
    stopEntering();
    held = [];
    const from = man.moving ? [man.x + DIRS[man.moving][0], man.y + DIRS[man.moving][1]] : [man.x, man.y];
    const path = findPath(from, tile);
    goal = path.reduce(([x, y], dir) => [x + DIRS[dir][0], y + DIRS[dir][1]], from);
    if (reduced) {
      if (path.length && atDoor) { atDoor = null; on.leave(); }
      [man.x, man.y] = goal;
      man.moving = null; man.path = []; man.dir = "down"; goal = null;
      arrive(false);
      return refresh();
    }
    man.path = path;
    man.pace = Math.min(STEP, LONGEST_TRIP / Math.max(1, path.length));
    if (!path.length && !man.moving) { goal = null; arrive(false); }
    return refresh();
  }

  /* ---------- Camera ---------- */
  /* Largest uncovered rectangle: beside the title plate, or between it and the text box. */
  function findSafe({ width, plate, box }) {
    const bottom = box.top - GAP;
    const beside = { left: plate.right + GAP, top: 0, right: width, bottom };
    const below = { left: 0, top: plate.bottom + GAP, right: width, bottom };
    const area = (r) => Math.max(0, r.right - r.left) * Math.max(0, r.bottom - r.top);
    return area(beside) > area(below) ? beside : below;
  }
  const safeNow = { left: 0, top: 0, right: 1, bottom: 1 };
  function camera() {
    const [mx, my] = position();
    const x = mx + Math.round(lead[0]) + TILE / 2;
    const y = my + Math.round(lead[1]) + TILE / 2;
    const s = { left: Math.round(safeNow.left), top: Math.round(safeNow.top), right: Math.round(safeNow.right), bottom: Math.round(safeNow.bottom) };
    const height = s.bottom - s.top;
    const lower = clamp((height - 34) / 2, 0, 30); // look a little above him, towards the buildings
    const along = (point, middle, low, high, coreLow, coreHigh) =>
      high - low >= coreHigh - coreLow
        ? Math.round((coreLow + coreHigh) / 2 - (low + high) / 2)
        : clamp(point - middle, coreLow - low, coreHigh - high);
    return [
      along(x, Math.round((s.left + s.right) / 2), s.left, s.right, CORE.left, CORE.right),
      along(y, Math.round((s.top + s.bottom) / 2 + lower), s.top, s.bottom, CORE.top, CORE.bottom),
    ];
  }
  function easeCamera(dt) {
    const k = reduced ? 1 : 1 - Math.exp(-dt / 90);
    let still = true;
    for (const side of Object.keys(safeNow)) {
      const target = screen.safe[side] / screen.zoom;
      if (Math.abs(target - safeNow[side]) > 0.5) { safeNow[side] += (target - safeNow[side]) * k; still = false; }
      else safeNow[side] = target;
    }
    if (entering) {
      const [x, y] = position();
      lead = [PLAZA[0] * TILE - x, PLAZA[1] * TILE - y];
    } else if (lead[0] || lead[1]) {
      lead = lead.map((value) => (Math.abs(value) < 0.6 ? 0 : value * (1 - k)));
      still = false;
    }
    return still;
  }

  /* ---------- Signs ----------
     A sign floats over its building. If the building is off screen, or under a panel, the sign
     waits at the edge of the uncovered area with an arrow. Signs never cover panels, Man or
     each other; when there is no room the farthest ones hide until they are focused. */
  const placed = Object.fromEntries(Object.keys(BUILDINGS).map((key) => [key, { y: null, slide: 0 }]));
  function placeSigns(camX, camY, dt) {
    const { zoom, width, safe, boxTop, plate, menu, widths } = screen;
    const [mx, my] = position();
    const manBox = {
      left: (mx - camX) * zoom - 4, right: (mx - camX + TILE) * zoom + 4,
      top: (my - camY - 6) * zoom - 4, bottom: (my - camY + TILE) * zoom + 4,
    };
    const stage = { left: 0, top: 0, right: width, bottom: boxTop };
    const middle = [(safe.left + safe.right) / 2, (safe.top + safe.bottom) / 2];
    const solid = [plate, menu, manBox].filter(Boolean);

    const wanted = Object.entries(BUILDINGS).map(([key, spot]) => {
      const art = town.places[key];
      const area = {
        left: (art.x - camX) * zoom, right: (art.x + art.w - camX) * zoom,
        top: (art.y - camY) * zoom, bottom: (art.y + art.h - camY) * zoom,
      };
      const inView = { left: Math.max(0, area.left), top: Math.max(0, area.top), right: Math.min(width, area.right), bottom: Math.min(boxTop, area.bottom) };
      const seen = overlap(area, stage) - (overlap(area, stage) ? overlap(inView, plate) : 0);
      // Signs already showing get the benefit of the doubt, so they do not flicker as he runs past.
      const before = signs[key]?.dataset.state;
      const here = seen > (before === "here" ? 0.15 : 0.28) * (area.right - area.left) * (area.bottom - area.top) || key === atDoor;
      const steps = Math.abs(spot.door[0] - man.x) + Math.abs(spot.door[1] - man.y);
      const rank = key === focused ? -200 : key === atDoor ? -100 : (here ? steps : 100 + steps) - (before === "hidden" ? 0 : 5);
      // An off-screen building is signposted from the street, not from its roof.
      const y = here ? area.top + art.sign * zoom : (spot.door[1] * TILE - camY) * zoom;
      return { key, here, area, rank, x: (area.left + area.right) / 2, y };
    }).sort((a, b) => a.rank - b.rank);

    const visiting = wanted.find((sign) => sign.key === atDoor)?.area; // keep the view of it clear
    const facades = wanted.filter((sign) => sign.here).map((sign) => sign.area);
    const taken = [];
    const perSide = { left: 0, middle: 0, right: 0 };
    for (const sign of wanted) {
      const element = signs[sign.key];
      if (!element) continue;
      const bounds = sign.here ? { left: 0, top: 0, right: width, bottom: boxTop } : safe;
      let state = "here";
      if (!sign.here) {
        const dx = (sign.x - middle[0]) / (safe.right - safe.left);
        const dy = (sign.y - middle[1]) / (safe.bottom - safe.top);
        state = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down";
      }
      const w = widths[sign.key] + (sign.here ? 0 : 18);
      const left = bounds.left + w / 2 + 8, right = bounds.right - w / 2 - 8;
      const low = bounds.top + SIGN_H / 2, high = bounds.bottom - SIGN_H / 2 + 4;
      const wish = { x: clamp(sign.x, left, right), y: clamp(sign.y, low, high) };

      // The nearest free height in one column, or nothing.
      const findRoom = (x, offFacades) => {
        const side = x < middle[0] - 50 ? "left" : x > middle[0] + 50 ? "right" : "middle";
        if (sign.key !== focused && !sign.here && perSide[side] >= 3) return null;
        for (let step = 0; step <= 200; step += 4) for (const y of step ? [wish.y + step, wish.y - step] : [wish.y]) {
          if (y < low || y > high) continue;
          const reach = { left: x - w / 2 - 4, right: x + w / 2 + 4, top: y - SIGN_H / 2, bottom: y + SIGN_H / 2 };
          const plank = { left: x - w / 2 - 6, right: x + w / 2 + 6, top: y - 18, bottom: y + 18 };
          if (taken.some((other) => overlap(reach, other)) || solid.some((panel) => overlap(plank, panel))) continue;
          if (!sign.here && visiting && overlap(plank, visiting)) continue;
          if (offFacades && facades.some((area) => overlap(plank, area))) continue;
          taken.push(reach);
          perSide[side]++;
          return { x, y };
        }
        return null;
      };
      // On the smallest screens there may be no room above Man, so an arrow from the middle can move to a side.
      const columns = !sign.here && Math.abs(wish.x - middle[0]) <= 50 ? [wish.x, left, right] : [wish.x];
      const search = (offFacades) => columns.reduce((found, x) => found || findRoom(x, offFacades), null);
      // An arrow drawn on another building reads as that building's name, so that is the last resort.
      let spot = (!sign.here && search(true)) || search(false);
      const memory = placed[sign.key];
      if (!spot) {
        element.dataset.state = "hidden";
        memory.y = null;
        if (sign.key !== focused) continue;
        spot = wish;
      }
      const { x, y } = spot;
      // When a sign has to jump out of another's way, slide it there.
      if (memory.y !== null && !reduced && Math.abs(memory.y - y) > 22) memory.slide += memory.y - y;
      memory.y = y;
      memory.slide = Math.abs(memory.slide) < 1 ? 0 : memory.slide * Math.exp(-dt / 70);
      element.dataset.state = state;
      element.style.transform = `translate(${Math.round(x - w / 2)}px, ${Math.round(y + memory.slide - SIGN_H / 2)}px)`;
    }
  }

  /* ---------- Drawing ---------- */
  function draw(dt) {
    const [camX, camY] = camera();
    const [mx, my] = position();
    const view = { x: camX, y: camY, w: canvas.width, h: canvas.height };
    ctx.fillStyle = town.beyond;
    ctx.fillRect(0, 0, view.w, view.h);
    ctx.drawImage(town.ground, -MARGIN_X - camX, -MARGIN_Y - camY);
    ctx.save();
    ctx.translate(-camX, -camY);

    life.under(ctx, town, time);
    const feet = my + TILE;
    const image = manFrames[man.dir][man.moving ? STEP_FRAMES[Math.floor(man.walked / 80) % 4] : 0];
    ctx.fillStyle = town.shade;
    ctx.fillRect(mx + 2, feet - 3, 12, 3);
    ctx.fillRect(mx + 4, feet - 4, 8, 5);
    ctx.drawImage(image, mx, feet - TRAINER_H);
    // Anything standing in front of him is drawn again over him.
    const manRect = { left: mx, top: feet - TRAINER_H, right: mx + TRAINER_W, bottom: feet };
    const front = town.standing.filter((item) => item.base > feet && overlap(manRect, { left: item.x, top: item.y, right: item.x + item.image.width, bottom: item.y + item.image.height }));
    if (front.length) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(mx, feet - TRAINER_H, TRAINER_W, TRAINER_H);
      ctx.clip();
      for (const item of front) ctx.drawImage(item.image, item.x, item.y);
      ctx.restore();
    }
    life.over(ctx, town, time, { target: goal && !entering && man.path.length ? goal : null });
    ctx.restore();

    if (town.night) {
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(town.night, -MARGIN_X - camX, -MARGIN_Y - camY);
      ctx.globalCompositeOperation = "source-over";
      ctx.save();
      ctx.translate(-camX, -camY);
      life.lights(ctx, town, time);
      // Man catches a little more light than his surroundings, so he is never hard to find.
      if (!front.length) { ctx.globalAlpha = 0.45; ctx.drawImage(image, mx, feet - TRAINER_H); ctx.globalAlpha = 1; }
      ctx.restore();
    }
    if (man.talking) {
      ctx.save();
      ctx.translate(-camX, -camY);
      life.bubble(ctx, town, time, { x: mx, y: my });
      ctx.restore();
    }
    placeSigns(camX, camY, dt);
  }

  function tick(now) {
    frame = 0;
    if (!town || !screen) return;
    const dt = Math.min(60, now - (last || now));
    last = now;
    if (running) time += dt;
    walk(dt);
    const still = easeCamera(dt);
    const birdsUp = life.update(dt, time, position(), reduced);
    const sliding = Object.values(placed).some((sign) => sign.slide);
    // Smoke and water look right at 20 frames a second. Walking needs all of them.
    const busy = man.moving || man.path.length || held.length || !still || birdsUp || sliding;
    if (busy || !running || now - lastDraw > 48) { draw(now - lastDraw); lastDraw = now; }
    // Off screen everything waits. With reduced motion there is no loop, only frames until things settle.
    if (running || (reduced && busy)) frame = requestAnimationFrame(tick);
    else last = 0;
  }
  function refresh() { if (!frame) frame = requestAnimationFrame(tick); }

  return {
    /* Repaint the scenery, for a new region or at nightfall. */
    paint(region) { town = bakeTown({ region, night }); refresh(); },

    /* Rectangles are CSS pixels relative to the canvas corner. `menu` may be null. */
    layout({ width, height, plate, box, menu, widths }) {
      const dpr = window.devicePixelRatio || 1;
      const cssZoom = Math.max(2, Math.round(Math.sqrt(width * height) / 330));
      const pixels = Math.max(1, Math.round(cssZoom * dpr));
      const zoom = pixels / dpr;
      const w = Math.ceil(width / zoom), h = Math.ceil(height / zoom);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      canvas.style.width = `${w * zoom}px`;
      canvas.style.height = `${h * zoom}px`;
      ctx.imageSmoothingEnabled = false;
      const first = !screen;
      screen = { width, height, zoom, plate, menu, widths, boxTop: box.top - 4, safe: findSafe({ width, plate, box }) };
      if (first) for (const side of Object.keys(safeNow)) safeNow[side] = screen.safe[side] / zoom;
      lastDraw = 0;
      refresh();
    },

    visit(key) { send(BUILDINGS[key].door); },
    /* A tap at a point on the canvas (CSS px): a building, or somewhere to stand. */
    tap(x, y) {
      const [camX, camY] = camera();
      const wx = x / screen.zoom + camX, wy = y / screen.zoom + camY;
      const key = this.buildingAt(x, y);
      if (key) send(BUILDINGS[key].door);
      else send([clamp(Math.floor(wx / TILE), 0, COLS - 1), clamp(Math.floor(wy / TILE), 0, ROWS - 1)]);
    },
    buildingAt(x, y) {
      if (!town || !screen) return null;
      const [camX, camY] = camera();
      const wx = x / screen.zoom + camX, wy = y / screen.zoom + camY;
      return Object.keys(BUILDINGS).find((key) => {
        const art = town.places[key];
        return wx >= art.x && wx < art.x + art.w && wy >= art.y && wy < art.y + art.h;
      }) || null;
    },
    press(dir) {
      if (held.includes(dir)) return;
      stopEntering();
      man.path = []; goal = null;
      held.push(dir);
      const target = [man.x + DIRS[dir][0], man.y + DIRS[dir][1]];
      if (!man.moving && !isOpen(...target)) { man.dir = dir; on.bump(); }
      else if (!man.moving && !reduced) next(); // a quick tap of the key is still a step
      if (reduced) {
        held = [];
        if (isOpen(...target)) {
          if (atDoor) { atDoor = null; on.leave(); }
          [man.x, man.y] = target; man.dir = dir;
          arrive(true);
        }
      }
      refresh();
    },
    release(dir) { held = held.filter((item) => item !== dir); },
    releaseAll() { held = []; },
    focus(key) { focused = key; refresh(); },
    talk(yes) { man.talking = yes; refresh(); },
    door: () => atDoor,
    spot: () => [man.x, man.y],
    run(yes) { running = yes && !reduced; last = 0; if (!yes) held = []; refresh(); },
    destroy() { cancelAnimationFrame(frame); frame = -1; },
  };
}
