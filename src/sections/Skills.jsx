import "../styles/skills.css";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DATA, Icon, Logo, SectionHead, skillNamed, useApp, useMedia, useReducedMotion, usedIn } from "../ui/kit.jsx";
import { LOGOS } from "../ui/logos.js";

/* Lets "Jupyter/Colab" wrap after the slash. */
const breakable = (name) => name.replace("/", "/\u200b");
const PLACE_ICON = { work: "work", projects: "projects" };
const SECTION_NAME = { work: "Work", projects: "Projects" };

/* ==========================================================================
   The six cards
   ========================================================================== */

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, share) => {
  const to = channels(b);
  return `#${channels(a).map((c, i) => Math.round(c + (to[i] - c) * share).toString(16).padStart(2, "0")).join("")}`;
};
/* Every colour on a card comes from its logo. */
function shadesOf(color) {
  return {
    night: mix(color, "#0d0b10", 0.72), deep: mix(color, "#0d0b10", 0.48), dark: mix(color, "#0d0b10", 0.22),
    base: color, light: mix(color, "#fff8e6", 0.32), pale: mix(color, "#fff8e6", 0.6), glow: mix(color, "#fff8e6", 0.84),
  };
}

const ART_W = 96;
const ART_H = 72;
/* One backdrop per card, painted in 4px cells. The middle third sits behind the logo. */
const BACKDROPS = {
  // Backend: a server room, lights on
  Django(put, c) {
    put(c.night, 0, 0, ART_W, ART_H);
    for (let i = 0; i < 6; i++) {
      const x = i * 16 + 1;
      put(c.dark, x, 6, 14, 54); put(c.base, x, 6, 14, 1); put(c.base, x, 6, 1, 54);
      for (let y = 9; y < 58; y += 6) {
        put(c.night, x + 2, y, 10, 4);
        put(c.deep, x + 3, y + 1, 5, 1); put(c.deep, x + 3, y + 3, 5, 1);
        put((i * 7 + y) % 5 < 2 ? "#ffd166" : c.pale, x + 9, y + 1, 1, 1);
        put((i * 3 + y) % 4 ? c.light : c.deep, x + 11, y + 1, 1, 1);
      }
    }
    put(c.deep, 0, 60, ART_W, 12);
    for (let x = 0; x < ART_W; x += 8) put(c.dark, x, 62 + (x % 16) / 4, 6, 1);
  },
  // Language: a coat of scales, a few of them yellow
  Python(put, c) {
    for (let y = 0; y < ART_H; y++) for (let x = 0; x < ART_W; x++) {
      const u = x + y + 4;
      const v = x - y + ART_H;
      const col = Math.floor(u / 12);
      const row = Math.floor(v / 12);
      const sun = (col * 2 + row * 5) % 13 === 0;
      const [lit, face, seam] = sun ? ["#ffe58a", "#ffd43b", "#c9961c"] : [c.light, (col + row) % 2 ? c.base : c.dark, c.deep];
      put(u % 12 === 0 || v % 12 === 11 ? lit : u % 12 === 11 || v % 12 === 0 ? seam : face, x, y, 1, 1);
    }
  },
  // E-commerce: a stocked shop under an awning
  "Shopify APIs"(put, c) {
    put(c.glow, 0, 0, ART_W, ART_H);
    for (let y = 18; y < 60; y += 15) {
      for (let i = 0; i < 12; i++) {
        const tall = [9, 6, 8, 5, 10, 7][(i * 5 + y) % 6];
        const tone = [c.light, c.base, "#f0b84a", c.dark, c.pale, "#d9694a"][(i * 7 + y) % 6];
        put(tone, i * 8 + 1, y + 13 - tall, 6, tall);
        put(c.glow, i * 8 + 2, y + 15 - tall, 2, 2);
      }
      put(c.deep, 0, y + 13, ART_W, 2);
    }
    for (let i = 0; i < 12; i++) {
      const tone = i % 2 ? "#fff8e6" : c.base;
      put(tone, i * 8, 0, 8, 17); put(tone, i * 8 + 1, 17, 6, 1); put(tone, i * 8 + 2, 18, 4, 1);
      put(i % 2 ? c.pale : c.dark, i * 8, 12, 8, 2);
    }
    put(c.dark, 0, 63, ART_W, 9); put(c.light, 0, 63, ART_W, 1);
    put(c.deep, 42, 28, 12, 20); // a plain wall behind the cut-out letter in the logo
  },
  // Frontend: rings turning around a core
  React(put, c) {
    put(c.night, 0, 0, ART_W, ART_H);
    for (let i = 0; i < 70; i++) put(i % 5 ? c.dark : c.pale, (i * 37) % ART_W, (i * 23 + (i % 7) * 5) % ART_H, 1, 1);
    [[44, 15, c.dark], [36, 28, c.base], [22, 34, c.dark]].forEach(([rx, ry, tone]) => {
      for (let a = 0; a < 360; a += 1) {
        const x = Math.round(48 + rx * Math.cos((a * Math.PI) / 180));
        const y = Math.round(36 + ry * Math.sin((a * Math.PI) / 180));
        put(tone, x, y, 1, 1);
      }
    });
    [[19, 24, 4, "#ff8f5c"], [78, 48, 5, c.light], [72, 20, 2, "#ffd166"], [23, 53, 2, c.pale]].forEach(([x, y, r, tone]) => {
      for (let j = -r; j <= r; j++) {
        const w = Math.round(Math.sqrt((r + 0.4) ** 2 - j * j));
        put(tone, x - w, y + j, 2 * w + 1, 1);
        if (j > 0) put(c.dark, x + w - 1, y + j, 2, 1);
      }
    });
  },
  // Cloud: above the weather at sunset
  AWS(put, c) {
    [[c.night, 0], [c.deep, 14], [c.dark, 24], [c.base, 34], [mix(c.base, "#ffb347", 0.6), 44]].forEach(([tone, y], i) => {
      put(tone, 0, y, ART_W, ART_H - y);
      if (i) for (let x = 0; x < ART_W; x += 4) put(tone, x, y - 2, 2, 1);
    });
    for (let j = -17; j <= 17; j++) {
      const w = Math.round(Math.sqrt(17.4 ** 2 - j * j));
      if (j < 5 || j % 3) put("#ffd166", 48 - w, 34 + j, 2 * w + 1, 1);
    }
    [[12, 16], [22, 19], [75, 15], [83, 20], [30, 16], [66, 18]].forEach(([x, y]) => put("#ffe9b8", x, y, 1, 1));
    const cloud = (x, y, w, tone, shade) => {
      put(tone, x + 5, y, w - 16, 3); put(tone, x + w - 13, y + 1, 7, 2);
      put(tone, x + 2, y + 3, w - 5, 3); put(tone, x, y + 6, w, 3); put(shade, x + 1, y + 8, w - 2, 1);
    };
    cloud(2, 25, 27, c.light, c.base); cloud(69, 21, 25, c.light, c.base);
    cloud(-4, 47, 38, "#fff8e6", c.pale); cloud(62, 43, 38, "#fff8e6", c.pale); cloud(30, 57, 40, "#fff8e6", c.pale);
  },
  // Database: records pressed like leaves, row upon row
  MongoDB(put, c) {
    put(c.deep, 0, 0, ART_W, ART_H);
    const half = [1, 2, 3, 4, 5, 5, 6, 6, 6, 5, 5, 4, 3, 2, 1];
    for (let row = -1; row < 5; row++) for (let i = -1; i < 7; i++) {
      const x = i * 16 + (row % 2 ? 8 : 0) + 8;
      const y = row * 17 + 1;
      half.forEach((w, k) => {
        put((i + row) % 3 ? c.base : c.dark, x - w, y + k, w, 1);
        put((i + row) % 3 ? c.light : c.base, x, y + k, w, 1);
        if (k % 3 === 1 && w > 2) { put(c.deep, x - w + 1, y + k, w - 1, 1); put(c.base, x + 1, y + k, w - 2, 1); }
      });
      put(c.pale, x, y + 1, 1, 17);
    }
  },
};

function Backdrop({ tool, shades }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const ctx = ref.current.getContext("2d");
    BACKDROPS[tool]?.((color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }, shades);
  }, [tool, shades]);
  return <canvas ref={ref} width={ART_W} height={ART_H} className="pixel skills-backdrop" aria-hidden="true" />;
}

/* The foil is a staircase of colour that slides over the card, under the words.
   `at` is how far along the diagonal it is, in 4px cells. */
const FOIL_W = 100;
const FOIL_H = 140;
const FOIL = ["#ff9ecb", "#ffc98a", "#fff3a0", "#b4f5b0", "#9be8ff", "#c5b2ff"];
const BAND = 5;
function paintFoil(canvas, at) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, FOIL_W, FOIL_H);
  if (at === null) return;
  FOIL.forEach((color, i) => {
    ctx.fillStyle = color;
    for (let y = 0; y < FOIL_H; y++) {
      const x = at - y + (i - FOIL.length / 2) * BAND;
      // every other cell at the seam, so the bands knit together instead of blending
      ctx.fillRect(x + (y % 2), y, BAND, 1);
    }
  });
}

const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

const Hint = () => <span className="skills-hint" aria-hidden="true"><Icon name="flip" size={24} />Flip</span>;

function Card({ card }) {
  const { sfx } = useApp();
  const reduced = useReducedMotion();
  const skill = skillNamed(card.tool);
  const color = LOGOS[skill?.logo]?.color || "#84390f";
  const shades = useMemo(() => shadesOf(color), [color]);
  const places = usedIn(card.tool);
  const sections = [...new Set(places.map((place) => place.section))];

  const [flipped, setFlipped] = useState(false);
  const busy = useRef(false);
  const touched = useRef(false);
  const body = useRef(null);
  const turner = useRef(null);
  const foil = useRef(null);
  const foilAt = useRef(null);

  const showFoil = (at) => {
    if (at === foilAt.current || !foil.current) return;
    foilAt.current = at;
    paintFoil(foil.current, at);
  };

  const flip = async () => {
    if (busy.current) return;
    busy.current = true;
    sfx("select");
    if (reduced) setFlipped(!flipped);
    else {
      // Squash to an edge, swap sides, unfold. Nothing is ever mirrored.
      const turn = (from, to) => turner.current.animate(
        [{ transform: `scaleX(${from})` }, { transform: `scaleX(${to})` }],
        { duration: 110, easing: "steps(4)", fill: "forwards" },
      );
      const close = turn(1, 0.04);
      await close.finished;
      setFlipped(!flipped);
      const open = turn(0.04, 1);
      await open.finished;
      close.cancel(); open.cancel();
      if (touched.current) {
        for (let at = -10; at < 160 && turner.current; at += 14) { showFoil(at); await wait(32); }
        showFoil(null);
      }
    }
    busy.current = false;
  };

  /* Mouse only. The card leans by whole pixels, so the lettering stays sharp. */
  const lean = (event) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    body.current.style.setProperty("--lean-x", Math.round((x - 0.5) * 4));
    body.current.style.setProperty("--lean-y", Math.round((y - 0.5) * 4));
    if (!flipped) showFoil(Math.round(((x * box.width + y * box.height) / 4) / 4) * 4);
  };
  const settle = () => {
    body.current.style.removeProperty("--lean-x");
    body.current.style.removeProperty("--lean-y");
    if (!busy.current) showFoil(null);
  };

  return (
    <li className="skills-card" onPointerMove={lean} onPointerLeave={settle}
      onPointerDown={(event) => { touched.current = event.pointerType === "touch"; }}
      style={{ "--c-edge": shades.night, "--c-deep": shades.deep, "--c-plate": shades.pale, "--c-lit": shades.glow, "--c-shade": shades.light }}>
      <div className="skills-card-body" ref={body}>
        <div className="skills-card-turn" ref={turner}>
          <div className="skills-foil" aria-hidden="true"><canvas ref={foil} width={FOIL_W} height={FOIL_H} className="pixel" /></div>
          <button type="button" className="skills-flip" aria-pressed={flipped} onClick={flip}>
            <span className="sr-only">Flip the {card.tool} card</span>
          </button>
          <div className="skills-face" data-hidden={flipped || undefined}>
            <h3>{card.tool}</h3>
            <p className="skills-job">{card.job}<Hint /></p>
            <div className="skills-art">
              <Backdrop tool={card.tool} shades={shades} />
              <Logo name={skill?.logo} label={card.tool} size={128} color="#fff8e6" />
            </div>
            <p className="skills-label">Used in</p>
            <ul className="skills-used">
              {places.map((place) => (
                <li key={place.label}><Icon name={PLACE_ICON[place.section]} size={12} />{place.label}</li>
              ))}
            </ul>
          </div>
          <div className="skills-face skills-face--back" data-hidden={!flipped || undefined}>
            <h3><Logo name={skill?.logo} label={card.tool} size={32} />{card.tool}</h3>
            <p className="skills-label">What I’ve done with it</p>
            <ul className="skills-moves">
              {card.moves.map((move) => <li key={move}>{move}</li>)}
            </ul>
            <div className="skills-foot">
              <div className="skills-jumps">
                {sections.map((section) => (
                  <a key={section} href={`#${section}`}><Icon name={PLACE_ICON[section]} size={24} />See {SECTION_NAME[section]}</a>
                ))}
              </div>
              <Hint />
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

/* A grid when there is room. On a phone, a row to swipe, with the six logos as its tabs. */
function Team() {
  const { sfx } = useApp();
  const reduced = useReducedMotion();
  const row = useRef(null);
  const [current, setCurrent] = useState(0);
  const cards = () => [...row.current.children];
  const track = () => {
    const middle = row.current.scrollLeft + row.current.clientWidth / 2;
    const gaps = cards().map((card) => Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle));
    setCurrent(gaps.indexOf(Math.min(...gaps)));
  };
  const show = (index) => {
    const card = cards()[index];
    row.current.scrollTo({
      left: card.offsetLeft - (row.current.clientWidth - card.offsetWidth) / 2,
      behavior: reduced ? "instant" : "smooth",
    });
  };
  /* Tabbing onto a card that is half off the edge brings it to the middle. */
  const follow = (event) => {
    if (event.target.matches(":focus-visible")) show(cards().findIndex((card) => card.contains(event.target)));
  };
  return (
    <div className="skills-team">
      <ul className="skills-cards" ref={row} onScroll={track} onFocus={follow}>
        {DATA.party.map((card) => <Card key={card.tool} card={card} />)}
      </ul>
      <div className="skills-pager" role="group" aria-label="Jump to a card">
        {DATA.party.map((card, i) => (
          <button key={card.tool} type="button" aria-current={i === current || undefined} onClick={() => { sfx("move"); show(i); }}>
            <Logo name={skillNamed(card.tool)?.logo} label={card.tool} size={32} />
            <span className="sr-only">{card.tool}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   The index
   ========================================================================== */

const INDEX = DATA.skills.map((skill) => {
  const places = usedIn(skill.name);
  const group = DATA.skillGroups.find((item) => item.id === skill.group);
  return {
    ...skill, places, groupName: group.name,
    about: [group.name, skill.cert && `certified ${skill.cert}`, skill.note, ...places.map((place) => place.label)].join(" ").toLowerCase(),
  };
});
const FILTERS = [
  { id: "all", name: "All", count: INDEX.length },
  ...DATA.skillGroups.map((group) => ({ ...group, count: INDEX.filter((skill) => skill.group === group.id).length })),
];

/* Best match first: the exact name, then names that start with it, contain it, then everything else about the skill. */
function find(query, group) {
  const pool = INDEX.filter((skill) => group === "all" || skill.group === group);
  const q = query.trim().toLowerCase();
  if (!q) return pool;
  const rank = (skill) => {
    const name = skill.name.toLowerCase();
    if (name === q) return 0;
    if (name.startsWith(q)) return 1;
    if (name.includes(q)) return 2;
    return q.length > 1 && skill.about.includes(q) ? 3 : 9;
  };
  return pool.map((skill) => [rank(skill), skill]).filter(([r]) => r < 9).sort((a, b) => a[0] - b[0]).map(([, skill]) => skill);
}

function Entry({ skill, onClose }) {
  const empty = !skill.places.length && !skill.cert && !skill.note;
  return (
    <div className="skills-entry on-dark">
      <div className="skills-entry-head">
        <span className="skills-entry-logo"><Logo name={skill.logo} label={skill.name} size={64} /></span>
        <div>
          <h4>{breakable(skill.name)}</h4>
          <p>{skill.groupName}</p>
        </div>
        {onClose && (
          <button type="button" className="skills-close" onClick={onClose}><Icon name="close" title={`Close ${skill.name}`} /></button>
        )}
      </div>
      {skill.places.length > 0 && (
        <div>
          <p className="skills-label">Where I used it</p>
          <ul className="skills-places">
            {skill.places.map((place) => (
              <li key={place.label}><a href={`#${place.section}`}><Icon name={PLACE_ICON[place.section]} />{place.label}</a></li>
            ))}
          </ul>
        </div>
      )}
      {skill.note && <p className="skills-entry-text">{skill.note}.</p>}
      {skill.cert && (
        <div>
          <p className="skills-label">Certificates</p>
          <ul className="skills-certs">{skill.cert.split("), ").map((cert, i, all) => <li key={cert}>{cert}{i < all.length - 1 && ")"}</li>)}</ul>
        </div>
      )}
      {empty && <p className="skills-entry-text">Part of my toolkit.</p>}
    </div>
  );
}

function Index() {
  const { sfx } = useApp();
  const wide = useMedia("(min-width: 860px)");
  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [picked, setPicked] = useState(null);
  const grid = useRef(null);
  const input = useRef(null);
  const anchor = useRef(null);

  const results = useMemo(() => find(query, group), [query, group]);
  // Beside the grid there is always an entry. Inside the grid, only the one you opened.
  const pickedHere = results.find((skill) => skill.name === picked);
  const shown = pickedHere || (wide && results[0]) || null;

  const pick = (skill, tile) => {
    sfx("select");
    anchor.current = { tile, top: tile.getBoundingClientRect().top };
    setPicked(!wide && picked === skill.name ? null : skill.name);
  };
  const close = () => {
    const tile = grid.current.querySelector("[aria-expanded='true']");
    sfx("back");
    setPicked(null);
    tile?.focus({ preventScroll: true });
  };

  /* An entry closing higher up would drag the tapped tile away from the finger, so hold it still,
     then bring the new entry fully into view if it is not. */
  useLayoutEffect(() => {
    const held = anchor.current;
    anchor.current = null;
    if (!held || wide) return;
    window.scrollBy({ top: held.tile.getBoundingClientRect().top - held.top, behavior: "instant" });
    grid.current.querySelector(".skills-entry")?.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
  }, [picked]);

  const reset = () => { setQuery(""); setGroup("all"); input.current.focus({ preventScroll: true }); };

  return (
    <div className="skills-dex">
      <div className="skills-dex-top on-dark">
        <span className="skills-lens" aria-hidden="true" />
        <h3>The full index</h3>
        <p role="status">{results.length < INDEX.length && `${results.length} of `}{INDEX.length}<span className={results.length < INDEX.length ? "sr-only" : undefined}> skills</span></p>
      </div>
      <div className="skills-dex-tools">
        <div className="skills-search">
          <Icon name="search" />
          <input ref={input} type="text" value={query} aria-label="Search the skills" placeholder="Try React or CNN"
            autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="search"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Escape") setQuery(""); }} />
          {query && (
            <button type="button" onClick={() => { setQuery(""); input.current.focus({ preventScroll: true }); }}>
              <Icon name="close" title="Clear the search" />
            </button>
          )}
        </div>
        <div className="skills-filters" role="group" aria-label="Filter by group">
          {FILTERS.map((item) => (
            <button key={item.id} type="button" aria-pressed={group === item.id}
              onClick={() => { sfx("move"); setGroup(item.id); }}>
              {item.name} <span>{item.count}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="skills-dex-body">
        <div className="skills-dex-list">
          {results.length > 0 ? (
            <>
              <ul className="skills-grid" ref={grid}
                onKeyDown={(event) => { if (event.key === "Escape" && !wide && shown) close(); }}>
                {results.map((skill) => {
                  const open = shown?.name === skill.name;
                  return [
                    <li key={skill.name}>
                      <button type="button" className="skills-tile" data-open={open || undefined}
                        aria-pressed={wide ? open : undefined} aria-expanded={wide ? undefined : open}
                        onClick={(event) => pick(skill, event.currentTarget)}>
                        <Logo name={skill.logo} label={skill.name} size={32} />
                        <span>{breakable(skill.name)}</span>
                        {skill.places.length > 0 && <Icon name="star" size={12} title="used on this page" />}
                      </button>
                    </li>,
                    open && !wide && (
                      <li key={`${skill.name}-entry`} className="skills-inline"><Entry skill={skill} onClose={close} /></li>
                    ),
                  ];
                })}
              </ul>
              <p className="skills-legend"><Icon name="star" size={12} /> Used in a job or project on this page</p>
            </>
          ) : (
            <div className="skills-empty">
              <Icon name="search" size={48} />
              <p>Nothing in the index matches “{query.trim()}”{group !== "all" && ` under ${FILTERS.find((item) => item.id === group).name}`}.</p>
              <button type="button" className="btn btn--small" onClick={reset}>Show all {INDEX.length}</button>
            </div>
          )}
        </div>
        {wide && (
          <div className="skills-screen" aria-live="polite">
            {shown ? <Entry key={shown.name} skill={shown} /> : <div className="skills-entry"><p className="skills-entry-text">Nothing selected.</p></div>}
          </div>
        )}
      </div>
    </div>
  );
}

export function Skills() {
  return (
    <section id="skills" className="section">
      <div className="wrap">
        <SectionHead title="Skills">Six tools from my jobs and projects, then everything else, including machine learning and neural networks. Flip a card to see what I’ve done with it.</SectionHead>
        <Team />
        <Index />
      </div>
    </section>
  );
}
