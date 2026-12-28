/* Drawing helpers shared by the Work and Projects sections. */
import { useEffect, useRef, useState } from "react";
import { Logo, skillNamed, useApp, useOnScreen } from "../../ui/kit.jsx";

/* Pixel art as a list of blocks: [colour, x, y, width, height]. A colour that starts
   with "--" is a token, so the art changes with the region. */
export function Art({ w, h, px, blocks, className = "" }) {
  return (
    <svg className={className} width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges" aria-hidden="true">
      {blocks.map(([color, x, y, width, height], i) => (
        <rect key={i} x={x} y={y} width={width} height={height}
          style={{ fill: color.startsWith("--") ? `var(${color})` : color }} />
      ))}
    </svg>
  );
}

const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/* A canvas that fills its parent with square cells `px` wide. `draw(ctx, cols, rows, color)`
   runs again when the parent resizes, the region changes, or anything in `deps` does. */
export function usePixelCanvas(px, draw, deps) {
  const ref = useRef(null);
  const { region } = useApp();
  const paint = useRef(null);
  paint.current = () => {
    const canvas = ref.current;
    if (!canvas) return;
    const cols = Math.floor(canvas.parentElement.clientWidth / px);
    const rows = Math.floor(canvas.parentElement.clientHeight / px);
    if (!cols || !rows) return;
    if (canvas.width !== cols || canvas.height !== rows) {
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${cols * px}px`;
      canvas.style.height = `${rows * px}px`;
    }
    const colors = {};
    const color = (name) => (name.startsWith("--") ? (colors[name] ??= token(name)) : name);
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, cols, rows);
    draw(ctx, cols, rows, color);
  };
  useEffect(() => { paint.current(); }, [region, px, ...deps]);
  useEffect(() => {
    const observer = new ResizeObserver(() => paint.current());
    observer.observe(ref.current.parentElement);
    return () => observer.disconnect();
  }, []);
  return [ref, () => paint.current()];
}

/* On screen, in a tab somebody is looking at. */
export function useLive(ref) {
  const onScreen = useOnScreen(ref);
  const [shown, setShown] = useState(!document.hidden);
  useEffect(() => {
    const update = () => setShown(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return onScreen && shown;
}

/* Calls `tick` every `ms` while `active`. */
export function useTicker(active, ms, tick) {
  const latest = useRef(tick);
  latest.current = tick;
  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => latest.current(), ms);
    return () => clearInterval(timer);
  }, [active, ms]);
}

export function Tools({ names }) {
  return (
    <ul className="tags" aria-label="Tools">
      {names.map((name) => {
        const logo = skillNamed(name)?.logo;
        return (
          <li key={name} className="tag">
            {logo && <Logo name={logo} size={24} grid={24} />}
            {name}
          </li>
        );
      })}
    </ul>
  );
}
