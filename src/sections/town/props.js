/* Trees, flowers, lamps and the other small things standing around town. */
import { boxed, disc, sprite, stamp } from "./paint.js";

/* Back to front clumps of leaves, each lit from the top left. */
function leaves(r, c, clumps) {
  for (const [x, y, size] of clumps) disc(r, c.line, x, y, size + 1);
  for (const [x, y, size] of clumps) {
    disc(r, c.treeDark, x, y, size);
    disc(r, c.tree, x - 1, y - 1, size - 1);
    disc(r, c.treeLit, x - 1, y - 2, size - 3);
    r(c.treeTop, x - 3, y - size + 2, 3, 1);
    r(c.treeTop, x - 4, y - size + 3, 2, 1);
    // A few leaf marks keep the clump from looking like a ball.
    r(c.tree, x, y - 1, 2, 1); r(c.tree, x + 1, y, 1, 1);
    r(c.treeLit, x - 4, y + 2, 2, 1); r(c.treeLit, x + 1, y + 3, 2, 1);
  }
}
export const roundTree = (c) => sprite(26, 32, (r) => {
  boxed(r, c.line, c.trunk, 10, 22, 6, 10);
  r(c.woodDark, 13, 23, 2, 8);
  leaves(r, c, [[12, 8, 7], [7, 14, 6], [18, 14, 6], [12, 18, 6]]);
});
export const pineTree = (c) => sprite(26, 34, (r) => {
  boxed(r, c.line, c.trunk, 10, 27, 6, 7);
  r(c.woodDark, 13, 28, 2, 5);
  const tier = (top, height, spread) => {
    for (let i = 0; i <= height; i++) {
      const half = Math.round(1 + (i / height) * spread);
      const y = top + i;
      r(c.line, 13 - half - 1, y, half * 2 + 2, 1);
      if (i === 0) continue;
      r(i > height - 2 ? c.treeDark : c.tree, 13 - half, y, half * 2, 1);
      if (i <= height - 2) {
        r(c.treeLit, 13 - half, y, Math.max(1, Math.round(half * 0.8)), 1);
        r(c.treeTop, 13 - half, y, i % 3 ? 1 : 2, 1);
        r(c.treeDark, 13 + Math.ceil(half * 0.5), y, half - Math.ceil(half * 0.5), 1);
      }
    }
    for (let x = 13 - spread - 1; x < 13 + spread + 1; x += 3) r(c.line, x, top + height + 1, 2, 1);
  };
  tier(18, 9, 10); tier(9, 10, 8); tier(0, 10, 6);
});
export const bush = (c) => sprite(18, 16, (r) => leaves(r, c, [[9, 7, 5], [5, 10, 4], [13, 10, 4]]));

/* Two poses, swapped back and forth, for each colour. */
export function flowerPatch(c) {
  const colors = [[c.paper, c.amber], [c.copper, c.amberSoft], [c.amber, c.paper]];
  return colors.map(([petal, heart]) => [0, 1].map((lean) => sprite(16, 16, (r) => {
    for (const [x, y, odd] of [[2, 1, 0], [9, 3, 1], [4, 9, 1], [11, 10, 0]]) {
      const tip = x + (odd ? lean : 1 - lean);
      r(c.tuft, x + 1, y + 3, 1, 3); r(c.treeLit, x + 2, y + 4, 1, 1);
      r(petal, tip, y + 1, 3, 1); r(petal, tip + 1, y, 1, 3); r(heart, tip + 1, y + 1);
    }
  })));
}

export const fence = (c) => sprite(16, 14, (r) => {
  for (const y of [3, 8]) { r(c.line, 0, y - 1, 16, 4); r(c.wood, 0, y, 16, 1); r(c.woodDim, 0, y + 1, 16, 1); }
  for (const x of [1, 10]) { boxed(r, c.line, c.wood, x, 0, 5, 14); r(c.woodDim, x + 3, 1, 1, 12); r(c.paper, x + 1, 1, 2, 1); }
});
export const lamp = (c) => sprite(12, 34, (r) => {
  r(c.line, 5, 11, 3, 22); r(c.metal, 5, 12, 1, 19); r(c.metalDark, 6, 12, 1, 19);
  boxed(r, c.line, c.metalDark, 3, 30, 7, 4);
  r(c.line, 3, 0, 7, 1); r(c.line, 2, 1, 9, 1); r(c.metalDark, 4, 1, 5, 1);
  boxed(r, c.line, c.glass, 2, 2, 9, 9);
  r(c.glassLit, 3, 3, 3, 4); r(c.line, 6, 3, 1, 7); r(c.line, 3, 11, 7, 1);
});
export const bench = (c) => sprite(16, 16, (r) => {
  r(c.shadow, 1, 14, 15, 2);
  boxed(r, c.line, c.wood, 0, 3, 16, 5); r(c.woodDim, 1, 5, 14, 1);
  boxed(r, c.line, c.wood, 0, 8, 16, 5); r(c.paper, 1, 9, 14, 1); r(c.woodDim, 1, 11, 14, 1);
  r(c.line, 1, 13, 3, 2); r(c.line, 12, 13, 3, 2);
});
export const mailbox = (c) => sprite(16, 22, (r) => {
  boxed(r, c.line, c.trunk, 6, 13, 4, 9);
  r(c.line, 2, 3, 12, 11); r(c.line, 3, 2, 10, 13);
  r(c.copper, 3, 3, 10, 10); r(c.copperDeep, 3, 10, 10, 3); r(c.amberSoft, 4, 3, 7, 1);
  boxed(r, c.line, c.dark, 4, 6, 8, 3);
  boxed(r, c.line, c.paper, 5, 4, 6, 4);
  r(c.line, 13, 0, 1, 7); r(c.amber, 14, 0, 2, 3); r(c.line, 14, 3, 2, 1);
});
export const lilyPad = (c) => sprite(9, 6, (r) => {
  stamp(r, [".ddddd...", "dttttt.d.", "dtlltt.td", "dtttttttd", ".ddttttd.", "...dddd.."], { d: c.waterDark, t: c.treeLit, l: c.treeTop });
});
export const reeds = (c) => sprite(12, 14, (r) => {
  for (const [x, top] of [[1, 5], [4, 1], [7, 4], [10, 7]]) { r(c.treeDark, x, top, 1, 14 - top); r(c.treeLit, x - 1, top + 5, 1, 6); r(c.trunk, x, top, 1, 4); }
});
