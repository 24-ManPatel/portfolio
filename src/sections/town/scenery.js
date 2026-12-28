/* Paints the whole town once. The engine then only copies the visible part of it each frame. */
import { TILE, COLS, ROWS, BUILDINGS, tileAt } from "./map.js";
import { chance, mix, penFor, readPalette } from "./paint.js";
import { paintGround } from "./ground.js";
import { drawBuildings, netSprite } from "./buildings.js";
import * as props from "./props.js";
import { lifeSprites } from "./life.js";

/* Woods around the town, so the camera can run past its edge behind the title plate and text box. */
export const MARGIN_X = 14 * TILE;
export const MARGIN_Y = 12 * TILE;

const canvasOf = (width, height) => Object.assign(document.createElement("canvas"), { width, height });

export function bakeTown({ region, night }) {
  const c = readPalette(night);
  const width = COLS * TILE + 2 * MARGIN_X, height = ROWS * TILE + 2 * MARGIN_Y;
  const ground = canvasOf(width, height);
  const ctx = ground.getContext("2d");
  paintGround(ctx, c, MARGIN_X, MARGIN_Y);

  const round = props.roundTree(c), pine = props.pineTree(c);
  const pines = { frost: 1, tide: 0.45, meadow: 0.22, ember: 0.12 }[region] ?? 0.2;
  const items = [];      // everything with height: { image, x, y, base }
  const flowers = [];
  const lamps = [];
  const put = (image, x, base, extra) => items.push({ image, x: Math.round(x - image.width / 2), y: base - image.height, base, ...extra });

  for (let ty = -MARGIN_Y / TILE; ty < ROWS + MARGIN_Y / TILE + 1; ty++) {
    for (let tx = -MARGIN_X / TILE; tx < COLS + MARGIN_X / TILE; tx++) {
      const x = tx * TILE + TILE / 2, base = (ty + 1) * TILE;
      const mark = tileAt(tx, ty);
      if (mark === "#") {
        const shift = (ty % 2 ? 4 : -3) + Math.floor(chance(tx, ty, 41) * 3);
        put(chance(tx, ty, 40) < pines ? pine : round, x + shift, base - Math.floor(chance(tx, ty, 42) * 4), { tree: true });
      } else if (mark === "b") put(props.bush(c), x, base);
      else if (mark === "f") put(props.fence(c), x, base);
      else if (mark === "H") put(props.bench(c), x, base);
      else if (mark === "M") put(props.mailbox(c), x, base);
      else if (mark === "L") { put(props.lamp(c), x, base); lamps.push([x, base - 27]); }
      else if (mark === "*") flowers.push([tx * TILE, ty * TILE, Math.floor(chance(tx, ty, 43) * 3)]);
    }
  }
  put(props.reeds(c), 33 * TILE + 2, 12 * TILE + 8);
  put(props.reeds(c), 37 * TILE + 8, 13 * TILE + 6);
  put(props.reeds(c), 34 * TILE + 4, 17 * TILE - 2);

  const art = drawBuildings(c);
  const places = {};
  const windows = [];
  ctx.save();
  ctx.translate(MARGIN_X, MARGIN_Y);
  for (const [key, spot] of Object.entries(BUILDINGS)) {
    const { image, w, h, sign, lights } = art[key];
    const x = spot.x * TILE, base = (spot.y + spot.h) * TILE;
    places[key] = { x, y: base - h, w, h, sign };
    if (key === "hobbies") { ctx.drawImage(image, x, base - h); continue; }
    items.push({ image, x, y: base - h, base, building: true });
    windows.push(...lights.map(([lx, ly, lw, lh]) => [x + lx, base - h + ly, lw, lh]));
  }
  const pad = props.lilyPad(c);
  for (const [x, y] of [[34, 13], [35.6, 14.4], [33, 15.1]]) ctx.drawImage(pad, Math.round(x * TILE), Math.round(y * TILE));

  items.sort((a, b) => a.base - b.base);
  const r = penFor(ctx);
  for (const item of items) {
    if (item.building) { r(c.shadow, item.x + item.image.width, item.base - 34, 5, 34); r(c.shadow, item.x + 3, item.base, item.image.width + 1, 3); }
    else if (item.tree) { r(c.shadow, item.x + 5, item.base - 3, 18, 3); r(c.shadow, item.x + 7, item.base, 14, 1); }
    ctx.drawImage(item.image, item.x, item.y);
  }
  ctx.restore();

  return {
    ground, places, flowers, lamps, colors: c, night: night ? bakeNight(width, height, windows, lamps, places) : null,
    // Only things inside the town can ever stand in front of Man.
    standing: items.filter((item) => item.base > 4 * TILE && item.base <= ROWS * TILE),
    sprites: { flowers: props.flowerPatch(c), net: netSprite(c), ...lifeSprites(c) },
    beyond: mix(c.tree, c.ink, 0.45), shade: c.shadow,
  };
}

/* A dusk-blue sheet multiplied over the scene, with holes where windows and lamps are lit. */
function bakeNight(width, height, windows, lamps, places) {
  const sheet = canvasOf(width, height);
  const ctx = sheet.getContext("2d");
  const r = penFor(ctx);
  r("#7480c4", 0, 0, width, height);
  ctx.translate(MARGIN_X, MARGIN_Y);
  const pool = (cx, cy, radius, color) => {
    for (let y = -radius; y <= radius; y++) {
      const half = Math.round(Math.sqrt(radius * radius - y * y));
      r(color, Math.round(cx - half), Math.round(cy + y * 0.7), half * 2, 1);
    }
  };
  const spots = [...lamps.map(([x, y]) => [x, y + 18]), ...Object.keys(places).filter((key) => key !== "hobbies").map((key) => {
    const [dx, dy] = BUILDINGS[key].door;
    return [dx * TILE + 8, dy * TILE + 4];
  })];
  for (const [size, color] of [[44, "#8e8fc0"], [32, "#b9a7ae"], [20, "#e6cba0"]]) for (const [x, y] of spots) pool(x, y, size, color);
  for (const [x, y, w, h] of windows) r("#ffffff", x, y, w, h);
  for (const [x, y] of lamps) pool(x, y, 9, "#fff3cf");
  return sheet;
}
