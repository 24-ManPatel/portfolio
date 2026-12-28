import "../styles/town.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DATA, Icon, Logo, skillNamed, useApp, useMedia, useOnScreen, useReducedMotion } from "../ui/kit.jsx";
import { TextBox } from "./town/TextBox.jsx";
import { createTown } from "./town/engine.js";
import { PLAZA } from "./town/map.js";

const { profile, town } = DATA;
const WASD = { w: "up", a: "left", s: "down", d: "right" };
const ARROWS = { ArrowUp: "up", ArrowLeft: "left", ArrowDown: "down", ArrowRight: "right" };

const isNight = () => { const hour = new Date().getHours(); return hour >= 19 || hour < 6; };

/* The walk-in plays once per visit. Man stays where you left him when you open the résumé. */
let lastSpot = null;
function firstVisit() {
  try {
    const seen = sessionStorage.getItem("cd.town.seen");
    sessionStorage.setItem("cd.town.seen", "1");
    return !seen;
  } catch { return !lastSpot; }
}

function TitlePlate({ plateRef }) {
  const { go, openResume } = useApp();
  return (
    <div className="frame town-plate" ref={plateRef}>
      <h1 id="town-title">{profile.name}</h1>
      <p className="town-role">{profile.focus} {profile.role} at {profile.company}</p>
      <p className="town-place">{profile.location}</p>
      <ul className="town-stack" aria-label="Main tools">
        {profile.coreStack.map((name) => (
          <li key={name}>
            <Logo name={skillNamed(name)?.logo} label={name} size={24} grid={24} />
            {name.split(" ")[0]}<span className="town-roomy">{name.slice(name.split(" ")[0].length)}</span>
          </li>
        ))}
      </ul>
      <div className="town-actions">
        <button type="button" className="btn btn--small" onClick={openResume}>Read my résumé</button>
        <button type="button" className="btn btn--paper btn--small" onClick={() => go("contact")}>Contact me</button>
      </div>
    </div>
  );
}

/* What the text box says. `at`: a conversation node, a building's door, or out walking. */
function wordsFor(talk, touch, reduced) {
  if (talk.at === "door") {
    return { lines: [town.buildings[talk.id].line], choices: [{ label: "Go in", go: talk.id }, { label: "Keep walking", do: "walk" }] };
  }
  if (talk.at === "walking") {
    return {
      lines: [touch ? "Tap the ground or a sign and I’ll walk there." : "Steer me with the arrow keys or WASD, or click where I should go."],
      choices: [{ label: "Talk to Man", to: town.start, back: true }],
    };
  }
  const node = town.nodes[talk.id];
  if (touch && node.touchLines) return { ...node, lines: node.touchLines };
  // Lines do not run on by themselves with reduced motion, so greet and ask in one go.
  if (reduced && talk.turn === 0) return { ...node, lines: [`${node.lines[0]} ${node.lines.at(-1)}`] };
  return node;
}

export function Town() {
  const { region, go, openResume, sfx } = useApp();
  const reduced = useReducedMotion();
  const touch = useMedia("(pointer: coarse)");
  const section = useRef(null);
  const canvas = useRef(null);
  const plate = useRef(null);
  const box = useRef(null);
  const menu = useRef(null);
  const signs = useRef({});
  const engine = useRef(null);
  const focusFirst = useRef(false);
  const talking = useRef(false);
  const steering = useRef(false); // arrow keys walk even when the canvas is not focused
  const onScreen = useOnScreen(section);
  const [first] = useState(firstVisit);
  const [talk, setTalk] = useState({ at: "node", id: town.start, turn: 0 });
  const [spoken, setSpoken] = useState("");
  const say = (next) => setTalk((now) => ({ ...next, turn: now.turn + 1 }));

  /* The engine calls these long after the render that made them, so it reads the newest. */
  const events = useRef({});
  events.current = {
    arrive(key, byKeyboard) {
      sfx("select");
      const active = document.activeElement;
      focusFirst.current = !byKeyboard && (active === signs.current[key] || box.current.parentElement.contains(active));
      say({ at: "door", id: key });
    },
    leave() { setTalk((now) => (now.at === "door" ? { at: "walking", turn: now.turn + 1 } : now)); },
    bump() { sfx("bump"); },
  };

  useEffect(() => {
    const call = (name) => (...args) => events.current[name](...args);
    const running = createTown(canvas.current, {
      signs: signs.current, night: isNight(), reduced, spot: lastSpot || PLAZA, intro: first && !reduced && !lastSpot,
      on: { arrive: call("arrive"), leave: call("leave"), bump: call("bump") },
    });
    engine.current = running;
    running.talk(talking.current); // the text box starts before the town does
    return () => { lastSpot = running.spot(); running.destroy(); };
  }, [reduced]);

  useEffect(() => { engine.current.paint(region); }, [region, reduced]);

  /* Tell the engine which parts of the canvas are covered, whenever that changes. */
  const measure = () => {
    const home = section.current.getBoundingClientRect();
    const rect = (element) => {
      const r = element.getBoundingClientRect();
      return { left: r.left - home.left - 4, top: r.top - home.top - 4, right: r.right - home.left + 4, bottom: r.bottom - home.top + 4 };
    };
    const boxRect = rect(box.current), menuRect = rect(menu.current);
    const beside = menuRect.left >= boxRect.right - 8;
    engine.current.layout({
      width: home.width, height: home.height, plate: rect(plate.current), box: boxRect, menu: beside ? menuRect : null,
      widths: Object.fromEntries(Object.entries(signs.current).map(([key, element]) => [key, element.firstElementChild.offsetWidth])),
    });
  };
  useLayoutEffect(() => { if (engine.current) measure(); }, [talk]);
  useEffect(() => {
    const observer = new ResizeObserver(measure);
    for (const ref of [section, plate, box, menu]) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced, talk.turn]);

  useEffect(() => {
    const update = () => engine.current.run(onScreen && !document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, [onScreen, reduced]);

  const wander = () => {
    steering.current = true;
    if (talk.at !== "walking") say({ at: "walking" });
  };
  const stopWalking = () => {
    steering.current = false;
    focusFirst.current = section.current.contains(document.activeElement);
    say({ at: "node", id: town.start, back: true });
  };

  useEffect(() => {
    const inView = () => section.current.getBoundingClientRect().bottom > window.innerHeight * 0.45;
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest?.("input, textarea, select, [contenteditable]") || !inView()) return;
      const onCanvas = document.activeElement === canvas.current;
      if (event.key === "Escape" && (steering.current || onCanvas)) { stopWalking(); return; }
      if (event.key === "Enter" && onCanvas && engine.current.door()) { go(engine.current.door()); return; }
      const dir = WASD[event.key.toLowerCase()] || ((onCanvas || steering.current) && ARROWS[event.key]);
      if (!dir) return;
      event.preventDefault();
      if (event.repeat) return;
      if (talk.at === "node") wander();
      engine.current.press(dir);
    };
    const onKeyUp = (event) => {
      const dir = WASD[event.key.toLowerCase()] || ARROWS[event.key];
      if (dir) engine.current.release(dir);
    };
    const letGo = () => engine.current.releaseAll();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", letGo);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", letGo);
    };
  }, [talk]);

  const choose = (choice) => {
    sfx(choice.label === "Back" ? "back" : "select");
    if (choice.go) go(choice.go);
    else if (choice.do === "resume") openResume();
    else if (choice.do === "walk") { wander(); canvas.current.focus({ preventScroll: true }); }
    else {
      steering.current = false;
      focusFirst.current = true;
      say({ at: "node", id: choice.to, back: choice.to === town.start });
    }
  };
  const visit = (key) => { sfx("select"); engine.current.visit(key); };
  const point = (event) => {
    const corner = canvas.current.getBoundingClientRect();
    return [event.clientX - corner.left, event.clientY - corner.top];
  };

  const { lines, choices } = wordsFor(talk, touch, reduced);
  const greeting = talk.turn === 0;
  return (
    <section id="town" ref={section} aria-labelledby="town-title">
      <TitlePlate plateRef={plate} />
      <TextBox key={talk.turn} lines={lines} choices={choices} boxRef={box} menuRef={menu} focusFirst={focusFirst}
        startAt={talk.back || (greeting && !first) ? lines.length - 1 : 0}
        menuFirst={!greeting || !first || reduced} chatty={greeting && first && !reduced}
        onChoose={choose} onLine={setSpoken} onTalking={(yes) => { talking.current = yes; engine.current?.talk(yes); }} />
      {/* Lives outside the text box, which is rebuilt for each reply, so screen readers hear every line. */}
      <p className="sr-only" aria-live="polite">{spoken}</p>
      <canvas ref={canvas} className="town-map" tabIndex={0} role="application"
        aria-label="Map of the town. Arrow keys walk, Enter goes in at a door, Escape stops walking."
        onClick={(event) => { if (!engine.current.buildingAt(...point(event))) wander(); engine.current.tap(...point(event)); }}
        onPointerMove={(event) => { event.currentTarget.style.cursor = engine.current.buildingAt(...point(event)) ? "pointer" : ""; }} />
      <nav className="town-signs" aria-label="Walk to a building">
        {Object.entries(town.buildings).map(([key, building]) => (
          <button key={key} type="button" className="town-sign" data-state="hidden" ref={(element) => { signs.current[key] = element; }}
            onClick={() => visit(key)} onFocus={() => engine.current.focus(key)} onBlur={() => engine.current.focus(null)}>
            <span className="town-plank"><Icon name="cursor" size={12} />{building.sign}</span>
          </button>
        ))}
      </nav>
    </section>
  );
}
