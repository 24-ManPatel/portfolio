/* The five foes, painted on a 32x32 grid. Original art.
   Each painter puts flat shapes down back to front; the dark outline is added afterwards. */
import { useLayoutEffect, useRef } from "react";

export const FOE_SIZE = 32;
const OUTLINE = "#20151c";

function easel() {
  const cells = Array.from({ length: FOE_SIZE }, () => Array(FOE_SIZE).fill(null));
  const dot = (color, x, y) => {
    if (x >= 0 && y >= 0 && x < FOE_SIZE && y < FOE_SIZE) cells[y][x] = color;
  };
  const rect = (color, x, y, w = 1, h = 1) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(color, x + i, y + j);
  };
  const disc = (color, cx, cy, r) => {
    for (let y = 0; y < FOE_SIZE; y++) for (let x = 0; x < FOE_SIZE; x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) dot(color, x, y);
    }
  };
  const dots = (color, list) => list.forEach(([x, y]) => dot(color, x, y));
  return { cells, dot, rect, disc, dots };
}

const FOES = {
  /* A tarnished access coin with a bite out of it, furious about the whole thing. */
  "EXPIRED TOKENS": ({ rect, disc, dots, dot }) => {
    disc("#9c6716", 16.5, 16.5, 12.4);
    disc("#e6b341", 15.5, 15.5, 12.4);
    disc("#b57f22", 15.5, 15.5, 10.2);
    disc("#efc65b", 15.5, 15.5, 9.4);
    dots("#fff0b8", [[5, 11], [6, 9], [7, 8], [8, 6], [9, 5], [11, 4], [4, 13], [4, 14], [8, 11], [9, 9], [10, 8]]);
    // tarnish creeping in from the far side
    dots("#7f9a7a", [[25, 21], [24, 22], [25, 22], [23, 23], [24, 23], [22, 24], [26, 19], [26, 20], [21, 22], [22, 21], [7, 22], [8, 23], [7, 21], [9, 23]]);
    // the bite, then the crack running down from it
    [[17, 2, 12], [18, 3, 11], [18, 4, 10], [19, 5, 9], [20, 6, 7], [21, 7, 4], [21, 8, 2]].forEach(([x, y, w]) => rect(null, x, y, w, 1));
    dots(OUTLINE, [[20, 8], [20, 9], [19, 10], [18, 11], [17, 11], [17, 12]]);
    // brows, eyes, scowl
    rect(OUTLINE, 8, 12, 3, 1); rect(OUTLINE, 11, 13, 2, 1); rect(OUTLINE, 13, 14, 1, 1);
    rect(OUTLINE, 21, 12, 3, 1); rect(OUTLINE, 19, 13, 2, 1); rect(OUTLINE, 18, 14, 1, 1);
    rect("#fff8e6", 9, 14, 4, 3); rect(OUTLINE, 11, 14, 2, 2); dot("#efc65b", 9, 14);
    rect("#fff8e6", 19, 14, 4, 3); rect(OUTLINE, 19, 14, 2, 2); dot("#efc65b", 22, 14);
    rect(OUTLINE, 12, 20, 8, 1); rect(OUTLINE, 11, 21, 1, 1); rect(OUTLINE, 20, 21, 1, 1);
    rect("#fff8e6", 13, 21, 2, 1);
    // the missing piece, still in the air
    rect("#e6b341", 24, 2, 4, 3); rect("#efc65b", 23, 3, 3, 3); rect("#fff0b8", 24, 3, 1, 1);
    rect("#e6b341", 29, 8, 2, 2);
    rect("#9c6716", 9, 28, 4, 2); rect("#9c6716", 19, 28, 4, 2);
  },

  /* A television that has been on for three hours, with the tape still coming. */
  "3-HOUR STREAM": ({ rect, dots, dot }) => {
    dots("#8d86a8", [[10, 1], [11, 2], [12, 3], [13, 4], [21, 1], [20, 2], [19, 3], [18, 4]]);
    dots("#e85d75", [[9, 0], [10, 0], [21, 0], [22, 0]]);
    rect("#5b3fa6", 4, 6, 24, 16); rect("#5b3fa6", 3, 8, 26, 12); rect("#5b3fa6", 6, 5, 20, 18);
    rect("#7d5fd0", 6, 5, 19, 1); rect("#7d5fd0", 4, 7, 1, 11); rect("#7d5fd0", 5, 6, 2, 1);
    rect("#40297c", 6, 22, 20, 1); rect("#40297c", 27, 8, 2, 11); rect("#40297c", 26, 20, 2, 2);
    rect("#20151c", 6, 7, 17, 14);
    rect("#9fd8dc", 7, 8, 15, 12); rect("#c9eff0", 7, 8, 15, 1); rect("#c9eff0", 7, 9, 2, 5);
    dots("#7fbcc4", [[9, 18], [10, 18], [11, 18], [17, 18], [18, 18], [19, 18], [20, 10], [21, 10], [20, 14], [21, 14]]);
    rect("#e8b03c", 25, 9, 2, 2); rect("#c9c2dc", 25, 13, 2, 2);
    rect("#40297c", 25, 17, 2, 1); rect("#40297c", 25, 19, 2, 1);
    // half-shut eyes
    rect("#fffaf0", 9, 11, 4, 4); rect("#5a93a0", 9, 11, 4, 2); rect(OUTLINE, 9, 13, 4, 1); rect(OUTLINE, 10, 14, 2, 1);
    rect("#fffaf0", 16, 11, 4, 4); rect("#5a93a0", 16, 11, 4, 2); rect(OUTLINE, 16, 13, 4, 1); rect(OUTLINE, 17, 14, 2, 1);
    // the tape rolls out of its mouth and across the floor
    rect(OUTLINE, 10, 17, 9, 3);
    rect("#3a3346", 11, 18, 7, 8);
    rect("#3a3346", 11, 25, 16, 5); rect("#3a3346", 25, 26, 5, 3);
    rect("#f4e7c5", 13, 19, 3, 2); rect("#f4e7c5", 13, 22, 3, 2);
    rect("#f4e7c5", 13, 26, 3, 3); rect("#f4e7c5", 18, 26, 3, 3); rect("#f4e7c5", 23, 26, 3, 3);
    for (let y = 19; y < 25; y += 2) { dot("#8d86a8", 11, y); dot("#8d86a8", 17, y); }
    for (let x = 12; x < 28; x += 2) { dot("#8d86a8", x, 25); dot("#8d86a8", x, 29); }
    rect("#40297c", 5, 23, 4, 3); rect("#40297c", 22, 23, 3, 2);
  },

  /* A phone in a hat. It is not saying what it does. */
  "MYSTERY APP": ({ rect, dots, dot }) => {
    rect("#6b7690", 8, 6, 16, 22); rect("#6b7690", 7, 8, 18, 19);
    rect("#8f9bb4", 7, 8, 1, 18); rect("#4b546b", 24, 8, 1, 19); rect("#4b546b", 8, 27, 16, 1);
    rect("#1d3b49", 9, 9, 14, 16);
    rect("#27566a", 9, 9, 14, 7);
    // question mark
    const q = "#ffd166";
    rect(q, 14, 16, 4, 1); rect(q, 13, 17, 1, 1); rect(q, 17, 17, 2, 2); rect(q, 16, 19, 2, 1);
    rect(q, 15, 20, 2, 2); rect(q, 15, 23, 2, 2);
    // hat pulled low
    rect("#4a3323", 3, 7, 26, 2); rect("#5f4430", 4, 6, 24, 1); rect("#4a3323", 2, 6, 2, 2); rect("#4a3323", 28, 6, 2, 2);
    rect("#7a583d", 9, 2, 14, 4); rect("#7a583d", 10, 1, 5, 1); rect("#7a583d", 17, 1, 5, 1);
    rect("#957050", 10, 2, 3, 2); rect("#5f4430", 15, 2, 2, 2);
    rect("#c0392b", 9, 5, 14, 1);
    // eyes sliding sideways
    rect("#fff8e6", 11, 11, 4, 3); rect("#fff8e6", 18, 11, 4, 3);
    rect(OUTLINE, 11, 12, 2, 2); rect(OUTLINE, 18, 12, 2, 2);
    // hands in the air, small shoes
    rect("#6b7690", 3, 18, 4, 2); rect("#6b7690", 2, 15, 2, 4); rect("#fff8e6", 1, 13, 3, 2);
    rect("#6b7690", 25, 18, 4, 2); rect("#6b7690", 28, 15, 2, 4); rect("#fff8e6", 28, 13, 3, 2);
    rect("#4a3323", 9, 28, 5, 2); rect("#4a3323", 18, 28, 5, 2);
    dots("#8f9bb4", [[15, 26], [16, 26]]);
  },

  /* A stack of files that leans further the longer you look at it. */
  "PAPER RECORDS": ({ rect, dots }) => {
    const folder = (color, shade, tab, x, y, w, h) => {
      rect(OUTLINE, x, y - 1, w, 1);
      rect("#fffaf0", x + 1, y - 1, w - 3, 1);
      rect(color, x, y, w, h);
      rect(shade, x, y + h - 1, w, 1);
      rect(tab, x + 2, y, 4, 1);
    };
    folder("#d9a75a", "#a87635", "#c0392b", 3, 27, 20, 3);
    folder("#7da0b8", "#547a94", "#e6c07a", 2, 23, 21, 3);
    folder("#e6c07a", "#b98c45", "#3e8e6a", 5, 19, 20, 3);
    folder("#d9a75a", "#a87635", "#c0392b", 6, 10, 21, 8);
    folder("#8fb88a", "#5f8c5e", "#fffaf0", 9, 6, 20, 3);
    folder("#e6c07a", "#b98c45", "#c0392b", 14, 2, 16, 3);
    // the glare from the middle drawer
    rect(OUTLINE, 9, 11, 3, 1); rect(OUTLINE, 11, 12, 3, 1);
    rect(OUTLINE, 21, 11, 3, 1); rect(OUTLINE, 19, 12, 3, 1);
    rect("#fff8e6", 10, 13, 4, 3); rect(OUTLINE, 12, 13, 2, 2);
    rect("#fff8e6", 19, 13, 4, 3); rect(OUTLINE, 19, 13, 2, 2);
    dots(OUTLINE, [[15, 16], [16, 15], [17, 16], [18, 16]]);
    // pages escaping
    rect("#fffaf0", 1, 11, 4, 5); dots("#7da0b8", [[2, 12], [3, 12], [2, 14], [3, 14]]);
    rect("#fffaf0", 2, 3, 5, 4); dots("#7da0b8", [[3, 4], [4, 4], [5, 4], [3, 5], [4, 5]]);
    rect("#fffaf0", 27, 22, 4, 5); dots("#7da0b8", [[28, 23], [29, 23], [28, 25], [29, 25]]);
  },

  /* An office chair with nobody in it, pleased to see you. */
  "OPEN ROLE": ({ rect, dots, dot }) => {
    // shine
    dots("#ffe08a", [[3, 3], [3, 5], [2, 4], [4, 4], [28, 2], [28, 4], [27, 3], [29, 3], [2, 15], [30, 13]]);
    dots("#ffffff", [[3, 4], [28, 3]]);
    // back rest
    rect("#2e8b84", 8, 2, 16, 15); rect("#2e8b84", 9, 1, 14, 17); rect("#2e8b84", 7, 4, 18, 11);
    rect("#4fb3a9", 9, 2, 12, 1); rect("#4fb3a9", 8, 4, 1, 9); rect("#1f655f", 24, 4, 1, 11); rect("#1f655f", 9, 17, 14, 1);
    rect("#fff8e6", 11, 6, 3, 4); rect("#fff8e6", 18, 6, 3, 4);
    rect(OUTLINE, 12, 7, 2, 3); rect(OUTLINE, 18, 7, 2, 3); dot("#fff8e6", 12, 7); dot("#fff8e6", 18, 7);
    rect(OUTLINE, 12, 12, 8, 1); rect(OUTLINE, 13, 13, 6, 1); rect("#e85d75", 14, 13, 4, 1);
    dots("#f0a8a0", [[9, 11], [10, 11], [21, 11], [22, 11]]);
    // arms and seat
    rect("#3c4258", 3, 13, 3, 2); rect("#3c4258", 4, 15, 2, 6); rect("#3c4258", 26, 13, 3, 2); rect("#3c4258", 26, 15, 2, 6);
    rect("#2e8b84", 5, 19, 22, 4); rect("#4fb3a9", 6, 19, 20, 1); rect("#1f655f", 6, 22, 20, 1);
    // post, legs, wheels
    rect("#8d93a8", 15, 23, 2, 3);
    rect("#3c4258", 8, 26, 16, 1); rect("#3c4258", 6, 27, 3, 1); rect("#3c4258", 23, 27, 3, 1); rect("#3c4258", 15, 26, 2, 3);
    rect("#8d93a8", 5, 28, 3, 2); rect("#8d93a8", 24, 28, 3, 2); rect("#8d93a8", 14, 29, 4, 1);
  },
};

/* Rows of colours (null is see-through), with the outline drawn around the shape. */
export function foeCells(name) {
  const canvas = easel();
  FOES[name](canvas);
  const { cells } = canvas;
  return cells.map((row, y) => row.map((color, x) => {
    if (color) return color;
    const touches = cells[y - 1]?.[x] || cells[y + 1]?.[x] || row[x - 1] || row[x + 1];
    return touches ? OUTLINE : null;
  }));
}

export function Foe({ name, className = "" }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const ctx = ref.current.getContext("2d");
    ctx.clearRect(0, 0, FOE_SIZE, FOE_SIZE);
    foeCells(name).forEach((row, y) => row.forEach((color, x) => {
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }));
  }, [name]);
  return <canvas ref={ref} width={FOE_SIZE} height={FOE_SIZE} aria-hidden="true" className={`pixel ${className}`} />;
}
