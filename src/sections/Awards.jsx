import "../styles/awards.css";
import { useEffect, useRef, useState } from "react";
import { DATA, SectionHead, useApp, useReducedMotion } from "../ui/kit.jsx";

const { education, certifications } = DATA;

/* ---------- Painting ----------
   A sprite here is { width, cells }, one colour (or null) per pixel. */
const INK = "#241a16";
const DULL = [122, 114, 98];
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const tarnish = (hex) => `rgb(${channels(hex).map((value, i) => Math.round(value * 0.52 + DULL[i] * 0.48)).join(" ")})`;

/* Ordered dither, so the clean patch grows as pixels and not as a fade. */
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

/* `shine` is how clean each pixel is (0 to 1). `sweep` is where the gleam is, measured along x + y. */
function paintSprite(ctx, { width, cells, dull }, shine, sweep = -9) {
  cells.forEach((color, i) => {
    if (!color) return;
    const x = i % width, y = Math.floor(i / width);
    const clean = !shine || shine[i] > DITHER[(y % 4) * 4 + (x % 4)];
    ctx.fillStyle = color !== INK && Math.abs(x + y - sweep) < 2 ? "#ffffff" : clean ? color : dull[i];
    ctx.fillRect(x, y, 1, 1);
  });
}

/* Runs one gleam across a sprite. Skipped for visitors who asked for less motion. */
function useGleam(paint, span) {
  const reduced = useReducedMotion();
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return () => {
    if (reduced) { paint(); return; }
    const start = performance.now();
    const step = (now) => {
      const sweep = ((now - start) / 480) * span;
      paint(sweep);
      if (sweep < span + 4) frame.current = requestAnimationFrame(step);
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(step);
  };
}

/* ---------- Badges ---------- */
const SIZE = 28;
const MOTIFS = [
  { match: /routing/i, rows: [ // a router with its signal
    "....WWWWWWWW....", "..WW........WW..", ".W...WWWWWW...W.", "....W......W....", "......WWWW......",
    "................", ".......AA.......", ".......AA.......", ".......KK.......",
    ".WWWWWWWWWWWWWW.", ".WLLLLLLLLLLLLW.", ".WLALALALLLLKKW.", ".WLLLLLLLLLLLLW.", ".WWWWWWWWWWWWWW.", "..KK........KK..",
  ] },
  { match: /network/i, rows: [ // one switch, three machines
    "....WWWWWWWW....", "....WALALALW....", "....WWWWWWWW....", ".......WW.......", ".......WW.......",
    "..WWWWWWWWWWWW..", "..W....WW....W..", "..W....WW....W..", "WWWWW.WWWW.WWWWW", "WAAAW.WAAW.WAAAW",
    "WAAAW.WAAW.WAAAW", "WWWWW.WWWW.WWWWW", "..W....WW....W..", ".WWW..WWWW..WWW.",
  ] },
  { match: /deep learning/i, rows: [ // a small neural net
    "......AAA.......", "......AAA.......", "WWWLLLAAA.......", "WWW...L..L......", "WWWL.L....LL....", "..L.LL......L...",
    "...LLLAAA....WWW", "...L..AAALLLLWWW", "...LLLAAA....WWW", "..L.LL......L...", "WWWL.L....LL....", "WWW...L..L......",
    "WWWLLLAAA.......", "......AAA.......", "......AAA.......",
  ] },
  { match: /mapreduce/i, rows: [ // split the data, work on it, put it back together
    "......AAAA......", "......AAAA......", "....a.AAAA.a....", "AAAaa......aaAAA", "AAA..........AAA", "AAA...RRRR...AAA",
    "RRRaa.RRRR.aaRRR", "RRRaa.RRRR.aaRRR", "RRR...RRRR...RRR", "WWW..........WWW", "WWWaa......aaWWW", "WWW.a.WWWW.a.WWW",
    "......WWWW......", "......WWWW......",
  ] },
  { match: /visuali[sz]ation/i, rows: [
    "W...............", "W...............", "W........RR.....", "W........RR.....", "W..LL....RR.....", "W..LL....RR.WW..",
    "W..LL....RR.WW..", "W..LL....RR.WW..", "W..LL.AA.RR.WW..", "W..LL.AA.RR.WW..", "W..LL.AA.RR.WW..", "W..LL.AA.RR.WW..",
    "WWWWWWWWWWWWWWWW",
  ] },
  { match: /joy of computing/i, rows: [ // a die
    ".......WW.......", ".....WWWWWW.....", "...WWWWKKWWWW...", ".WWWWWWKKWWWWWW.", "LLWWWWWWWWWWWWaa", "LLLLWWWWWWWWaaaa",
    "LKKLLLWWWWaaaKKa", "LKKLLLLLaaaaaKKa", "LLLLLLLLaaaaaaaa", "LLLKKLLLaaaKKaaa", "LLLKKLLLaaaKKaaa", "LLLLLLLLaaaaaaaa",
    "..LLLKKLaKKaaa..", "....LKKLaKKa....", "......LLaa......",
  ] },
  { match: /python/i, rows: [ // the Python prompt
    "WWWWWWWWWWWWWWWW", "WLLLLLLLLLWLWLWW", "WWWWWWWWWWWWWWWW", "WKKKKKKKKKKKKKKW", "WKAKKKAKKKAKKKKW", "WKKAKKKAKKKAKKKW",
    "WKKKAKKKAKKKAKKW", "WKKAKKKAKKKAKKKW", "WKAKKKAKKKAKKKKW", "WKKKKKKKKKKKKKKW", "WKWWWWWKKKKKKKKW", "WKKKKKKKKKKKKKKW",
    "WWWWWWWWWWWWWWWW",
  ] },
  { match: /./, rows: [ // anything new gets a plain star
    ".......WW.......", ".......WW.......", "......WWWW......", "......WWWW......", "WWWWWWWWWWWWWWWW", ".WWWWWWWWWWWWWW.",
    "...WWWWWWWWWW...", "....WWWWWWWW....", "....WWWWWWWW....", "...WWWWWWWWWW...", "...WWWW..WWWW...", "..WWW......WWW..", "..W..........W..",
  ] },
];
/* One outline and one enamel colour per issuer. dx and dy run from the middle of the badge. */
const ISSUER_STYLES = [
  { enamel: "#1f7a8c", lit: "#4fa9b8", shape: (dx, dy) => Math.abs(dx) <= 12.5 && Math.abs(dx) * 0.55 + Math.abs(dy) <= 13.6 },
  { enamel: "#33589c", lit: "#6488cc", raise: 2, shape: (dx, dy) => dy >= -12.5 && Math.abs(dx) <= 12.5 - (dy > 1 ? ((dy - 1) / 12.5) ** 2 * 12 : 0) },
  { enamel: "#3f7442", lit: "#6fa36a", shape: (dx, dy) => Math.hypot(dx, dy) <= 13.6 },
  { enamel: "#8b3142", lit: "#bb6170", shape: (dx, dy) => Math.max(Math.abs(dx), Math.abs(dy)) <= 12.5 && Math.abs(dx) + Math.abs(dy) <= 21 },
];

function drawBadge(cert, { enamel, lit, shape, raise = 0 }) {
  const middle = (SIZE - 1) / 2;
  const inside = (x, y, by = 0) => [[by, 0], [-by, 0], [0, by], [0, -by]].every(([ox, oy]) => shape(x + ox - middle, y + oy - middle));
  const { rows } = MOTIFS.find((motif) => motif.match.test(cert.name));
  const palette = { W: "#fbf3dc", L: lit, A: "#e8b03c", a: "#c9b578", R: "#d06a3a", K: INK };
  const left = (SIZE - 16) / 2, top = Math.floor((SIZE - rows.length) / 2) - raise;
  const cells = [];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    let color = null;
    if (inside(x, y)) {
      const upperLeft = x + y < SIZE - 1;
      if (!inside(x, y, 1)) color = INK;
      else if (!inside(x, y, 2)) color = upperLeft ? "#f1ecdd" : "#8f8772";
      else if (!inside(x, y, 3) && upperLeft) color = lit;
      else color = palette[rows[y - top]?.[x - left]] || enamel;
    }
    cells.push(color);
  }
  return { width: SIZE, cells, dull: cells.map((color) => color && (color === INK ? INK : tarnish(color))) };
}

/* Survives the trip to the résumé page and back. */
const polishedBefore = new Set();
const idOf = (cert) => cert.code || cert.name;

function Badge({ cert, look, polished, onPolish, cheer, order }) {
  const canvas = useRef(null);
  const { sfx } = useApp();
  const [sprite] = useState(() => drawBadge(cert, look));
  const [shine] = useState(() => new Float32Array(SIZE * SIZE).fill(polished ? 1 : 0));
  const paint = (sweep) => paintSprite(canvas.current.getContext("2d"), sprite, shine, sweep);
  const gleam = useGleam(paint, SIZE * 2);
  const taps = useRef(0);

  useEffect(() => paint(), []);
  /* When the last badge is done, the gleam runs along the whole case. */
  useEffect(() => {
    if (!cheer) return undefined;
    const timer = setTimeout(gleam, 500 + order * 90);
    return () => clearTimeout(timer);
  }, [cheer]);

  const finish = () => { shine.fill(1); gleam(); sfx("select"); onPolish(idOf(cert)); };

  const rub = (event) => {
    if (polished) return;
    const box = canvas.current.getBoundingClientRect();
    const cx = ((event.clientX - box.left) / box.width) * SIZE;
    const cy = ((event.clientY - box.top) / box.height) * SIZE;
    let clean = 0, total = 0;
    sprite.cells.forEach((color, i) => {
      if (!color) return;
      const distance = Math.hypot((i % SIZE) + 0.5 - cx, Math.floor(i / SIZE) + 0.5 - cy);
      if (distance < 7.5) shine[i] = Math.min(1, shine[i] + (1 - distance / 8) * 0.3);
      total += 1;
      if (shine[i] > 0.5) clean += 1;
    });
    if (clean / total > 0.62) finish();
    else paint();
  };
  /* A tap wipes half the badge, so two finish it. Enter or Space (detail 0) does it in one,
     since a half-clean badge says nothing to someone who can't see it. */
  const wipe = (event) => {
    if (polished) { gleam(); return; }
    taps.current += 1;
    if (taps.current > 1 || event.detail === 0) { finish(); return; }
    shine.forEach((value, i) => {
      const edge = SIZE - 1 - ((i % SIZE) + Math.floor(i / SIZE));
      shine[i] = Math.max(value, Math.min(1, edge / 8 + 0.5));
    });
    sfx("move");
    paint();
  };

  return (
    <button type="button" className="awards-badge" onPointerMove={rub} onClick={wipe}
      aria-label={polished ? `${cert.name} badge, polished` : `Polish the ${cert.name} badge`}>
      <canvas ref={canvas} width={SIZE} height={SIZE} className="pixel" aria-hidden="true" />
    </button>
  );
}

/* ---------- The case ---------- */
const COLUMNS = 4;
/* One compartment per issuer, reordered so that each row of the case fills up. */
function compartments() {
  const groups = [];
  for (const cert of certifications) {
    const group = groups.find((item) => item.issuer === cert.issuer);
    if (group) group.certs.push(cert);
    else groups.push({ issuer: cert.issuer, certs: [cert], look: ISSUER_STYLES[groups.length % ISSUER_STYLES.length] });
  }
  const packed = [];
  while (groups.length) {
    let room = COLUMNS;
    for (const group of [...groups]) {
      const width = Math.min(group.certs.length, COLUMNS);
      if (width > room) continue;
      room -= width;
      packed.push(...groups.splice(groups.indexOf(group), 1));
    }
  }
  return packed;
}
const COMPARTMENTS = compartments();

function BadgeCase({ onAllPolished, cheer }) {
  const { toast, sfx } = useApp();
  const [polished, setPolished] = useState(() => new Set(polishedBefore));
  const total = certifications.length;
  const done = polished.size === total;

  const polish = (id) => {
    polishedBefore.add(id);
    setPolished(new Set(polishedBefore));
    if (polishedBefore.size === total) { sfx("win"); toast("The whole case is polished. Thank you."); onAllPolished(); }
  };

  let order = 0;
  return (
    <div className="awards-case">
      <div className="awards-lid on-dark">
        <h3>Certifications</h3>
        <p>They have gone a little dull in the case. Rub or tap a badge to polish it.</p>
      </div>
      <div className="awards-tray on-dark">
        {COMPARTMENTS.map(({ issuer, certs, look }) => (
          <section key={issuer} className="awards-issuer" style={{ "--span": Math.min(certs.length, COLUMNS) }}>
            <h4>{issuer}</h4>
            <ul>
              {certs.map((cert) => (
                <li key={idOf(cert)}>
                  <Badge cert={cert} look={look} polished={polished.has(idOf(cert))} onPolish={polish} cheer={cheer} order={order++} />
                  <p>{cert.name}<span>{[issuer, cert.code].filter(Boolean).join(", ")}</span></p>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <div className="awards-count">
          <div aria-hidden="true">
            {certifications.map((cert, i) => <i key={idOf(cert)} className={i < polished.size ? "is-done" : ""} />)}
          </div>
          <p role="status">{polished.size} of {total} polished</p>
          <p>{done ? "That’s the lot. They were overdue." : "Optional, but satisfying."}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- The cup ----------
   Second in the batch, so silver with a 2 on it. The rank itself is printed below from data.js. */
const CUP_W = 44;
const CUP_H = 42;
const TWO = [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"];
function drawCup() {
  const middle = (CUP_W - 1) / 2;
  const halfWidth = (y) => {
    if (y < 2) return 0;
    if (y < 5) return 14;
    if (y < 25) return 13 * Math.sqrt(1 - ((y - 5) / 20.6) ** 2.4);
    if (y < 33) return y === 28 || y === 29 ? 5 : 2.5;
    if (y < 36) return 5 + (y - 33) * 2;
    return y < 40 ? 11 : 0;
  };
  const silver = (x, y) => {
    const half = halfWidth(y);
    const dx = x - middle;
    if (Math.abs(dx) <= half) {
      const across = dx / half;
      if (y === 4 || y === 36) return "#6f7a85";
      return across < -0.78 ? "#a3adb5" : across < -0.42 ? "#ffffff" : across < -0.05 ? "#dbe1e5" : across < 0.4 ? "#b9c2c9" : across < 0.75 ? "#8a95a0" : "#6f7a85";
    }
    const ring = Math.hypot((Math.abs(dx) - 14) / 6.5, (y - 12) / 7.5);
    if (Math.abs(dx) > 11 && ring < 1.1 && ring > 0.68) return dx < 0 ? "#dbe1e5" : "#8a95a0";
    return null;
  };
  const cells = [];
  for (let y = 0; y < CUP_H; y++) for (let x = 0; x < CUP_W; x++) {
    let color = silver(x, y);
    if (!color && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oy]) => silver(x + ox, y + oy))) color = INK;
    if (TWO[y - 8]?.[x - 20] === "#") color = "#4a545f";
    cells.push(color);
  }
  return { width: CUP_W, cells };
}

function Cup({ cheer }) {
  const canvas = useRef(null);
  const [sprite] = useState(drawCup);
  const paint = (sweep) => paintSprite(canvas.current.getContext("2d"), sprite, null, sweep);
  const gleam = useGleam(paint, CUP_W + CUP_H);
  useEffect(() => paint(), []);
  useEffect(() => { if (cheer) gleam(); }, [cheer]);
  return <canvas ref={canvas} width={CUP_W} height={CUP_H} className="pixel awards-cup" aria-hidden="true" />;
}

/* The wax seal and ribbons on the diploma. */
const SEAL = [
  "....R..RR..R....", "...RRRRRRRRRR...", "..RRRRRRRRRRRR..", ".RRRRddddddRRRR.", "..RRdLLLLLLdRR..", ".RRdLLLWWLLLdRR.",
  "RRRdLLLWWLLLdRRR", "RRRdLWWWWWWLdRRR", ".RRdLLWWWWLLdRR.", ".RRdLLWWWWLLdRR.", "RRRdLWWLLWWLdRRR", "RRRdLLLLLLLLdRRR",
  "..RRdLLLLLLdRR..", ".RRRRddddddRRRR.", "..RRRRRRRRRRRR..", "...RRRRRRRRRR...", "...dRRRddRRRd...", "...LLL....LLL...",
  "..LLLL....LLLL..", "..LLL......LLL..", ".LLLL......LLLL.", ".LLL........LLL.", ".L.L........L.L.",
];
const SEAL_FILL = { R: "var(--copper)", d: "var(--copper-deep)", L: "var(--amber)", W: "var(--paper)" };
const Seal = () => (
  <svg className="awards-seal" viewBox="0 0 16 23" shapeRendering="crispEdges" aria-hidden="true">
    {Object.entries(SEAL_FILL).map(([key, fill]) => (
      <path key={key} style={{ fill }} d={SEAL.flatMap((row, y) =>
        [...row].map((cell, x) => (cell === key ? `M${x} ${y}h1v1h-1z` : ""))).join("")} />
    ))}
  </svg>
);

export function Awards() {
  const [cheer, setCheer] = useState(0);
  return (
    <section id="awards" className="section">
      <div className="wrap">
        <SectionHead title="Awards">
          A degree, a class rank, and a case of badges that could use a polish.
        </SectionHead>
        <div className="awards-shelf">
          <div className="frame awards-diploma">
            <h3>{education.degree}</h3>
            <p className="awards-school">{education.school}</p>
            <p>{education.place}</p>
            <dl>
              <div><dt>Dates</dt><dd>{education.when}</dd></div>
              <div><dt>CGPA</dt><dd>{education.cgpa}</dd></div>
            </dl>
            <Seal />
          </div>
          <div className="awards-trophy">
            <Cup cheer={cheer} />
            <p className="awards-plaque">{education.rank}</p>
          </div>
        </div>
        <BadgeCase cheer={cheer} onAllPolished={() => setCheer((n) => n + 1)} />
      </div>
    </section>
  );
}
