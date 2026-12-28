/* Palette and drawing helpers for the town's pixel art. */

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a, b, amount) => {
  const from = channels(a), to = channels(b);
  return `#${from.map((v, i) => Math.round(v + (to[i] - v) * amount).toString(16).padStart(2, "0")).join("")}`;
};
export const rgb = channels;

/* The same number for the same input, so the town looks the same on every visit. */
export const chance = (x, y = 0, salt = 0) => {
  let n = Math.imul(x + 17, 374761393) ^ Math.imul(y + 91, 668265263) ^ Math.imul(salt + 5, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

/* Region colours from base.css, plus the in-between shades the art needs. */
export function readPalette(night) {
  const css = getComputedStyle(document.documentElement);
  const get = (name) => css.getPropertyValue(`--${name}`).trim();
  const c = {
    paper: get("paper"), cream: get("cream"), creamDeep: get("cream-deep"), creamDark: get("cream-dark"),
    ink: get("ink"), inkSoft: get("ink-soft"), forest: get("forest"), moss: get("moss"), mossDeep: get("moss-deep"),
    amber: get("amber"), amberSoft: get("amber-soft"), copper: get("copper"), copperDeep: get("copper-deep"), velvet: get("velvet"),
    grass: get("grass"), grassAlt: get("grass-alt"), tuft: get("grass-tuft"), path: get("path"), pathEdge: get("path-edge"),
    water: get("water"), waterLit: get("water-lit"), tree: get("tree"), treeLit: get("tree-lit"), trunk: get("tree-trunk"),
  };
  return {
    ...c, night,
    line: mix(c.forest, "#000000", 0.25),
    treeDark: mix(c.tree, c.ink, 0.45), treeTop: mix(c.treeLit, c.paper, 0.3), floor: mix(c.tree, c.ink, 0.3),
    grassLit: mix(c.grass, c.paper, 0.35), pathLit: mix(c.path, "#ffffff", 0.4), pathDark: mix(c.pathEdge, c.trunk, 0.4),
    waterDark: mix(c.water, c.ink, 0.35),
    stone: mix(c.paper, c.inkSoft, 0.08), stoneDim: mix(c.creamDeep, c.inkSoft, 0.12), stoneDark: mix(c.creamDark, c.inkSoft, 0.35),
    wood: mix(c.trunk, c.paper, 0.38), woodDim: mix(c.trunk, c.paper, 0.2), woodDark: mix(c.trunk, "#000000", 0.25),
    metal: mix(c.inkSoft, c.paper, 0.55), metalDark: mix(c.inkSoft, c.paper, 0.2),
    sand: mix(c.path, "#fff6dc", 0.45), sandDim: mix(c.path, c.pathEdge, 0.25),
    shadow: "rgba(16, 18, 30, 0.26)",
    // Windows: sky by day, lamplight by night.
    glass: night ? "#ffd673" : mix(c.water, c.waterLit, 0.35), glassLit: night ? "#fff0b4" : mix(c.waterLit, "#ffffff", 0.45),
    glassDim: night ? "#e59b3c" : mix(c.water, c.ink, 0.25), dark: night ? "#6d4527" : mix(c.ink, c.velvet, 0.5),
  };
}

/* A small canvas painted by draw(r), where r(color, x, y, w, h) fills a rectangle of pixels. */
export function sprite(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(penFor(canvas.getContext("2d")));
  return canvas;
}
export function penFor(ctx) {
  return (color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
}
/* Rectangle with a one pixel outline. */
export function boxed(r, line, fill, x, y, w, h) { r(line, x, y, w, h); r(fill, x + 1, y + 1, w - 2, h - 2); }

export function disc(r, color, cx, cy, radius) {
  for (let y = -radius; y <= radius; y++) {
    const half = Math.floor(Math.sqrt(radius * radius - y * y) + 0.35);
    r(color, cx - half, cy + y, half * 2 + 1, 1);
  }
}
/* rows of characters, colours by character; anything else is see-through. */
export function stamp(r, rows, colors, x = 0, y = 0) {
  rows.forEach((row, j) => [...row].forEach((mark, i) => { if (colors[mark]) r(colors[mark], x + i, y + j); }));
}
