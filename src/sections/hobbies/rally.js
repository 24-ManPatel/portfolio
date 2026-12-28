/* The rules of "Keep it up": where the ball is, where Man is, what a tap does.
   No drawing and no React. Units are art pixels and seconds. x counts from the
   left edge of the court, height counts up from the sand. */

export const BALL_RADIUS = 6;
const REACH = 11;       // the ball lands this far in front of Man, over his forearms
const ARMS = 17;        // ball height at a textbook bump
const HOLD = 12;        // and here while he waits to serve
const COOLDOWN = 0.28;  // after swinging at nothing
const GRACE = 0.12;     // the ball may touch the sand this long and still be dug out

/* Early taps play a set, late ones a dig. Both count. A clean bump buys the most time. */
const HITS = {
  set: { say: "Set! A touch early.", height: 29, lift: 0.8, pace: 0.9, drift: 26 },
  bump: { say: "Bump! Right on time.", height: ARMS, lift: 1, pace: 1, drift: 16 },
  dig: { say: "Dig! That was nearly sand.", height: 11, lift: 0.7, pace: 0.84, drift: 38 },
};

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function createRally({ onHit, onEarly, onLand }) {
  const state = {
    phase: "ready", // ready | rally | over
    count: 0,
    time: 0,
    range: { min: 20, max: 80 }, // where the ball may come down
    ball: { x: 0, height: ARMS, spin: 0 },
    man: { x: 0, walked: 0, moving: 0, pose: "hold", hop: 0 },
    flight: null,
    dust: [],
  };
  let lift = 60;                    // how high a clean bump goes
  let armed = null;                 // a tap already made, waiting for the ball to arrive
  let cooldown = 0;
  let poseLeft = 0;
  let grounded = 0;
  let fall = null;                  // the ball bouncing to a stop after a miss

  const { ball, man } = state;
  const timeLeft = () => state.flight.duration - state.flight.age;
  const early = () => Math.max(0.3, 0.44 - state.count * 0.007);

  function kickDust(x, amount) {
    for (let i = 0; i < amount; i++) {
      state.dust.push({ x, height: 1, vx: (i - (amount - 1) / 2) * 9, vy: 26 + (i % 3) * 12, life: 0.35 });
    }
  }

  function launch({ lift: high, pace, drift }) {
    const { range } = state;
    const room = Math.min(drift + state.count * 0.4, 44);
    // Aim for a new spot, and turn round when the edge of the court is close.
    const step = room * (0.4 + Math.random() * 0.6) * (Math.random() < 0.5 ? -1 : 1);
    const aim = ball.x + step;
    state.flight = {
      fromX: ball.x, fromHeight: ball.height,
      toX: clamp(aim < range.min || aim > range.max ? ball.x - step : aim, range.min, range.max),
      lift: lift * high,
      duration: Math.max(1, 1.75 - state.count * 0.035) * pace,
      age: 0,
    };
    armed = null;
    grounded = 0;
  }

  function strike(kind) {
    const hit = HITS[kind];
    state.count += 1;
    ball.height = Math.min(ball.height, hit.height);
    man.pose = kind;
    poseLeft = 0.24;
    if (kind !== "dig") man.hop = 1;
    kickDust(man.x, 3);
    launch(hit);
    onHit(hit.say, state.count);
  }

  function land() {
    state.phase = "over";
    fall = { vx: 14, vy: 70 };
    man.pose = "stand";
    kickDust(ball.x, 7);
    onLand(state.count);
  }

  function moveMan(dt) {
    man.moving = 0;
    man.hop = Math.max(0, man.hop - dt * 5);
    poseLeft -= dt;
    if (state.phase !== "rally") return;
    if (poseLeft <= 0) man.pose = armed || timeLeft() < early() ? "brace" : "stand";
    const gap = state.flight.toX - REACH - man.x;
    if (Math.abs(gap) < 0.5 || poseLeft > 0.12) return;
    const speed = Math.max(70, 44 / (state.flight.duration * 0.5));
    const step = clamp(gap, -speed * dt, speed * dt);
    man.x += step;
    man.walked += Math.abs(step);
    man.moving = Math.sign(gap);
  }

  function moveBall(dt) {
    const { flight } = state;
    if (state.phase === "rally") {
      flight.age += dt;
      const u = flight.age / flight.duration;
      ball.x = flight.fromX + (flight.toX - flight.fromX) * Math.min(1, u);
      ball.height = flight.fromHeight + (ARMS - flight.fromHeight) * u + 4 * flight.lift * u * (1 - u);
      ball.spin += dt * 9 * Math.sign(flight.toX - flight.fromX || 1);
      if (armed && u > 0.5 && ball.height <= HITS[armed].height) strike(armed);
      else if (u > 0.5 && ball.height <= BALL_RADIUS) {
        ball.height = BALL_RADIUS;
        grounded += dt;
        if (grounded > GRACE) land();
      }
    } else if (fall) {
      fall.vy -= 300 * dt;
      ball.x += fall.vx * dt;
      ball.spin += fall.vx * dt * 0.18;
      ball.height += fall.vy * dt;
      if (ball.height <= BALL_RADIUS) {
        ball.height = BALL_RADIUS;
        fall = fall.vy < -25 ? { vx: fall.vx * 0.7, vy: -fall.vy * 0.45 } : null;
      }
    }
  }

  return {
    state,
    /* True while a tap would connect. */
    inWindow: () => state.phase === "rally" && !armed && timeLeft() < early(),
    /* Nothing left to animate once the ball has rolled to a stop. */
    settled: () => state.phase === "ready" || (state.phase === "over" && !fall && !state.dust.length),
    /* `reach` is how much court there is before the net. */
    fit(reach, courtHeight) {
      state.range = { min: Math.max(20, reach - 100), max: reach - 9 };
      lift = clamp(courtHeight - ARMS - BALL_RADIUS * 2, 40, 74);
      if (state.phase === "ready") {
        ball.x = (state.range.min + state.range.max) / 2;
        ball.height = HOLD;
        man.x = ball.x - REACH;
      } else man.x = clamp(man.x, 8, state.range.max);
    },
    serve() {
      state.phase = "rally";
      state.count = 0;
      state.dust = [];
      fall = null;
      cooldown = 0;
      ball.x = man.x + REACH;
      ball.height = ARMS;
      man.pose = "set";
      poseLeft = 0.2;
      launch({ lift: 1, pace: 1, drift: 14 });
    },
    tap() {
      if (state.phase !== "rally" || armed || cooldown > 0) return;
      const left = timeLeft();
      if (left > early()) {
        cooldown = COOLDOWN;
        man.pose = "set";
        man.hop = 1;
        poseLeft = 0.2;
        onEarly();
        return;
      }
      const kind = left > 0.12 ? "set" : left > -0.04 ? "bump" : "dig";
      if (ball.height <= HITS[kind].height) strike(kind);
      else armed = kind;
    },
    step(dt) {
      state.time += dt;
      cooldown -= dt;
      moveMan(dt);
      moveBall(dt);
      for (const speck of state.dust) {
        speck.vy -= 220 * dt;
        speck.x += speck.vx * dt;
        speck.height = Math.max(0, speck.height + speck.vy * dt);
        speck.life -= dt;
      }
      state.dust = state.dust.filter((speck) => speck.life > 0);
    },
  };
}
