/* Shared pieces every section uses. */
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { LOGOS } from "./logos.js";
import { ICONS } from "./icons.js";

export const DATA = window.PORTFOLIO;

/* { go(sectionId), openResume(), toast(text), sfx(name), region } */
export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

/* ---------- Facts derived from data.js ---------- */
export function usedIn(tool) {
  const jobs = DATA.experience
    .filter((job) => job.tools.includes(tool))
    .map((job) => ({ id: job.id, label: job.short, section: "work" }));
  const projects = DATA.projects
    .filter((project) => project.tools.includes(tool) || project.also?.includes(tool))
    .map((project) => ({ id: project.id, label: project.name, section: "projects" }));
  // Two roles at the same company are one place.
  const seen = new Set();
  return [...jobs, ...projects].filter((place) => !seen.has(place.label) && seen.add(place.label));
}
export const skillNamed = (name) => DATA.skills.find((skill) => skill.name === name);

/* ---------- Hooks ---------- */
export function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);
  return matches;
}
export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");

/* True while the element is on screen. Use it to stop loops nobody can see. */
export function useOnScreen(ref, options) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), options);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return visible;
}

/* Types `text` out. Returns the visible part, whether it is finished, and a way to finish now. */
export function useTyper(text, speed = 22) {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(reduced ? text.length : 0);
  const timer = useRef(0);
  useEffect(() => {
    if (reduced) { setCount(text.length); return undefined; }
    setCount(0);
    const started = performance.now();
    timer.current = setInterval(() => {
      const next = Math.min(text.length, Math.floor((performance.now() - started) / speed));
      setCount(next);
      if (next >= text.length) clearInterval(timer.current);
    }, speed);
    return () => clearInterval(timer.current);
  }, [text, speed, reduced]);
  const finish = () => { clearInterval(timer.current); setCount(text.length); };
  return { shown: text.slice(0, count), done: count >= text.length, finish };
}

/* Typed text for the eye, whole text for screen readers. */
export function Typed({ text, shown }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </>
  );
}

/* ---------- Drawn things ---------- */

/* Pixel icons from icons.js: <Icon name="mail" size={24} />. Multiples of 12 stay crisp. */
export function Icon({ name, size = 24, className = "", title }) {
  const rows = ICONS[name];
  if (!rows) return null;
  const width = rows[0].length;
  const cells = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < width) {
      if (row[x] === "#") {
        let run = 1;
        while (row[x + run] === "#") run++;
        cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={run} height="1" />);
        x += run;
      } else x++;
    }
  });
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox={`0 0 ${width} ${rows.length}`}
      fill="currentColor" shapeRendering="crispEdges" role={title ? "img" : undefined}
      aria-label={title} aria-hidden={title ? undefined : true}>
      {cells}
    </svg>
  );
}

/* A brand mark redrawn on a small grid so it matches the pixel world.
   Skills without a logo fall back to their initial. */
export function Logo({ name, label = "", size = 48, grid = 32, color }) {
  const ref = useRef(null);
  const logo = LOGOS[name];
  useLayoutEffect(() => {
    if (!logo) return;
    const ctx = ref.current.getContext("2d", { willReadFrequently: true });
    const over = 4; // draw large, then keep a cell when enough of it is covered
    const big = document.createElement("canvas");
    big.width = big.height = grid * over;
    const bigCtx = big.getContext("2d", { willReadFrequently: true });
    bigCtx.scale((grid * over) / 24, (grid * over) / 24);
    bigCtx.fill(new Path2D(logo.d));
    const source = bigCtx.getImageData(0, 0, big.width, big.height).data;
    ctx.clearRect(0, 0, grid, grid);
    ctx.fillStyle = color || logo.color;
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        let sum = 0;
        for (let j = 0; j < over; j++) for (let i = 0; i < over; i++) {
          sum += source[((y * over + j) * big.width + x * over + i) * 4 + 3];
        }
        if (sum / (over * over) > 118) ctx.fillRect(x, y, 1, 1);
      }
    }
  }, [name, grid, color]);
  if (!logo) {
    return (
      <span aria-hidden="true" style={{
        width: size, height: size, display: "inline-grid", placeItems: "center", flex: "none",
        fontFamily: "var(--font-display)", fontSize: size * 0.5, lineHeight: 1, color: color || "var(--copper-deep)",
      }}>{label[0]}</span>
    );
  }
  return <canvas ref={ref} width={grid} height={grid} className="pixel" aria-hidden="true"
    style={{ width: size, height: size, flex: "none" }} />;
}

export function SectionHead({ title, children, id }) {
  return (
    <header className="section-head">
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  );
}
