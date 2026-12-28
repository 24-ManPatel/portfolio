/* Man, drawn on a 16x21 grid to match his avatar: red cap, round glasses, purple polo.
   drawTrainer() paints onto any canvas; <Trainer> is the same thing as an element. */
import { useEffect, useRef } from "react";

const COLORS = {
  K: "#2c182c", // outline
  R: "#e25c60", r: "#ac384c", w: "#f89288", // cap
  W: "#fcf6ea", // cap and shirt mark
  H: "#3b2632", // hair
  S: "#f2c29c", s: "#d49676", // skin
  G: "#bf8a4c", // glasses
  C: "#862e76", c: "#5c1c56", L: "#aa4e98", // polo
  P: "#33466b", p: "#26354f", // jeans
  B: "#f4e7c5", // shoes
};

const HEAD = {
  down: [
    "................",
    ".....KKKKKK.....",
    "...KKRRRRRRKK...",
    "..KRwRRRRRRRrK..",
    ".KRwRRWWWWRRrrK.",
    ".KwwwwwwwwwRRrK.",
    ".KKrrrrrrrrrrKK.",
    "..KHSSSSSSSSHK..",
    "..KSSKSGGSKSSK..",
    "..KSGKGSSGKGSK..",
    "..KsSGSSSSGSsK..",
    "...KsSWWWWSsK...",
  ],
  up: [
    "................",
    ".....KKKKKK.....",
    "...KKRRRRRRKK...",
    "..KRwRRRRRRRrK..",
    "..KwRRRRRRRRrK..",
    ".KRwRRRRRRRRrrK.",
    ".KRRRRRRRRRRrrK.",
    ".KrrrHHHHHHrrrK.",
    ".KHHHrrrrrrHHHK.",
    "..KHHHHHHHHHHK..",
    "..KHHHHHHHHHHK..",
    "...KsHHHHHHsK...",
  ],
  left: [
    "................",
    ".....KKKKKK.....",
    "...KKRRRRRRKK...",
    "..KwwRRRRRRRrK..",
    "..KwRWWWRRRRrK..",
    ".KRRRRRRRRRRrK..",
    "KwwwwwwwRRRRrK..",
    "KKKKKKKKHHHHHK..",
    "..KGKGGGGSsHHK..",
    "..KGKGSSSSsHHK..",
    "..KSGSSSSSHHK...",
    "...KWWSSSsKK....",
  ],
};
const BODY = {
  down: [
    "..KKLLKssKLLKK..",
    ".KCLCCLKKLCCCCK.",
    ".KLcCCCcCWWCcCK.",
    ".KScCCCcCCCCcSK.",
    "..KKcCCcCCCcKK..",
  ],
  up: [
    "..KKLLLLLLLLKK..",
    ".KCLCCCCCCCCCCK.",
    ".KLcCCCCCCCCcCK.",
    ".KScCCCCCCCCcSK.",
    "..KKcCCCCCCcKK..",
  ],
  left: [
    "....KLLLLCCK....",
    "...KCLCCCCCCK...",
    "...KCCcCCcCCK...",
    "...KCCcSScCCK...",
    "....KcCKKCcK....",
  ],
};
const LEGS = {
  front: [
    ["...KPPPPPPPPK...", "...KPPPKKPPPK...", "...KBBBKKBBBK...", "....KKK..KKK...."],
    ["...KPPPPPPPPK...", "...KPPPKKpppK...", "...KBBBKKKKK....", "....KKK........."],
    ["...KPPPPPPPPK...", "...KpppKKPPPK...", "....KKKKKBBBK...", ".........KKK...."],
  ],
  side: [
    ["....KPPPPPPK....", "....KPPPPPpK....", "....KBBBBBK.....", ".....KKKKK......"],
    ["....KPPPPPPK....", "...KPPPKKppK....", "..KBBBK..KBBK...", "...KKK....KK...."],
    ["....KPPPPPPK....", "....KpPPPPPK....", "....KBBBBBK.....", ".....KKKKK......"],
  ],
};

export const TRAINER_W = 16;
export const TRAINER_H = 21;

/* dir: down | up | left | right. frame: 0 standing, 1 and 2 mid-step.
   (x, y) is the top-left corner; scale is canvas pixels per sprite pixel. */
export function drawTrainer(ctx, { x = 0, y = 0, scale = 1, dir = "down", frame = 0 } = {}) {
  const side = dir === "left" || dir === "right";
  const face = side ? "left" : dir;
  const rows = [...HEAD[face], ...BODY[face], ...LEGS[side ? "side" : "front"][frame % 3]];
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < TRAINER_W; rx++) {
      const color = COLORS[row[dir === "right" ? TRAINER_W - 1 - rx : rx]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + rx * scale, y + ry * scale, scale, scale);
    }
  });
}

export function Trainer({ scale = 6, dir = "down", walking = false, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    let step = 0;
    const paint = () => {
      ctx.clearRect(0, 0, TRAINER_W, TRAINER_H);
      drawTrainer(ctx, { dir, frame: walking ? [1, 0, 2, 0][step++ % 4] : 0 });
    };
    paint();
    if (!walking) return undefined;
    const timer = setInterval(paint, 140);
    return () => clearInterval(timer);
  }, [dir, walking]);
  return <canvas ref={ref} width={TRAINER_W} height={TRAINER_H} aria-hidden="true"
    className={`pixel ${className}`} style={{ width: TRAINER_W * scale, height: TRAINER_H * scale }} />;
}
