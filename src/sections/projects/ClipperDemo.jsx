/* Stream Clipper's idea at small scale: count messages per second, keep a rolling
   average as the baseline, and cut a clip when the rate jumps well above it. */
import { useEffect, useReducer, useRef } from "react";
import { Icon, useApp, useMedia, useReducedMotion } from "../../ui/kit.jsx";
import { Console } from "./Console.jsx";
import { Art, useLive, usePixelCanvas, useTicker } from "./pixels.jsx";

const TICK = 250;
const PER_SECOND = 1000 / TICK;
const WINDOW = 3 * PER_SECOND; // the rate is measured over three seconds
const BASELINE = 30 * PER_SECOND; // the baseline over thirty
const FACTOR = 3;
const COOLDOWN = 4 * PER_SECOND;
const QUEUE = 3;
const PER_PRESS = 3; // messages one press sends
const TOP = 13; // messages per second at the top of the graph

const NAMES = ["pixelpanda", "noor", "teabreak", "gg_rohit", "lagspike", "mira"];
const CALM = ["hi chat", "nice jump", "nice song", "hello all", "left side", "good game"];
const HYPE = ["NO WAY", "CLIP IT", "WOW", "WHAT", "GG", "AGAIN"];
const CAPTIONS = ["NO WAY", "WOW", "CLIP", "GG"];
const pick = (list, n) => list[n % list.length];

const say = (sim, text, hype) => {
  const id = sim.said + 1;
  return { ...sim, said: id, lines: [...sim.lines, { id, who: pick(NAMES, id * 5 + (id >> 2)), text, hype }].slice(-5) };
};

function advance(sim, roll) {
  const calm = roll < 0.5 ? 1 : 0; // about two messages a second when nothing is going on
  let next = calm ? say(sim, pick(CALM, sim.said), false) : sim;
  const recent = [...sim.recent, sim.waiting + calm].slice(-WINDOW);
  const rate = recent.reduce((sum, n) => sum + n, 0) / (WINDOW / PER_SECOND);
  // Spikes are left out of the average, so one clip doesn't hide the next.
  const past = sim.ticks.slice(-BASELINE - WINDOW, -WINDOW).filter((tick) => !tick.hype);
  const average = past.length ? past.reduce((sum, tick) => sum + tick.rate, 0) / past.length : 2;
  const baseline = Math.max(1.5, average);
  const hype = rate > baseline * FACTOR;
  const cut = hype && !sim.cooldown && sim.queue.length < QUEUE;
  next = {
    ...next, recent, waiting: 0,
    ticks: [...sim.ticks, { rate, baseline, hype }].slice(-260),
    cooldown: cut ? COOLDOWN : Math.max(0, sim.cooldown - 1),
    note: sim.cooldown === 1 ? "" : sim.note,
  };
  if (!cut) return next;
  const number = sim.clips + 1;
  return {
    ...next, clips: number, queue: [...sim.queue, number],
    note: `Hype detected. Clip ${number} is in the review queue.`,
  };
}

function reducer(sim, action) {
  if (action.type === "tick") return advance(sim, action.roll);
  if (action.type === "spam") {
    let next = { ...sim, waiting: sim.waiting + PER_PRESS };
    for (let i = 0; i < PER_PRESS; i++) next = say(next, pick(HYPE, next.said), true);
    return next;
  }
  return { ...sim, queue: sim.queue.filter((clip) => clip !== action.clip), cooldown: Math.max(sim.cooldown, 2), note: `Clip ${action.clip} approved.` };
}

/* Start with a minute of chat that already had one spike, so the idea is visible before the first press. */
function warmUp() {
  let sim = { ticks: [], recent: [], waiting: 0, lines: [], said: 0, queue: [], clips: 0, cooldown: 0, note: "" };
  let seed = 7;
  for (let i = 0; i < 230; i++) {
    seed = (seed * 16807) % 2147483647;
    if (i >= 166 && i < 178 && i % 2) sim = reducer(sim, { type: "spam" });
    sim = advance(sim, seed / 2147483647);
  }
  return { ...sim, note: "", cooldown: 0 };
}

function drawGraph(ctx, cols, rows, color, ticks) {
  const shown = ticks.slice(-cols);
  const height = (rate) => Math.min(rows - 3, Math.round((rate / TOP) * rows));
  shown.forEach((tick, x) => {
    if (tick.hype) {
      ctx.fillStyle = color("--moss-deep");
      ctx.fillRect(x, 0, 1, rows);
      ctx.fillStyle = color("--amber");
      ctx.fillRect(x, 0, 1, 1);
      if (!shown[x - 1]?.hype || !shown[x + 1]?.hype) ctx.fillRect(x, 0, 1, 4);
    }
    const bar = height(tick.rate);
    ctx.fillStyle = color(tick.hype ? "--amber" : "--water");
    ctx.fillRect(x, rows - bar, 1, bar);
    if (x % 4 < 2) {
      ctx.fillStyle = color("--amber-soft");
      ctx.fillRect(x, rows - height(tick.baseline * FACTOR), 1, 1);
    }
    ctx.fillStyle = color("--paper");
    ctx.fillRect(x, rows - height(tick.baseline), 1, 1);
  });
}

const SCENES = [["--moss", "--tree-lit"], ["--water", "--water-lit"], ["--copper", "--amber"]];
const clipArt = (number) => {
  const [back, lit] = SCENES[number % SCENES.length];
  return [
    [back, 0, 0, 16, 28], ["--velvet-deep", 1, 1, 14, 9], [lit, 2, 7, 12, 2], ["--paper", 4, 4, 2, 3], ["--amber", 10, 3, 2, 2],
    ["--velvet-deep", 5, 11, 6, 6], ["#d59a68", 6, 13, 4, 4], ["--amber", 4, 12, 1, 4], ["--amber", 11, 12, 1, 4], [lit, 3, 17, 10, 3],
    ["--velvet-deep", 0, 20, 16, 8],
  ];
};

export function ClipperDemo() {
  const { sfx } = useApp();
  const reduced = useReducedMotion();
  const wide = useMedia("(min-width: 620px)");
  const box = useRef(null);
  const live = useLive(box);
  const [sim, send] = useReducer(reducer, null, warmUp);
  const settle = useRef(0); // with reduced motion the chat only moves for a moment after a press
  const [, wake] = useReducer((n) => n + 1, 0);

  useTicker(live && (!reduced || settle.current > 0), TICK, () => {
    if (reduced) settle.current -= 1;
    send({ type: "tick", roll: Math.random() });
  });
  const spam = () => {
    settle.current = COOLDOWN + 2;
    wake();
    sfx("move");
    send({ type: "spam" });
  };
  const seen = useRef(sim.clips);
  useEffect(() => {
    if (sim.clips !== seen.current) { seen.current = sim.clips; sfx("win"); }
  }, [sim.clips]);

  const [graph] = usePixelCanvas(wide ? 4 : 3, (ctx, cols, rows, color) => drawGraph(ctx, cols, rows, color, sim.ticks), [sim.ticks]);
  const now = sim.ticks.at(-1);
  const status = sim.note || (sim.queue.length === QUEUE
    ? "The review queue is full. Tap a clip to approve it."
    : "Chat is calm. Spam it until the rate crosses the trigger.");

  return (
    <Console shell="copper" label="Stream Clipper simulation" className="projects-clipper" controls={
      <button type="button" className="btn btn--amber projects-spam" onClick={spam}>Spam the chat</button>
    }>
      <div className="projects-screen" ref={box}>
        <div className="projects-bar"><span>Live chat rate</span><span className="projects-label">Simulation</span></div>
        <div className="projects-graph" role="img"
          aria-label={`Graph of simulated chat messages per second against a rolling baseline. A clip is cut when the rate passes ${FACTOR} times the baseline.`}>
          <canvas ref={graph} className="pixel" />
        </div>
        <ul className="projects-legend">
          <li><i className="projects-key projects-key--rate" />Rate <b>{now.rate.toFixed(1)}/s</b></li>
          <li><i className="projects-key projects-key--base" />Baseline <b>{now.baseline.toFixed(1)}</b></li>
          <li><i className="projects-key projects-key--trigger" />Trigger ({FACTOR}x) <b>{(now.baseline * FACTOR).toFixed(1)}</b></li>
        </ul>
        <p className={sim.note ? "projects-status projects-status--hot" : "projects-status"} role="status">{status}</p>
        <div className="projects-clip-row">
          <ul className="projects-chat" aria-hidden="true">
            {sim.lines.map((line) => (
              <li key={line.id} className={line.hype ? "projects-chat-hype" : undefined}><span>{line.who} </span>{line.text}</li>
            ))}
          </ul>
          <div className="projects-queue" role="group" aria-label="Review queue">
            <p>Review queue</p>
            {Array.from({ length: QUEUE }, (_, slot) => {
              const clip = sim.queue[slot];
              if (!clip) return <span key={`empty-${slot}`} className="projects-slot" />;
              return (
                <button key={clip} type="button" className="projects-clip" aria-label={`Approve clip ${clip}: ${pick(CAPTIONS, clip)}`}
                  onClick={() => { sfx("select"); send({ type: "approve", clip }); }}>
                  <Art w={16} h={28} px={wide ? 4 : 3} blocks={clipArt(clip)} />
                  <Icon name="check" size={12} />
                  <span aria-hidden="true">{pick(CAPTIONS, clip)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Console>
  );
}
