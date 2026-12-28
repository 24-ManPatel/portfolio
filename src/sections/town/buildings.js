/* The seven destinations. Each is drawn on its own canvas whose bottom edge is the ground line.
   `sign` is how far below the top the name sign floats; `lights` are the windows that glow at night. */
import { boxed, disc, mix, sprite, stamp } from "./paint.js";

function build(width, height, sign, draw) {
  const lights = [];
  const image = sprite(width, height, (r) => draw(r, (x, y, w, h) => lights.push([x, y, w, h])));
  return { image, w: width, h: height, sign, lights };
}

function pane(r, c, light, x, y, w, h) {
  boxed(r, c.line, c.glass, x, y, w, h);
  r(c.glassDim, x + 1, y + h - 3, w - 2, 2);
  r(c.glassLit, x + 2, y + 2, Math.max(2, w - 7), 1);
  r(c.glassLit, x + 2, y + 3, 1, Math.max(1, h - 8));
  light(x + 1, y + 1, w - 2, h - 2);
}
/* Striped shop awning with a scalloped hem. */
function awning(r, c, color, x, y, w, h) {
  r(c.line, x - 1, y - 1, w + 2, h + 1);
  for (let i = 0; i < w; i += 4) {
    const light = (i / 4) % 2 === 0;
    const width = Math.min(4, w - i);
    r(light ? c.paper : color, x + i, y, width, h);
    r(light ? c.creamDeep : mix(color, c.line, 0.3), x + i, y + h - 2, width, 2);
    r(c.line, x + i, y + h, width, 2);
    r(light ? c.creamDeep : color, x + i + 1, y + h, Math.max(1, width - 2), 1);
  }
}

/* Work: a three-storey office, windows in rows. */
const office = (c) => build(80, 86, 4, (r, light) => {
  const wall = c.stone, dim = c.creamDeep, roof = mix(c.moss, c.inkSoft, 0.25);
  // Roof plant: air conditioner, water tank and a mast.
  boxed(r, c.line, c.metal, 9, 3, 16, 10); r(c.paper, 10, 4, 14, 1);
  for (let x = 12; x < 23; x += 3) r(c.metalDark, x, 6, 2, 5);
  r(c.line, 63, 0, 1, 12); r(c.copper, 62, 0, 3, 2); r(c.line, 60, 4, 7, 1); r(c.line, 61, 7, 5, 1);
  // Flat roof seen from slightly above.
  boxed(r, c.line, roof, 0, 10, 80, 13);
  r(mix(roof, c.paper, 0.35), 1, 11, 78, 2); r(mix(roof, c.line, 0.3), 3, 14, 74, 4); r(roof, 5, 15, 70, 3);
  r(mix(roof, c.line, 0.45), 1, 19, 78, 3);
  // Walls and corner piers.
  boxed(r, c.line, wall, 3, 22, 74, 64);
  r(mix(dim, c.line, 0.25), 4, 23, 72, 2);
  r(dim, 70, 23, 6, 62); r(c.creamDark, 74, 23, 2, 62); r(c.paper, 4, 25, 2, 60);
  for (const y of [25, 42]) {
    for (let i = 0; i < 5; i++) { pane(r, c, light, 8 + i * 13, y, 11, 13); r(c.paper, 8 + i * 13, y + 13, 11, 1); r(c.creamDark, 8 + i * 13, y + 14, 11, 1); }
  }
  r(c.line, 3, 59, 74, 1); r(c.creamDark, 4, 60, 72, 1);
  // Street level: glass doors under an awning, a wide window each side, planters.
  pane(r, c, light, 7, 64, 18, 13); r(c.line, 15, 64, 1, 12);
  pane(r, c, light, 55, 64, 18, 13); r(c.line, 63, 64, 1, 12);
  for (const x of [7, 55]) {
    boxed(r, c.line, c.woodDim, x, 79, 18, 7);
    for (let i = 0; i < 4; i++) { r(c.line, x + 1 + i * 4, 76, 4, 4); r(c.treeLit, x + 2 + i * 4, 77, 3, 3); r(i % 2 ? c.amber : c.copper, x + 3 + i * 4, 76, 1, 1); }
  }
  boxed(r, c.line, c.metal, 29, 65, 22, 21);
  pane(r, c, light, 30, 67, 10, 19); pane(r, c, light, 40, 67, 10, 19);
  r(c.amber, 38, 76, 1, 4); r(c.amber, 41, 76, 1, 4);
  awning(r, c, c.copper, 26, 60, 28, 6);
});

/* Projects: a timber workshop, saw-tooth roof, chimney, turning gear and a raised shutter. */
const workshop = (c) => build(96, 82, 10, (r, light) => {
  const brick = mix(c.copper, c.cream, 0.22), roof = mix(c.copperDeep, c.line, 0.12);
  boxed(r, c.line, brick, 73, 2, 14, 34);
  r(c.line, 71, 2, 18, 6); r(c.stoneDim, 72, 3, 16, 4); r(c.paper, 72, 3, 16, 1);
  for (let y = 9; y < 32; y += 4) { r(c.copperDeep, 74, y, 12, 1); r(c.copperDeep, 77 + (y % 8 ? 4 : 0), y - 3, 1, 3); }
  // Wall first, then three roof teeth over it.
  boxed(r, c.line, c.wood, 3, 32, 90, 50);
  for (let y = 38; y < 81; y += 6) { r(c.woodDim, 4, y, 88, 1); for (let x = 9 + (y % 12 ? 0 : 14); x < 90; x += 28) r(c.woodDim, x, y - 5, 1, 5); }
  r(c.woodDim, 87, 34, 5, 47); r(c.woodDark, 4, 33, 88, 3);
  for (const left of [0, 31, 62]) {
    const width = left === 62 ? 34 : 32;
    for (let i = 0; i < width; i++) {
      const top = 14 + Math.floor((i * 17) / width);
      r(c.line, left + i, top - 1, 1, 36 - top);
      r(c.wood, left + i, top + 6, 1, Math.max(0, 28 - top));
      r(roof, left + i, top, 1, 6); r(mix(roof, c.paper, 0.4), left + i, top, 1, 1); r(mix(roof, c.paper, 0.15), left + i, top + 1, 1, 2);
      r(c.line, left + i, top + 6, 1, 1);
    }
    r(c.line, left, 14, 1, 21);
    pane(r, c, light, left + 3, 23, 11, 9);
  }
  r(c.line, 0, 34, 96, 2); r(c.woodDark, 1, 35, 94, 1);
  // Workbench behind the half-open shutter.
  boxed(r, c.line, c.metalDark, 23, 41, 34, 41);
  r(c.dark, 25, 51, 30, 30); light(25, 51, 30, 30);
  for (let y = 43; y < 53; y += 3) { r(c.metal, 25, y, 30, 2); r(c.line, 25, y + 2, 30, 1); }
  r(c.glassDim, 27, 56, 26, 8); r(c.line, 30, 57, 2, 6); r(c.line, 29, 57, 4, 2); r(c.line, 37, 57, 7, 1); r(c.line, 37, 57, 1, 5); r(c.line, 48, 57, 1, 6); r(c.line, 47, 58, 3, 1);
  boxed(r, c.line, c.woodDim, 26, 67, 28, 5); r(c.wood, 27, 68, 26, 1); r(c.line, 28, 72, 3, 9); r(c.line, 49, 72, 3, 9);
  r(c.amber, 34, 64, 4, 3); r(c.copper, 43, 63, 6, 4);
  // Crates.
  for (const [x, y] of [[64, 69], [78, 69], [71, 58]]) {
    boxed(r, c.line, c.amberSoft, x, y, 13, 13); r(c.amber, x + 1, y + 9, 11, 3);
    r(c.woodDim, x + 1, y + 4, 11, 1); r(c.woodDim, x + 1, y + 8, 11, 1); r(c.paper, x + 1, y + 1, 11, 1);
  }
  pane(r, c, light, 7, 46, 12, 13); r(c.line, 12, 46, 1, 12);
  boxed(r, c.line, c.metal, 6, 68, 12, 14); r(c.metalDark, 7, 72, 10, 1); r(c.metalDark, 7, 77, 10, 1); r(c.paper, 7, 69, 3, 12);
});

/* Skills: a library with a pediment, columns and shelves behind the glass. */
const library = (c) => build(80, 84, 6, (r, light) => {
  const roof = c.moss, inside = mix(c.trunk, c.line, 0.25);
  for (let i = 0; i <= 22; i++) {
    const half = 4 + Math.round(i * 1.64), y = 3 + i;
    r(c.line, 40 - half - 1, y, half * 2 + 2, 1);
    r(roof, 40 - half, y, half * 2, 1);
    r(mix(roof, c.paper, 0.4), 40 - half, y, 3, 1);
    if (half > 10) { r(c.line, 40 - half + 8, y, half * 2 - 16, 1); }
    if (half > 11) { r(c.stoneDim, 40 - half + 9, y, half * 2 - 18, 1); }
  }
  // An open book in the pediment.
  stamp(r, ["..kkkk.kkkk..", ".kwwwwkwwwwk.", ".kwllwkwllwk.", ".kwwwwkwwwwk.", ".kwllwkwllwk.", ".kwwwwkwwwwk.", "..kkkkkkkkk.."], { k: c.line, w: c.paper, l: c.copper }, 34, 15);
  boxed(r, c.line, c.stone, 0, 25, 80, 10); r("#ffffff", 1, 26, 78, 1); r(c.creamDark, 1, 32, 78, 2);
  for (let x = 4; x < 77; x += 6) r(c.creamDark, x, 29, 3, 2);
  // Reading room behind the columns, shelves of coloured spines.
  boxed(r, c.line, inside, 3, 34, 74, 42);
  const spines = [c.copper, c.amber, c.waterLit, c.paper, c.treeLit, c.amberSoft];
  for (const x of [9, 21, 53, 65]) {
    r(c.line, x, 37, 6, 36); r(c.glassDim, x, 38, 6, 34); light(x, 38, 6, 34);
    for (let shelf = 0; shelf < 5; shelf++) {
      for (let i = 0; i < 6; i++) { const tall = 4 + ((i * 3 + shelf + x) % 3 ? 1 : 0); r(spines[(i * 5 + shelf * 7 + x) % 6], x + i, 38 + shelf * 7 + (5 - tall), 1, tall); }
      r(c.line, x, 43 + shelf * 7, 6, 1);
    }
  }
  boxed(r, c.line, c.wood, 32, 43, 16, 33); r(c.line, 39, 44, 2, 32);
  for (const x of [34, 42]) { pane(r, c, light, x - 1, 46, 6, 14); boxed(r, c.woodDim, c.wood, x, 63, 4, 9); }
  r(c.amber, 38, 61, 1, 4); r(c.amber, 41, 61, 1, 4);
  boxed(r, c.line, c.amber, 31, 36, 18, 6); r(c.amberSoft, 32, 37, 16, 1); r(c.line, 34, 39, 12, 1);
  for (const x of [1, 14, 25, 47, 58, 71]) {
    r(c.line, x - 1, 35, 9, 41); r(c.stone, x, 35, 8, 40);
    r("#ffffff", x + 1, 38, 2, 34); r(c.creamDeep, x + 4, 38, 1, 34); r(c.creamDark, x + 6, 38, 2, 34);
    r(c.stone, x - 1, 35, 9, 3); r(c.creamDark, x - 1, 37, 9, 1); r(c.stone, x - 1, 72, 9, 3); r(c.creamDark, x - 1, 74, 9, 1);
  }
  boxed(r, c.line, c.stone, 0, 75, 80, 9); r("#ffffff", 1, 76, 78, 1); r(c.creamDark, 1, 81, 78, 2);
  boxed(r, c.line, c.stone, 26, 75, 28, 9); r("#ffffff", 27, 76, 26, 1); r(c.creamDark, 27, 78, 26, 1); r("#ffffff", 27, 79, 26, 1); r(c.creamDark, 27, 81, 26, 2);
});

/* Awards: a domed hall with a star on top and trophies in the windows. */
const CUP = ["kkkkkkkkk", "kaAAaaadk", "kaAAaaadk", ".kaAaadk.", "..kaadk..", "...kak...", "...kak...", "..kaaak..", ".kkkkkkk."];
const hall = (c) => build(80, 92, 8, (r, light) => {
  const wall = mix(c.paper, c.copper, 0.1), trim = c.copper;
  for (let y = 0; y <= 27; y++) {
    const half = Math.round(Math.sqrt(1 - ((27 - y) / 28) ** 2) * 28);
    r(c.line, 40 - half - 1, 13 + y, half * 2 + 2, 1);
    if (y === 0) continue;
    for (let x = -half; x < half; x++) {
      const across = half ? x / half : 0;
      const rib = [-0.72, -0.28, 0.22, 0.68].some((at) => Math.abs(across - at) < 0.045);
      const tone = across < -0.78 ? c.amber : across < -0.3 ? c.amberSoft : across < 0.35 ? c.amber : mix(c.amber, c.copperDeep, across < 0.7 ? 0.3 : 0.5);
      r(rib ? mix(c.amber, c.copperDeep, 0.6) : tone, 40 + x, 13 + y);
    }
  }
  r(c.paper, 27, 22, 2, 5); r(c.paper, 29, 19, 2, 3);
  boxed(r, c.line, c.amber, 37, 9, 6, 6); r(c.paper, 38, 10, 2, 2);
  stamp(r, ["....k....", "...kak...", "kkkkakkkk", "kaAAaaaak", ".kaAaaak.", ".kaaaaak.", "kaakkkaak", "kkk...kkk"], { k: c.line, a: c.amber, A: c.paper }, 36, 1);
  // Drum of small windows under the dome.
  boxed(r, c.line, c.stone, 10, 40, 60, 10); r("#ffffff", 11, 41, 58, 1); r(c.creamDark, 11, 47, 58, 2);
  for (let x = 14; x < 64; x += 9) { r(c.line, x, 43, 5, 5); r(c.glass, x + 1, 44, 3, 3); light(x + 1, 44, 3, 3); }
  boxed(r, c.line, trim, 0, 49, 80, 7); r(mix(trim, c.paper, 0.35), 1, 50, 78, 1); r(c.copperDeep, 1, 53, 78, 2);
  boxed(r, c.line, wall, 3, 55, 74, 37);
  r(mix(wall, c.line, 0.25), 4, 56, 72, 2); r(mix(wall, c.copper, 0.18), 70, 56, 6, 35);
  for (const x of [4, 24, 51, 71]) { r(c.stone, x, 56, 5, 36); r("#ffffff", x, 56, 1, 36); r(c.creamDark, x + 4, 56, 1, 36); }
  // A trophy on show each side of the door.
  for (const x of [10, 57]) {
    r(c.line, x + 1, 60, 11, 25); r(c.line, x, 62, 13, 23); r(mix(c.velvet, c.copper, 0.25), x + 1, 62, 11, 22); r(mix(c.velvet, c.copper, 0.25), x + 2, 61, 9, 1);
    stamp(r, CUP, { k: c.line, a: c.amber, A: c.paper, d: mix(c.amber, c.copperDeep, 0.5) }, x + 2, 66);
    r(c.stone, x + 2, 76, 9, 8); r(c.creamDark, x + 2, 82, 9, 2); r(c.amber, x + 4, 78, 5, 2); light(x + 1, 61, 11, 23);
  }
  for (let i = 0; i < 6; i++) r(c.line, 30 - Math.min(i, 2) + 1, 60 + i, 18 + Math.min(i, 2) * 2, 1);
  r(c.line, 29, 62, 22, 30); boxed(r, c.wood, c.woodDim, 31, 63, 18, 29); r(c.wood, 32, 61, 16, 2);
  r(c.line, 39, 61, 2, 31); for (const x of [33, 42]) { boxed(r, c.woodDark, c.wood, x, 66, 5, 9); boxed(r, c.woodDark, c.wood, x, 78, 5, 10); }
  r(c.amberSoft, 37, 76, 1, 3); r(c.amberSoft, 42, 76, 1, 3);
});

/* Battle: a round stone arena, two rings of arches and a gate with crossed swords. */
const SWORDS = ["kk.......kk", "kwk.....kwk", ".kwk...kwk.", "..kwk.kwk..", "...kwkwk...", "....kwk....", "...kwkwk...", "k.kwk.kwk.k", "kakk...kkak", ".kak...kak.", "kakk...kkak", "kk.......kk"];
const arena = (c) => build(112, 88, 6, (r, light) => {
  const stone = mix(c.pathEdge, c.paper, 0.35), lit = mix(c.path, "#ffffff", 0.4), dim = mix(c.pathEdge, c.trunk, 0.28), deep = mix(c.pathEdge, c.trunk, 0.55);
  const oval = (color, cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) { const half = Math.round(Math.sqrt(1 - (y / (ry + 0.5)) ** 2) * rx); r(color, cx - half, cy + y, half * 2, 1); } };
  const wallEnd = (x) => 80 + Math.round(Math.sqrt(1 - ((x - 55.5) / 56) ** 2) * 7);
  for (let x = 1; x < 111; x++) {
    const across = Math.abs(x - 55.5) / 55;
    r(c.line, x, 26, 1, wallEnd(x) - 26 + 1);
    r(across > 0.93 ? deep : across > 0.8 ? dim : x < 40 ? lit : stone, x, 26, 1, wallEnd(x) - 26);
  }
  r(c.line, 0, 27, 1, 53); r(c.line, 111, 27, 1, 53);
  // The open top: rim, seats, sand.
  oval(c.line, 56, 26, 56, 15); oval(lit, 56, 26, 55, 14); oval(dim, 56, 27, 51, 12); oval(c.line, 56, 27, 48, 11);
  oval(c.copperDeep, 56, 28, 47, 10); oval(c.copper, 56, 30, 43, 8); oval(c.copperDeep, 56, 31, 38, 7); oval(c.sand, 56, 33, 33, 5);
  for (let i = 0; i < 26; i++) r([c.paper, c.amber, c.waterLit, c.treeLit][i % 4], 14 + i * 3 + (i % 2), 23 + Math.round(((i - 13) / 13) ** 2 * 6) - (i % 3 === 0 ? 1 : 0), 2, 2);
  // Front rim, bowed like the wall below it.
  for (let x = 1; x < 111; x++) {
    const y = 26 + Math.round(Math.sqrt(1 - ((x - 55.5) / 56) ** 2) * 14);
    r(lit, x, y - 2, 1, 3); r(c.line, x, y + 1, 1, 1); r(dim, x, y + 2, 1, 2); r(c.line, x, y - 3, 1, 1);
    r(dim, x, y + 20, 1, 1); r(lit, x, y + 21, 1, 1); r(deep, x, y + 22, 1, 1);
  }
  const arch = (x, y, w, h, glow) => {
    r(c.line, x + 1, y, w - 2, 1); r(c.line, x, y + 1, w, h - 1); r(glow ? c.glassDim : c.dark, x + 1, y + 2, w - 2, h - 3); r(c.dark, x + 1, y + 2, w - 2, 3);
    r(lit, x - 1, y + 2, 1, h - 2); light(x + 1, y + 1, w - 2, h - 2);
  };
  const bow = (x) => Math.round(Math.sqrt(1 - ((x - 55.5) / 56) ** 2) * 14);
  for (const x of [5, 17, 29, 75, 87, 99]) { arch(x, 31 + bow(x + 4), 8, 13, c.night); arch(x, 50 + bow(x + 4), 8, 16, c.night); }
  // Gate, shield and the long banners beside it.
  boxed(r, c.line, stone, 40, 39, 32, 49); r(lit, 41, 40, 30, 2); r(dim, 41, 42, 30, 1); r(lit, 41, 40, 2, 48); r(dim, 69, 40, 2, 48);
  r(c.line, 46, 62, 20, 26); r(c.line, 48, 60, 16, 2); r(c.dark, 47, 63, 18, 25); r(c.dark, 49, 61, 14, 2); light(47, 61, 18, 27);
  for (let x = 49; x < 65; x += 4) r(c.metal, x, 61, 1, 9); r(c.metal, 47, 65, 18, 1); for (let x = 49; x < 65; x += 4) r(c.paper, x, 70, 1, 2);
  stamp(r, SWORDS, { k: c.line, w: c.paper, a: c.amber }, 50, 45);
  for (const x of [41, 66]) {
    r(c.line, x, 44, 7, 27); r(c.copper, x + 1, 45, 5, 24); r(c.copperDeep, x + 4, 45, 2, 24); r(c.amber, x + 1, 50, 5, 2); r(c.amber, x + 1, 62, 5, 2); r(c.amber, x + 2, 55, 3, 3); r(stone, x + 3, 69, 1, 2);
  }
});

/* Contact: the post office, an envelope over the door. */
const postOffice = (c) => build(80, 76, 4, (r, light) => {
  const roof = c.copper;
  for (let y = 0; y < 30; y++) {
    const inset = Math.round((29 - y) * 0.36);
    r(c.line, inset, 2 + y, 80 - inset * 2, 1);
    if (y === 0) continue;
    const row = y % 6;
    r(row === 5 ? c.copperDeep : row === 0 ? mix(roof, c.paper, 0.28) : roof, inset + 1, 2 + y, 78 - inset * 2, 1);
    if (row < 5) for (let x = inset + 4 + (Math.floor(y / 6) % 2) * 5; x < 78 - inset; x += 10) r(c.copperDeep, x, 2 + y, 1, 1);
    r(c.copperDeep, 76 - inset, 2 + y, 3, 1);
  }
  r(mix(roof, c.paper, 0.5), 11, 3, 58, 2); r(c.line, 0, 31, 80, 2);
  boxed(r, c.line, c.stone, 3, 32, 74, 44);
  r(c.creamDark, 4, 33, 72, 3); r(c.creamDeep, 71, 36, 5, 39);
  r(mix(c.copper, c.paper, 0.2), 4, 67, 72, 8); r(c.copperDeep, 4, 66, 72, 1); r(c.copperDeep, 4, 74, 72, 1);
  // Counter window and a wall of post boxes.
  pane(r, c, light, 9, 46, 18, 15); r(c.line, 17, 46, 1, 14); boxed(r, c.line, c.wood, 7, 60, 22, 4);
  awning(r, c, c.moss, 8, 41, 20, 5);
  boxed(r, c.line, c.amber, 53, 42, 18, 21);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { r(j === 1 && i === 2 ? c.paper : c.amberSoft, 54 + i * 4, 43 + j * 5, 4, 4); r(c.copperDeep, 55 + i * 4, 45 + j * 5, 2, 1); }
  boxed(r, c.line, c.moss, 32, 47, 16, 29); r(mix(c.moss, c.paper, 0.3), 33, 48, 14, 1); r(c.mossDeep, 44, 49, 3, 26);
  pane(r, c, light, 35, 51, 10, 9); r(c.amber, 44, 63, 2, 2); r(c.line, 36, 67, 8, 2); r(c.amber, 36, 66, 8, 1);
  // The envelope.
  boxed(r, c.line, c.paper, 25, 13, 30, 23); r(c.creamDeep, 26, 33, 28, 2); r(c.creamDeep, 53, 14, 1, 21);
  for (let i = 0; i < 14; i++) { const y = 15 + Math.floor(i * 0.72); r(c.copper, 26 + i, y, 1, 2); r(c.copper, 53 - i, y, 1, 2); }
  for (let i = 0; i < 8; i++) { r(c.creamDark, 27 + i, 32 - i, 1, 1); r(c.creamDark, 52 - i, 32 - i, 1, 1); }
  disc(r, c.copperDeep, 40, 25, 3); r(c.amber, 39, 24, 2, 2);
});

/* Hobbies: a sand volleyball court. The players and the ball are in life.js. */
const court = (c) => build(96, 96, 2, (r) => {
  r(c.line, 1, 2, 94, 92); r(c.line, 2, 1, 92, 94);
  r(c.woodDim, 2, 2, 92, 92); r(c.wood, 2, 2, 92, 2); r(c.wood, 2, 2, 2, 92); r(c.line, 5, 5, 86, 86);
  r(c.sand, 6, 6, 84, 84); r(c.pathEdge, 6, 6, 84, 2);
  for (let i = 0; i < 90; i++) { const x = 8 + ((i * 37) % 78), y = 10 + ((i * 53) % 76); r(i % 3 ? c.sandDim : "#ffffff", x, y, i % 3 ? 3 : 2, 1); }
  // Boundary tape.
  const tape = c.copper;
  r(tape, 13, 14, 70, 2); r(tape, 13, 82, 70, 2); r(tape, 13, 14, 2, 70); r(tape, 81, 14, 2, 70);
  r(c.sandDim, 13, 16, 70, 1); r(c.sandDim, 13, 84, 70, 1);
});
/* The net stands on the middle line and hides whatever passes behind it. */
export const netSprite = (c) => sprite(88, 32, (r) => {
  for (const x of [0, 83]) { boxed(r, c.line, c.amber, x, 0, 5, 32); r(c.amberSoft, x + 1, 1, 1, 30); }
  r(c.line, 5, 2, 78, 4); r("#ffffff", 5, 3, 78, 2);
  for (let y = 6; y < 18; y++) for (let x = 5; x < 83; x++) if (y % 4 === 1 || x % 4 === 1) r(y % 4 === 1 && x % 4 === 1 ? c.line : c.inkSoft, x, y);
  r(c.line, 5, 18, 78, 1); r("#ffffff", 5, 17, 78, 1);
});

export const drawBuildings = (c) => ({
  work: office(c), projects: workshop(c), skills: library(c), battle: arena(c), awards: hall(c), hobbies: court(c), contact: postOffice(c),
});
