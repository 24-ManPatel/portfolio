import "../styles/work.css";
import { useEffect, useRef, useState } from "react";
import { DATA, Logo, SectionHead, Typed, skillNamed, useApp, useMedia, useReducedMotion, useTyper } from "../ui/kit.jsx";
import { Trainer, TRAINER_H, TRAINER_W, drawTrainer } from "../ui/sprite.jsx";
import { Art, Tools, useLive, usePixelCanvas } from "./projects/pixels.jsx";

/* "May 2026 – Present" -> "May 2026" */
const startOf = (when) => when.split("–")[0].trim();
const paintBlocks = (ctx, color, blocks, x = 0, y = 0) => blocks.forEach(([fill, bx, by, w, h]) => {
  ctx.fillStyle = color(fill);
  ctx.fillRect(x + bx, y + by, w, h);
});

/* ==========================================================================
   Trainer card
   ========================================================================== */
/* 32x32, so the window is square. */
const OFFICE = [
  ["--cream-dark", 0, 0, 32, 27], ["--cream-deep", 0, 0, 32, 1],
  // window
  ["--tree-trunk", 2, 3, 12, 10], ["--water-lit", 3, 4, 10, 8], ["--paper", 4, 6, 4, 1], ["--paper", 5, 5, 2, 1],
  ["--water", 3, 10, 3, 2], ["--water", 7, 9, 2, 3], ["--water", 10, 10, 3, 2], ["--tree-trunk", 8, 4, 1, 8], ["--tree-trunk", 1, 13, 14, 1],
  // shelf of books
  ["--copper", 19, 4, 2, 5], ["--moss", 21, 3, 1, 6], ["--paper", 22, 4, 2, 5], ["--water", 24, 5, 1, 4], ["--amber", 25, 3, 2, 6],
  ["--moss", 28, 5, 2, 4], ["--tree-lit", 27, 3, 4, 2], ["--tree-trunk", 18, 9, 13, 1],
  // floor
  ["--tree-trunk", 0, 27, 32, 1], ["--path-edge", 0, 28, 32, 4], ["--path", 0, 30, 6, 1], ["--path", 20, 30, 8, 1],
  // desk and monitor
  ["--forest", 17, 13, 14, 11], ["--velvet-deep", 18, 14, 12, 8], ["--forest", 22, 24, 4, 1],
  ["--amber", 19, 15, 4, 1], ["--water-lit", 24, 15, 3, 1], ["--cream", 20, 17, 5, 1], ["--amber-soft", 20, 19, 3, 1], ["--water-lit", 24, 19, 4, 1],
  ["--tree-trunk", 15, 25, 17, 2], ["--copper-deep", 15, 27, 17, 1], ["--tree-trunk", 17, 28, 2, 3], ["--tree-trunk", 29, 28, 2, 3],
];

/* Dithered foil. The band sits where the pointer is, and a tap runs it across the card. */
const FOIL_MARK = [[3, 1], [2, 2], [3, 2], [4, 2], [3, 3], [10, 8], [9, 9], [10, 9], [11, 9], [10, 10]];
const FOIL_BANDS = ["--amber-soft", "--water-lit", "--cream-deep", "--cream"];

function useFoil() {
  const reduced = useReducedMotion();
  const at = useRef(0.8);
  const frame = useRef(0);
  const [ref, repaint] = usePixelCanvas(4, (ctx, cols, rows, color) => {
    const span = cols + rows / 2;
    const middle = at.current * span;
    for (let ty = 0; ty < rows; ty += 14) {
      for (let tx = 0; tx < cols; tx += 14) {
        const distance = Math.abs(tx + 7 + Math.floor((ty + 7) / 2) - middle);
        ctx.fillStyle = color(FOIL_BANDS[Math.min(3, Math.floor(distance / 14))]);
        FOIL_MARK.forEach(([x, y]) => ctx.fillRect(tx + x, ty + y, 1, 1));
      }
    }
    ctx.fillStyle = color("--amber-soft");
    for (let y = 0; y < rows; y++) {
      const x = Math.round(middle - Math.floor(y / 2));
      for (let i = -5; i <= 5; i++) if ((x + i + y) % 2 === 0) ctx.fillRect(x + i, y, 1, 1);
    }
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const slide = (to, ms, from = at.current) => {
    cancelAnimationFrame(frame.current);
    const started = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - started) / ms);
      at.current = from + (to - from) * (1 - (1 - t) ** 3);
      repaint();
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };
  return {
    ref,
    onPointerMove: (event) => {
      if (reduced || event.pointerType === "touch") return;
      const box = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - box.left + (event.clientY - box.top) / 2;
      slide(x / (box.width + box.height / 2), 260);
    },
    sweep: () => { if (!reduced) slide(0.8, 900, -0.1); },
  };
}

const Fields = ({ rows, className }) => (
  <dl className={className}>
    {rows.map(({ label, value, tag, className: rowClass }) => (
      <div key={label} className={rowClass}>
        <dt><span>{label}</span></dt>
        <dd><span>{value}</span>{tag && <span className="tag tag--now">{tag}</span>}</dd>
      </div>
    ))}
  </dl>
);

function TrainerCard() {
  const { profile, education } = DATA;
  const { sfx } = useApp();
  const wide = useMedia("(min-width: 620px)");
  const foil = useFoil();
  const [hops, setHops] = useState(0);
  const px = wide ? 8 : 4;
  const main = [
    { label: "Name", value: profile.name, className: "work-card-name" },
    { label: "Role", value: profile.role },
  ];
  const more = [
    { label: "Works at", value: profile.company, tag: "Current" },
    { label: "Based in", value: profile.location },
    { label: "Degree", value: education.degree },
    { label: "CGPA", value: education.cgpa, className: "work-card-short" },
    { label: "Batch rank", value: education.rank.match(/\d+(st|nd|rd|th)/)?.[0] ?? education.rank, className: "work-card-short" },
  ];
  return (
    <div className="work-card" onPointerMove={foil.onPointerMove}
      onClick={() => { foil.sweep(); setHops(hops + 1); sfx("select"); }}>
      <div className="work-foil"><canvas ref={foil.ref} className="pixel" aria-hidden="true" /></div>
      <div className="work-card-top">
        <h3>Trainer card</h3>
        <span><span className="work-card-hub">GitHub </span>ID {profile.githubLabel}</span>
      </div>
      <div className="work-portrait" style={{ width: 32 * px, height: 32 * px }}>
        <Art w={32} h={32} px={px} blocks={OFFICE} />
        {profile.avatar ? <img src={profile.avatar} alt={`Portrait of ${profile.name}`} /> : (
          <span key={hops} className={hops ? "work-portrait-man work-portrait-man--hop" : "work-portrait-man"}
            style={{ left: 2 * px, top: 10 * px, "--hop": `${-2 * px}px` }}>
            <Trainer scale={px} />
          </span>
        )}
      </div>
      <Fields className="work-fields" rows={main} />
      <Fields className="work-fields work-fields--more" rows={more} />
      <ul className="work-core" aria-label="Core stack">
        {profile.coreStack.map((name) => (
          <li key={name}><Logo name={skillNamed(name)?.logo} label={name} size={32} />{name}</li>
        ))}
      </ul>
    </div>
  );
}

/* ==========================================================================
   The route: an overworld path that runs beside the stops
   ========================================================================== */
const TREE = [
  ["--tree-trunk", 5, 13, 4, 5], ["--forest", 5, 13, 4, 1],
  ["--tree", 3, 0, 8, 2], ["--tree", 1, 2, 12, 9], ["--tree", 0, 4, 14, 6], ["--tree", 2, 11, 10, 2],
  ["--tree-lit", 3, 2, 5, 2], ["--tree-lit", 2, 4, 3, 3], ["--tree-lit", 8, 6, 3, 2], ["--tree-lit", 5, 9, 2, 1],
];
const FLOWERS = [["--paper", 1, 0, 1, 3], ["--paper", 0, 1, 3, 1], ["--amber", 1, 1, 1, 1], ["--paper", 6, 3, 1, 3], ["--paper", 5, 4, 3, 1], ["--copper", 6, 4, 1, 1]];
const POND = [
  ["--path-edge", 2, 0, 16, 14], ["--path-edge", 0, 2, 20, 10], ["--water", 3, 1, 14, 12], ["--water", 1, 3, 18, 8],
  ["--water-lit", 5, 4, 5, 1], ["--water-lit", 11, 7, 5, 1], ["--water-lit", 4, 9, 4, 1],
];
const TUFT = [["--grass-tuft", 0, 1, 1, 2], ["--grass-tuft", 2, 0, 1, 3], ["--grass-tuft", 4, 1, 1, 2]];
const SIGN = [
  ["--tree-trunk", 4, 8, 2, 6], ["--forest", 0, 0, 10, 8], ["--path-edge", 1, 1, 8, 6], ["--path", 1, 1, 8, 1],
  ["--forest", 2, 3, 6, 1], ["--forest", 2, 5, 4, 1],
];
const FLAG = [
  ["--forest", 0, 0, 2, 24], ["--forest", 2, 0, 6, 9], ["--forest", 7, 1, 4, 9],
  ["--amber", 2, 1, 5, 7], ["--amber", 7, 2, 3, 7], ["--paper", 4, 3, 3, 3],
];
const building = (roof) => [
  ["--forest", 0, 9, 24, 19], ["--cream", 1, 9, 22, 18], ["--cream-dark", 1, 25, 22, 2],
  ["--forest", 1, 0, 22, 10], [roof, 2, 1, 20, 7], ["--forest", 0, 4, 24, 6], [roof, 1, 5, 22, 3], ["--forest", 2, 4, 20, 1],
  ...[[3, 12], [9, 12], [17, 12], [3, 19], [17, 19]].flatMap(([x, y]) => [
    ["--forest", x, y, 4, 4], ["--water-lit", x + 1, y + 1, 2, 2],
  ]),
  ["--forest", 9, 18, 6, 9], ["--tree-trunk", 10, 19, 4, 8], ["--amber", 12, 23, 1, 1],
];
/* One building per company, so a second role at the same place adds none. */
const ROOFS = DATA.experience.map((job, i, jobs) => (
  jobs[i - 1]?.company === job.company ? null : ["--copper", "--moss", "--water", "--moss"][i % 4]));

const speckle = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

/* Turns the stops' heights into a path. Wide maps also swing away from the text between stops. */
function planRoute(stops, cols, rows) {
  const wide = cols >= 56;
  const half = cols >= 40 ? 8 : 6;
  const near = cols - half - (cols >= 40 ? 16 : 10);
  const far = half + 5;
  const points = [[near, 0]];
  stops.forEach((y, i) => {
    points.push([near, y]);
    const from = y + 30;
    const to = stops[i + 1] - 18;
    if (!wide || !(to - from > 24)) return;
    let legs = Math.max(1, Math.round((to - from) / 90));
    if (legs % 2 === 0) legs--;
    for (let leg = 0; leg < legs; leg++) {
      const x = leg % 2 ? near : far;
      const legY = Math.round(from + (leg * (to - from)) / legs);
      points.push([points.at(-1)[0], legY], [x, legY]);
    }
    points.push([far, to], [near, to]);
  });
  points.push([near, rows - half - 3]);
  return { stops, points, half, near, wide };
}

function drawRoute(ctx, cols, rows, color, { stops, points, half, near, wide }) {
  const phone = cols < 40;
  for (let y = 0; y < rows; y += 4) {
    const right = Math.floor(speckle(3, y) * 3);
    const left = phone ? 0 : Math.floor(speckle(9, y) * 3);
    ctx.fillStyle = color("--grass");
    ctx.fillRect(left, y, cols - left - right, 4);
    ctx.fillStyle = color("--grass-alt");
    for (let x = (y / 4) % 2 ? 4 : 8; x < cols - 8; x += 16) if (speckle(x, y) > 0.5) ctx.fillRect(x, y, 4, 2);
  }

  const taken = [];
  const legs = points.slice(1).map((to, i) => {
    const from = points[i];
    const box = [Math.min(from[0], to[0]) - half, Math.min(from[1], to[1]) - half, Math.abs(to[0] - from[0]) + half * 2, Math.abs(to[1] - from[1]) + half * 2];
    taken.push(box);
    return box;
  });
  ctx.fillStyle = color("--path-edge");
  legs.forEach(([x, y, w, h]) => { ctx.fillRect(x, y + 1, w, h - 2); ctx.fillRect(x + 1, y, w - 2, h); });
  ctx.fillStyle = color("--path");
  legs.forEach(([x, y, w, h]) => ctx.fillRect(x + 1, y + 1, w - 2, h - 2));
  ctx.fillStyle = color("--path-edge");
  legs.forEach(([x, y, w, h]) => {
    for (let py = y + 4; py < y + h - 3; py += 7) for (let px = x + 3; px < x + w - 3; px += 5) {
      if (speckle(px, py) > 0.72) ctx.fillRect(px, py, 2, 1);
    }
  });

  const props = stops.map((y, i) => [i ? SIGN : FLAG, near + half + (phone ? 0 : 2), i ? y - 6 : y - 12, 12, 26]);
  if (wide) stops.forEach((y, i) => ROOFS[i] && props.push([building(ROOFS[i]), 2, Math.max(1, y - 9), 24, 28]));
  props.forEach(([, x, y, w, h]) => taken.push([x, y, w, h]));

  const free = (x, y, w, h) => x >= 0 && x + w <= cols - 2 && y + h < rows && y >= 0
    && taken.every(([tx, ty, tw, th]) => x + w <= tx || x >= tx + tw || y + h <= ty || y >= ty + th);
  const plant = (blocks, x, y, w, h, block = true) => {
    if (!free(x, y, w, h)) return false;
    if (block) taken.push([x, y + 5, w, h - 5]);
    paintBlocks(ctx, color, blocks, x, y);
    return true;
  };
  for (let y = 1; y < rows; y += 5) {
    for (let x = 1; x < cols; x += 5) {
      const roll = speckle(x, y);
      if (wide && roll > 0.94 && plant(POND, x, y + 4, 20, 16)) continue;
      if (roll > 0.45 && plant(TREE, x, y, 14, 18)) continue;
      if (roll > 0.2 && roll < 0.27) plant(FLOWERS, x, y, 8, 6);
      else if (roll < 0.12) plant(TUFT, x, y, 5, 3);
    }
  }
  props.forEach(([blocks, x, y]) => paintBlocks(ctx, color, blocks, x, y));
}

/* Distance along the path at which it first reaches height y, and the way back. */
function distanceAt(points, y) {
  let walked = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    if (by > ay && y <= by) return walked + Math.max(0, y - ay);
    walked += Math.abs(bx - ax) + Math.abs(by - ay);
  }
  return walked;
}
function placeAt(points, distance) {
  let left = distance;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const length = Math.abs(bx - ax) + Math.abs(by - ay);
    if (left <= length || i === points.length - 1) {
      const t = length ? Math.min(1, left / length) : 0;
      return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, way: bx > ax ? "right" : bx < ax ? "left" : "down" };
    }
    left -= length;
  }
  return { x: 0, y: 0, way: "down" };
}
const BACK = { left: "right", right: "left", down: "up" };

/* Man follows the reader down the route, one step at a time. */
function Walker({ plan, px, live }) {
  const ref = useRef(null);
  const walked = useRef(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!live && !reduced) return undefined;
    const { points, stops } = plan;
    let frame = 0;
    const paint = (dir, step) => {
      const { x, y } = placeAt(points, walked.current);
      const ctx = ref.current.getContext("2d");
      ctx.clearRect(0, 0, TRAINER_W, TRAINER_H);
      drawTrainer(ctx, { dir, frame: step });
      ref.current.style.transform = `translate(${Math.round(x - TRAINER_W / 2) * px}px, ${Math.round(y - TRAINER_H + 3) * px}px)`;
    };
    if (reduced) {
      walked.current = stops[0] + 8;
      paint("down", 0);
      return undefined;
    }
    const walk = () => {
      frame = 0;
      const top = ref.current.parentElement.getBoundingClientRect().top;
      const eye = (window.innerHeight * 0.45 - top) / px;
      const goal = distanceAt(points, Math.max(stops[0] + 8, eye));
      const gap = goal - walked.current;
      if (Math.abs(gap) < 1) { walked.current = goal; paint("down", 0); return; }
      const stride = Math.max(0.9, Math.abs(gap) * 0.06);
      walked.current += Math.sign(gap) * Math.min(Math.abs(gap), stride);
      const { way } = placeAt(points, walked.current);
      paint(gap > 0 ? way : BACK[way], [1, 0, 2, 0][Math.floor(performance.now() / 110) % 4]);
      frame = requestAnimationFrame(walk);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(walk); };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    return () => { window.removeEventListener("scroll", wake); cancelAnimationFrame(frame); };
  }, [plan, px, live, reduced]);
  return <canvas ref={ref} width={TRAINER_W} height={TRAINER_H} className="pixel work-walker"
    style={{ width: TRAINER_W * px, height: TRAINER_H * px }} />;
}

function RouteMap({ route }) {
  const large = useMedia("(min-width: 1000px)");
  const medium = useMedia("(min-width: 620px)");
  const px = large ? 4 : medium ? 3 : 2;
  const box = useRef(null);
  const live = useLive(box);
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    const measure = () => {
      const top = route.current.getBoundingClientRect().top;
      const stops = [...route.current.querySelectorAll("[data-stop]")]
        .map((mark) => Math.round((mark.getBoundingClientRect().top - top) / px) + 4);
      const next = planRoute(stops, Math.floor(box.current.clientWidth / px), Math.floor(box.current.clientHeight / px));
      setPlan((old) => (old?.points.join() === next.points.join() ? old : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(route.current);
    return () => observer.disconnect();
  }, [px]);

  const [ref] = usePixelCanvas(px, (ctx, cols, rows, color) => {
    if (plan) drawRoute(ctx, cols, rows, color, plan);
  }, [plan]);

  return (
    <div className="work-map" ref={box} aria-hidden="true">
      <canvas ref={ref} className="pixel" />
      {plan && <Walker plan={plan} px={px} live={live} />}
    </div>
  );
}

/* ==========================================================================
   The promotion
   ========================================================================== */
const STAGE = { w: 88, h: 70, low: { x: 21, y: 58 }, high: { x: 64, y: 50 } };
const STAIRS = [
  ["--moss", 0, 58, 42, 12], ["--tree-lit", 0, 58, 42, 2], ["--moss-deep", 0, 68, 42, 2],
  ["--moss", 42, 50, 46, 20], ["--amber", 42, 50, 46, 2], ["--moss-deep", 42, 52, 2, 18], ["--moss-deep", 42, 68, 46, 2],
];
/* The learner's plate every intern should be issued. */
const PLATE = [["#f8f4ea", 0, 0, 5, 5], ["#b3261e", 1, 0, 1, 4], ["#b3261e", 1, 3, 3, 1]];
const STAR = [["--amber", 2, 0, 1, 5], ["--amber", 0, 2, 5, 1], ["--paper", 1, 1, 3, 3]];
const SPARK = [["--amber-soft", 1, 1, 2, 2]];
const JUMP = 1000;
const LAND = 1400;
const END = 2100;

/* One frame of the stage. time < 0 is the resting picture, END or later is the result. */
function drawStage(ctx, color, time) {
  const { low, high } = STAGE;
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = color(i % 3 ? "--moss" : "--amber");
    ctx.fillRect(Math.floor(speckle(i, 1) * STAGE.w), Math.floor(speckle(i, 2) * 46), 1, 1);
  }
  paintBlocks(ctx, color, STAIRS);

  const man = (at, scale, flat, plate) => {
    const x = Math.round(at.x - 8 * scale);
    const y = Math.round(at.y - TRAINER_H * scale);
    ctx.fillStyle = color("--cream");
    drawTrainer(flat ? { fillRect: (...box) => ctx.fillRect(...box) } : ctx, { x, y, scale });
    if (plate) paintBlocks(ctx, color, PLATE.map(([fill, ...box]) => [fill, ...box.map((n) => n * scale)]), x + 6 * scale, y + 12 * scale);
  };

  if (time < 0) { man(low, 1, false, true); man(high, 2); return; }
  if (time < JUMP) {
    const beat = Math.floor(time / 250);
    man(low, beat === 2 ? 2 : 1, beat % 2 === 0, beat % 2 === 1);
    return;
  }
  if (time < LAND) {
    const t = (time - JUMP) / (LAND - JUMP);
    man({ x: low.x + (high.x - low.x) * t, y: low.y + (high.y - low.y) * t - Math.sin(Math.PI * t) * 7 }, 2, true);
    return;
  }

  const fall = Math.min(1, (time - LAND) / 260);
  paintBlocks(ctx, color, PLATE, 32, Math.round(30 + (low.y - 5 - 30) * fall * fall));
  const burst = Math.min(1, (time - LAND) / (END - LAND));
  const reach = 1 - (1 - burst) ** 3;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + 0.4;
    paintBlocks(ctx, color, i % 2 ? STAR : SPARK, Math.round(high.x - 2 + Math.cos(angle) * 21 * reach), Math.round(25 + Math.sin(angle) * 21 * reach));
  }
  man(high, 2);
}

function Promotion({ from, to }) {
  const { sfx } = useApp();
  const reduced = useReducedMotion();
  const large = useMedia("(min-width: 1000px)");
  const medium = useMedia("(min-width: 360px)");
  const px = large ? 4 : medium ? 3 : 2;
  const [phase, setPhase] = useState("rest"); // rest | playing | done
  const time = useRef(-1);
  const [ref, repaint] = usePixelCanvas(px, (ctx, cols, rows, color) => drawStage(ctx, color, time.current), [phase]);

  useEffect(() => {
    if (phase !== "playing") return undefined;
    let frame = 0;
    const started = performance.now();
    const step = (now) => {
      time.current = now - started;
      repaint();
      if (time.current >= END) finish();
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const finish = () => { time.current = END; setPhase("done"); sfx("win"); };
  const press = () => {
    if (reduced && phase === "done") { time.current = -1; setPhase("rest"); return; }
    if (phase === "playing" || reduced) { finish(); return; }
    time.current = 0;
    sfx("select");
    setPhase("playing");
  };

  const result = `The ${from.role} became a ${to.role}, ${startOf(to.when)}. The learner plate can go.`;
  const intro = `Promoted in ${startOf(to.when)}, from ${from.role} to ${to.role}. Same company, one step up.`;
  const words = { rest: intro, playing: "Hold on. Something is happening to the intern.", done: result }[phase];
  const { shown } = useTyper(words, 16);
  let label = "Replay the promotion";
  if (phase === "playing") label = "Skip to the end";
  else if (reduced) label = phase === "done" ? "Back to the start" : "Show the promotion";

  return (
    <div className="work-promo on-dark">
      <div className="work-stage" style={{ width: STAGE.w * px, height: STAGE.h * px }} aria-hidden="true">
        <canvas ref={ref} className="pixel" />
        <span className="work-step" style={{ left: 0, width: 42 * px, top: 60 * px, height: 8 * px }}>{startOf(from.when)}</span>
        <span className="work-step" style={{ left: 44 * px, width: 44 * px, top: 52 * px, height: 16 * px }}>{startOf(to.when)}</span>
      </div>
      <div className="work-promo-side">
        <p className="frame frame--flat dialog work-promo-text">
          {/* Unseen copies keep the box at its tallest, so the button never moves under a thumb. */}
          {[intro, result].map((text) => <span key={text} className="work-promo-size" aria-hidden="true">{text}</span>)}
          <span>{phase === "rest" ? words : <Typed text={words} shown={shown} />}</span>
        </p>
        <button type="button" className="btn btn--amber" onClick={press}>
          {label}
        </button>
        <span className="sr-only" role="status">{phase === "done" ? result : ""}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   Stops
   ========================================================================== */
function Role({ job, size }) {
  return (
    <div className={`work-role work-role--${size}`}>
      <h4 data-stop={job.id}>{job.role}</h4>
      <p className="work-firm">{job.company}{job.current && <span className="tag tag--now">Current</span>}</p>
      <p className="work-when"><span>{job.when}</span><span className="work-gap" /><span>{job.place}</span></p>
      <ul className="work-bullets">{job.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
      {job.tools.length > 0 && <Tools names={job.tools} />}
    </div>
  );
}

/* A role that grew into another one shares its stop, so the promotion sits between them. */
const STOPS = DATA.experience
  .filter((job) => !DATA.experience.some((other) => other.evolvedFrom === job.id))
  .map((job) => ({ job, from: DATA.experience.find((other) => other.id === job.evolvedFrom) }));

export function Work() {
  const route = useRef(null);
  return (
    <section id="work" className="section work">
      <div className="wrap">
        <div className="work-intro">
          <SectionHead title="Work">Here’s my card. The route that earned it is just below.</SectionHead>
          <p className="work-summary">{DATA.profile.summary}</p>
          <TrainerCard />
        </div>
        <div className="work-route" ref={route}>
          <RouteMap route={route} />
          <h3 className="work-route-title">The route so far, newest stop first</h3>
          <ol className="work-stops">
            {STOPS.map(({ job, from }, i) => (from ? (
              <li key={job.id} className="frame work-stop--main">
                <Role job={job} size="big" />
                <Promotion from={from} to={job} />
                <Role job={from} size="mid" />
              </li>
            ) : (
              <li key={job.id} className="work-stop"><Role job={job} size={i === STOPS.length - 1 ? "small" : "mid"} /></li>
            )))}
          </ol>
        </div>
      </div>
    </section>
  );
}
