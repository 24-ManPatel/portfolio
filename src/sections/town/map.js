/* The town's plan. Tiles are 16px; edit the picture to edit the map.
     # tree    . grass   , long grass   * flowers   = path     o plaza    ~ pond
     f fence   b bush    L lamp         M mailbox   H bench    B, S building or court */
export const TILE = 16;

export const PLAN = [
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "##BBBBBB##BBBBB##BBBBB##BBBBB##BBBBBBB##",
  "##BBBBBB##BBBBB##BBBBB##BBBBB##BBBBBBB##",
  "##BBBBBB*bBBBBBb.BBBBB.bBBBBBb*BBBBBBB##",
  "##**=*....**=**.L**=**L.**=**...L.=.L.##",
  "##.============ooooooooo=============.##",
  "##.============ooooooooo=============.##",
  "##.,..,..,.==.LoooooooooL.,....b..,...##",
  "##.SSSSSS,.==.*ooooooooo*....,...~~~..##",
  "##.SSSSSS*.==.HoooooooooH.......~~~~~.##",
  "##.SSSSSS..==.fff.===b.#..BBBBB.~~~~~~##",
  "##.SSSSSS====.***.===..#..BBBBB.~~~~~~##",
  "##.SSSSSS*.==.***.===.#...BBBBB*.~~~~~##",
  "##.SSSSSS..==.fff.===*.,*b*M=**...~~~.##",
  "##...*.....====================.*.....##",
  "##.,..*....====================..,..*.##",
  "###...,..b....,....*....,....b...,...###",
  "########################################",
  "########################################",
];
export const COLS = PLAN[0].length;
export const ROWS = PLAN.length;

/* x, y, w: tiles covered on the ground. door: the tile Man stands on to visit. */
export const BUILDINGS = {
  projects: { x: 2, y: 4, w: 6, h: 3, door: [4, 7] },
  skills: { x: 10, y: 4, w: 5, h: 3, door: [12, 7] },
  work: { x: 17, y: 4, w: 5, h: 3, door: [19, 7] },
  awards: { x: 24, y: 4, w: 5, h: 3, door: [26, 7] },
  battle: { x: 31, y: 4, w: 7, h: 3, door: [34, 7] },
  hobbies: { x: 3, y: 11, w: 6, h: 6, door: [9, 14] },
  contact: { x: 26, y: 13, w: 5, h: 3, door: [28, 16] },
};
export const PLAZA = [19, 9];
export const ENTRANCE = [19, 15];

const WALKABLE = ".,*=o";
export const tileAt = (x, y) => PLAN[y]?.[x] ?? "#";
export const isOpen = (x, y) => WALKABLE.includes(tileAt(x, y));
export const doorAt = (x, y) =>
  Object.keys(BUILDINGS).find((key) => BUILDINGS[key].door[0] === x && BUILDINGS[key].door[1] === y) || null;

export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/* Walking distance from (x, y) to every tile. Paths are cheaper than lawn, so Man keeps to them,
   and other people's doorsteps are left alone. Returns the steps to `goal`, or to the reachable
   tile nearest to it when the goal is a pond or a tree. */
export function findPath([sx, sy], [gx, gy]) {
  const at = (x, y) => y * COLS + x;
  const cost = new Array(COLS * ROWS).fill(Infinity);
  const from = new Array(COLS * ROWS).fill(null);
  const queue = [[sx, sy]];
  cost[at(sx, sy)] = 0;
  while (queue.length) {
    queue.sort((a, b) => cost[at(...a)] - cost[at(...b)]);
    const [x, y] = queue.shift();
    for (const [name, [dx, dy]] of Object.entries(DIRS)) {
      const nx = x + dx, ny = y + dy;
      if (!isOpen(nx, ny)) continue;
      if (doorAt(nx, ny) && !(nx === gx && ny === gy)) continue;
      const turn = from[at(x, y)] && from[at(x, y)] !== name ? 0.5 : 0;
      const next = cost[at(x, y)] + ("=o".includes(tileAt(nx, ny)) ? 2 : 3) + turn;
      if (next >= cost[at(nx, ny)]) continue;
      cost[at(nx, ny)] = next;
      from[at(nx, ny)] = name;
      queue.push([nx, ny]);
    }
  }
  let end = [gx, gy];
  if (cost[at(gx, gy)] === undefined || cost[at(gx, gy)] === Infinity) {
    let best = Infinity;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const away = Math.abs(x - gx) + Math.abs(y - gy);
      if (cost[at(x, y)] < Infinity && away < best) { best = away; end = [x, y]; }
    }
  }
  const steps = [];
  let [x, y] = end;
  while (x !== sx || y !== sy) {
    const name = from[at(x, y)];
    steps.unshift(name);
    x -= DIRS[name][0]; y -= DIRS[name][1];
  }
  return steps;
}
