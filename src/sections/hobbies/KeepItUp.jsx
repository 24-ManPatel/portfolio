import { useEffect, useRef, useState } from "react";
import { useApp, useMedia, useOnScreen, useReducedMotion } from "../../ui/kit.jsx";
import { createRally } from "./rally.js";
import { NET_WIDTH, paintBackdrop, paintFrame, readColors } from "./beach.js";

const BEST_KEY = "cd.rally";
const readBest = () => { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } };
const saveBest = (count) => { try { localStorage.setItem(BEST_KEY, count); } catch { /* fine */ } };

/* A late tap must not skip the result. */
const RESULT_LOCK = 600;

const verdict = (count) =>
  count === 0 ? "The sand got that one before either of us moved."
  : count < 5 ? "Short, but it counts."
  : count < 10 ? "A proper rally. The sand still won."
  : count < 20 ? "I would like it noted that I did the running."
  : "Gravity asked for a break.";

/* The scene fills this component's whole box. `children` is the copy that sits in the sky,
   `sign` the name on the text box. */
export function KeepItUp({ sign, children }) {
  const { sfx, region } = useApp();
  const reduced = useReducedMotion();
  const touch = useMedia("(pointer: coarse)");
  const small = useMedia("(max-width: 599px)");
  const scale = small ? 3 : 4;

  const scene = useRef(null);
  const court = useRef(null);
  const canvas = useRef(null);
  const button = useRef(null);
  const visible = useOnScreen(court);

  const [phase, setPhase] = useState("ready");
  const [count, setCount] = useState(0);
  const [word, setWord] = useState("");
  const [best, setBest] = useState(readBest);
  const [record, setRecord] = useState(false);

  /* The game outlives renders, so it reaches current values through this ref. */
  const live = useRef({});
  live.current = { sfx, best, reduced };
  const landedAt = useRef(0);
  const game = useRef(null);
  if (!game.current) {
    game.current = createRally({
      onHit: (say, total) => { setWord(say); setCount(total); live.current.sfx("bump"); },
      onEarly: () => { setWord("Too early. Let it drop."); live.current.sfx("move"); },
      onLand: (total) => {
        const beaten = total > live.current.best;
        landedAt.current = performance.now();
        setPhase("over"); setCount(total); setRecord(beaten);
        if (beaten) { setBest(total); saveBest(total); }
        live.current.sfx(beaten && total > 4 ? "win" : "miss");
      },
    });
  }

  /* Measure, then paint the parts that never move. The layout itself belongs to the CSS. */
  const view = useRef(null);
  const paint = () => {
    if (view.current) paintFrame(canvas.current.getContext("2d"), view.current, view.current.colors, game.current);
  };
  useEffect(() => {
    const measure = () => {
      const box = scene.current.getBoundingClientRect();
      const area = court.current.getBoundingClientRect();
      const width = Math.ceil(box.width / scale);
      const height = Math.ceil(box.height / scale);
      const place = {
        x: Math.round((area.left - box.left) / scale),
        y: Math.round((area.top - box.top) / scale),
        width: Math.floor(area.width / scale),
        height: Math.floor(area.height / scale),
      };
      const next = { width, height, court: place, ground: place.y + place.height - 12, colors: readColors() };
      next.backdrop = document.createElement("canvas");
      next.backdrop.width = canvas.current.width = width;
      next.backdrop.height = canvas.current.height = height;
      canvas.current.style.width = `${width * scale}px`;
      canvas.current.style.height = `${height * scale}px`;
      paintBackdrop(next.backdrop.getContext("2d"), next, next.colors);
      game.current.fit(place.width - NET_WIDTH, place.height - 12);
      view.current = next;
      paint();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scene.current);
    observer.observe(court.current);
    return () => observer.disconnect();
  }, [scale, region]);

  /* Runs only on screen. With reduced motion it runs only for a rally the visitor started. */
  useEffect(() => {
    if (!visible) return undefined;
    let frame = 0;
    let last = 0;
    const tick = (now) => {
      const dt = Math.min(0.034, (now - last) / 1000 || 0);
      last = now;
      game.current.step(dt);
      if (live.current.reduced) game.current.state.dust = [];
      paint();
      scene.current.toggleAttribute("data-now", game.current.inWindow());
      if (live.current.reduced && game.current.settled()) return;
      frame = requestAnimationFrame(tick);
    };
    const run = () => { cancelAnimationFrame(frame); last = 0; if (!document.hidden) frame = requestAnimationFrame(tick); };
    run();
    document.addEventListener("visibilitychange", run);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", run); };
  }, [visible, phase, reduced]);

  const serve = () => {
    if (performance.now() - landedAt.current < RESULT_LOCK) return;
    game.current.serve();
    setPhase("rally"); setCount(0); setWord(""); setRecord(false);
    sfx("select");
    button.current.focus({ preventScroll: true }); // so Space bumps instead of scrolling
    court.current.scrollIntoView({ block: "nearest" });
  };

  const rallying = () => game.current.state.phase === "rally";
  /* During a rally the whole scene listens, and reacts the moment the pointer goes down. On a short
     phone the page may scroll on the serve, and the button must not slide out from under the thumb. */
  const anywhere = {
    onPointerDown: (event) => { if (event.button === 0 && rallying()) game.current.tap(); },
    onMouseDown: (event) => { if (rallying()) event.preventDefault(); }, // keep the focus on the button
  };
  /* Serving takes a full click, so a swipe to scroll never serves. */
  const onClick = (event) => {
    if (!rallying()) serve();
    else if (event.detail === 0) game.current.tap(); // assistive tech clicks without a pointer
  };
  const keys = {
    onKeyDown: (event) => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      if (event.repeat) return;
      if (rallying()) game.current.tap();
      else serve();
    },
    onKeyUp: (event) => { if (event.key === " ") event.preventDefault(); },
  };

  return (
    <div className="hobbies-scene" ref={scene} data-phase={phase} data-rally={count}>
      <canvas ref={canvas} className="pixel hobbies-canvas" aria-hidden="true" />
      <div className="wrap hobbies-layout" {...anywhere}>
        <div className="hobbies-copy">{children}</div>
        <div className="hobbies-court" ref={court} aria-hidden="true" onClick={onClick} />
        <div className="hobbies-talk">
          {sign && <h3 className="hobbies-sign">{sign}</h3>}
          <div className="frame dialog hobbies-panel">
            <p className="hobbies-say">
              {phase === "ready" && `I’ll do the running. You do the timing: ${touch ? "tap" : "click or press Space"} as the ball comes down.`}
              {phase === "rally" && (word || "Up it goes. Wait for it to drop.")}
              {phase === "over" && `${count} in a row. ${record ? "That’s your best yet." : verdict(count)}`}
            </p>
            <div className="hobbies-controls">
              <button ref={button} type="button" className="btn hobbies-button" onClick={onClick} {...keys}>
                {phase === "ready" ? "Serve" : phase === "rally" ? "Bump" : "Play again"}
              </button>
              {best > 0 && <p className="hobbies-best">Best rally: {best}</p>}
            </div>
            <p className="sr-only" role="status">
              {phase === "over" && `The ball landed. ${count} in a row. Your best is ${best}.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
