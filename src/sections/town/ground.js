/* Lawn, paths, plaza and pond, worked out pixel by pixel so edges come out worn and rounded. */
import { TILE, COLS, ROWS, tileAt } from "./map.js";
import { chance, disc, penFor, rgb, stamp } from "./paint.js";

const LAWN = 0, PATH = 1, PLAZA = 2, WATER = 3, WOODS = 4, HOUSE = 5;
const kindOf = (mark) => ({ "=": PATH, o: PLAZA, "~": WATER, "#": WOODS, B: HOUSE, S: HOUSE }[mark] ?? LAWN);
const paved = (kind) => kind === PATH || kind === PLAZA;

/* Smooth noise for patches of lighter and darker ground. */
function noise(size, salt) {
  const across = Math.ceil((COLS * TILE) / size) + 2, down = Math.ceil((ROWS * TILE) / size) + 2;
  const points = Float32Array.from({ length: across * down }, (_, i) => chance(i % across, Math.floor(i / across), salt));
  return (x, y) => {
    const cx = Math.floor(x / size), cy = Math.floor(y / size), i = cy * across + cx;
    const fx = x / size - cx, fy = y / size - cy;
    return (points[i] * (1 - fx) + points[i + 1] * fx) * (1 - fy) + (points[i + across] * (1 - fx) + points[i + across + 1] * fx) * fy;
  };
}

export function paintGround(ctx, c, marginX, marginY) {
  const width = COLS * TILE, height = ROWS * TILE;
  const tile = (x, y) => kindOf(tileAt(x, y));
  /* A tile with only its own kind around it has no edges to work out, and most tiles are like that. */
  const calm = Array.from({ length: ROWS * COLS }, (_, i) => {
    const x = i % COLS, y = Math.floor(i / COLS), kind = tile(x, y);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (tile(x + dx, y + dy) !== kind) return false;
    return true;
  });
  const wander = (n, salt) => Math.floor(chance(n >> 2, salt) * 3) - 1;
  const wanderX = Array.from({ length: height }, (_, y) => wander(y, 1)), wanderY = Array.from({ length: width }, (_, x) => wander(x, 2));

  function kindAt(x, y) {
    const here = tile(x >> 4, y >> 4);
    if (here === PLAZA) return PLAZA;
    const wx = x + wanderX[y], wy = y + wanderY[x];
    const bx = wx >> 4, by = wy >> 4;
    let kind = tile(bx, by);
    if (kind === PLAZA) kind = here;
    if (kind === HOUSE) return here === HOUSE ? LAWN : here;
    const lx = wx & 15, ly = wy & 15;
    const corner = (lx < 8 ? lx : 15 - lx) + (ly < 8 ? ly : 15 - ly);
    if (corner >= 8) return kind;
    const nextX = tile(bx + (lx < 8 ? -1 : 1), by), nextY = tile(bx, by + (ly < 8 ? -1 : 1));
    // Paths run right up to a door, so a house does not round them off.
    const same = (other) => other === kind || (paved(kind) && (paved(other) || other === HOUSE));
    if ((kind === PATH || kind === WATER) && !same(nextX) && !same(nextY) && corner < (kind === WATER ? 8 : 5)) return LAWN;
    if (kind === LAWN && nextX === nextY && (nextX === PATH || nextX === WATER) && corner < 4) return nextX;
    return kind;
  }

  const kinds = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y >> 4) * COLS + (x >> 4);
    kinds[y * width + x] = calm[i] ? tile(x >> 4, y >> 4) : kindAt(x, y);
  }
  const at = (x, y) => kinds[Math.max(0, Math.min(height - 1, y)) * width + Math.max(0, Math.min(width - 1, x))];
  const patch = noise(26, 3), worn = noise(11, 8);

  const paving = (x, y) => {
    const row = y >> 3, shift = (row % 2) * 8;
    if (y % 8 === 7 || (x + shift) % 16 === 15) return "pathEdge";
    if (y % 8 === 0) return "pathLit";
    return chance((x + shift) >> 4, row, 9) < 0.2 ? "creamDeep" : "path";
  };
  function colorAt(x, y) {
    const kind = kinds[y * width + x];
    const quiet = calm[(y >> 4) * COLS + (x >> 4)];
    if (kind === WOODS) return "floor";
    if (kind === LAWN || kind === HOUSE) {
      if (!quiet) for (const k of [at(x, y + 1), at(x, y - 1), at(x + 1, y), at(x - 1, y)]) if (paved(k) || k === WATER) return "tuft";
      const shade = patch(x, y);
      return shade > 0.6 || (shade > 0.54 && (x + y) % 2 === 0) ? "grassAlt" : "grass";
    }
    if (kind === PATH) {
      if (!paved(at(x, y - 1)) || !paved(at(x, y - 2))) return "pathDark";
      if (!paved(at(x - 1, y)) || !paved(at(x + 1, y)) || !paved(at(x, y + 1)) || !paved(at(x, y - 3))) return "pathEdge";
      if (chance(x, y, 7) < 0.006 || chance(x - 1, y, 7) < 0.006) return "pathEdge";
      return worn(x, y) > 0.68 && (x + y) % 2 === 0 ? "pathLit" : "path";
    }
    if (kind === PLAZA) {
      if (!quiet) for (let d = 1; d <= 3; d++) {
        if (at(x - d, y) !== PLAZA || at(x + d, y) !== PLAZA || at(x, y - d) !== PLAZA || at(x, y + d) !== PLAZA) return d === 1 ? "pathDark" : "pathLit";
      }
      return paving(x, y);
    }
    // Water: an earth bank along the top, a dark rim, then a broken line of foam.
    if (quiet) return "water";
    for (let d = 1; d <= 5; d++) if (at(x, y - d) !== WATER) return d < 3 ? "pathEdge" : d === 3 ? "pathDark" : "waterDark";
    for (let d = 1; d <= 3; d++) if (at(x - d, y) !== WATER || at(x + d, y) !== WATER || at(x, y + d) !== WATER) {
      return d === 1 ? "waterDark" : d === 3 && chance(x >> 2, y >> 2, 11) < 0.6 ? "waterLit" : "water";
    }
    return "water";
  }

  const image = ctx.createImageData(width, height);
  const shades = Object.fromEntries(Object.entries(c).filter(([, v]) => typeof v === "string" && v[0] === "#").map(([name, v]) => [name, rgb(v)]));
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i += 4) {
    const shade = shades[colorAt(x, y)];
    image.data[i] = shade[0]; image.data[i + 1] = shade[1]; image.data[i + 2] = shade[2]; image.data[i + 3] = 255;
  }
  ctx.fillStyle = c.floor;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.putImageData(image, marginX, marginY);

  ctx.save();
  ctx.translate(marginX, marginY);
  const r = penFor(ctx);
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    const x = tx * TILE, y = ty * TILE, mark = tileAt(tx, ty);
    if (mark === "." || mark === "*") {
      if (chance(tx, ty, 21) < 0.6) stamp(r, TUFT, { "#": c.tuft, o: c.grassLit }, x + Math.floor(chance(tx, ty, 22) * 10), y + 2 + Math.floor(chance(tx, ty, 23) * 10));
    }
    if (mark === ",") for (const [dx, dy] of [[0, 1], [8, 2], [3, 8], [10, 9]]) stamp(r, TALL, { "#": c.tuft, o: c.grassLit, d: c.treeLit }, x + dx, y + dy);
  }
  paintMedallion(r, c);
  ctx.restore();
}

const TUFT = ["#...#", ".#.#.", ".###."];
const TALL = ["..o..", "o.#.o", "#.#.#", "#####", ".###."];

/* A compass set into the plaza floor, where Man stops to say hello. */
function paintMedallion(r, c) {
  const x = 19 * TILE + 8, y = 10 * TILE + 8;
  disc(r, c.pathDark, x, y, 21);
  disc(r, c.creamDeep, x, y, 20);
  disc(r, c.pathEdge, x, y, 17);
  disc(r, c.pathLit, x, y, 16);
  for (let i = 0; i <= 14; i++) {
    const half = Math.floor((14 - i) / 4);
    r(c.copper, x - half, y - i, half + 1, 1); r(c.copperDeep, x + 1, y - i, half, 1);
    r(c.copperDeep, x - half, y + i, half + 1, 1); r(c.copper, x + 1, y + i, half, 1);
    r(c.amber, x - i, y - half, 1, half + 1); r(c.pathDark, x - i, y + 1, 1, half);
    r(c.pathDark, x + i, y - half, 1, half + 1); r(c.amber, x + i, y + 1, 1, half);
  }
  r(c.paper, x - 1, y - 1, 3, 3);
}
