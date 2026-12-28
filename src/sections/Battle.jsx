import "../styles/battle.css";
import { useEffect, useRef } from "react";
import { DATA, Icon, SectionHead, useApp, useTyper } from "../ui/kit.jsx";
import { Scene, ToolLogo } from "./battle/Scene.jsx";
import { FOES, useBattle } from "./battle/useBattle.js";

const { rounds, finale } = DATA.battle;
const READY = "Four problems are waiting. For each one, pick the tool you think I used. You can’t lose, so guess freely.";
const resultLine = (move) => `${move.tool}: ${move.line}`;

/* Every line the box will ever hold. They sit in it invisibly so its height never changes. */
const ALL_LINES = [READY, finale.intro, ...rounds.flatMap((round) => [round.intro, ...round.moves.map(resultLine)])];

function lineFor({ phase, foe, move }) {
  if (phase === "start") return READY;
  if (move) return resultLine(move);
  return foe.intro;
}

/* Remounted for each new line. Untyped words keep their place, so nothing reflows mid-sentence. */
function TypedLine({ text, skip }) {
  const { shown, finish } = useTyper(text, Math.min(18, 700 / text.length));
  skip.current = finish;
  return <span>{shown}<span className="battle-untyped">{text.slice(shown.length)}</span></span>;
}

function TextBox({ text, skip }) {
  return (
    <div className="battle-text" onClick={() => skip.current()}>
      <p className="sr-only" role="status">{text}</p>
      <div aria-hidden="true">
        {ALL_LINES.map((line) => <span key={line} className="battle-ghost">{line}</span>)}
        <TypedLine key={text} text={text} skip={skip} />
      </div>
    </div>
  );
}

const STEP = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 };

/* Four buttons in a square. Tab reaches each one, and the arrow keys move between them. */
function Square({ label, children }) {
  const { sfx } = useApp();
  const ref = useRef(null);
  const onKeyDown = (event) => {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const items = [...ref.current.children];
    const at = items.indexOf(document.activeElement);
    const sideways = Math.abs(step) === 1;
    const to = at + step;
    if (at < 0 || !items[to] || (sideways && Math.floor(to / 2) !== Math.floor(at / 2))) return;
    items[to].focus({ preventScroll: true });
    sfx("move");
  };
  return <div className="battle-actions" role="group" aria-label={label} ref={ref} onKeyDown={onKeyDown}>{children}</div>;
}

function Actions({ battle }) {
  const { phase, round, move, tried, tooSoon } = battle;
  const { openResume } = useApp();
  const guard = (event) => { if (tooSoon()) event.preventDefault(); };

  if (phase === "start") {
    return (
      <div className="battle-actions">
        <button type="button" className="btn btn--amber battle-wide" onClick={battle.begin}>
          <Icon name="battle" /> Start the battle
        </button>
      </div>
    );
  }
  if (phase === "won") {
    return (
      <div className="battle-actions">
        <button type="button" className="btn btn--amber battle-wide" data-first onClick={battle.next}>
          Next <Icon name="cursor" size={12} />
        </button>
        <a className="btn btn--paper battle-wide" href={`#${move.proof}`} onClick={guard}>See the proof</a>
      </div>
    );
  }
  if (phase === "finale") {
    return (
      <Square label="Choose what’s next">
        <button type="button" className="btn btn--amber battle-move" data-first onClick={() => { if (!tooSoon()) openResume(); }}>
          <Icon name="copy" /> Read résumé
        </button>
        <a className="btn btn--paper battle-move" href={`mailto:${DATA.profile.email}`} onClick={guard}><Icon name="mail" /> Email Man</a>
        <a className="btn btn--paper battle-move" href="#work" onClick={guard}><Icon name="work" /> See experience</a>
        <button type="button" className="btn btn--paper battle-move" onClick={battle.begin}><Icon name="flip" /> Battle again</button>
      </Square>
    );
  }
  return (
    <Square label="Pick a tool">
      {rounds[round].moves.map((choice, i) => {
        const used = tried.includes(choice.tool);
        return (
          <button key={`${round}-${choice.tool}`} type="button" className="btn btn--paper battle-move"
            data-first={i === 0 || undefined} aria-disabled={used || undefined} onClick={() => battle.pick(choice)}>
            <ToolLogo tool={choice.tool} size={32} />
            <span>{choice.tool.replace("/", "/\u200b")}{used && <span className="sr-only"> (tried)</span>}</span>
          </button>
        );
      })}
    </Square>
  );
}

export function Battle() {
  const battle = useBattle();
  const { phase, round, step } = battle;
  const console_ = useRef(null);
  const skip = useRef(() => {});

  /* The pressed button is gone after each step, so hand focus to the next sensible one. */
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    const next = console_.current.querySelector(phase === "start" ? ".battle-wide" : "[data-first]");
    next?.focus({ preventScroll: true });
  }, [step]);

  /* On phones the moves can start out behind the tab bar. Does nothing when it all fits already. */
  const fighting = phase !== "start";
  useEffect(() => {
    if (fighting) console_.current.scrollIntoView({ block: "nearest" });
  }, [fighting]);

  const status = phase === "start" ? "Ready when you are" : phase === "finale" ? "One more" : `Foe ${round + 1} of ${FOES}`;
  return (
    <section id="battle" className="section section--dark">
      <div className="wrap">
        <SectionHead title="Tech battle">Real problems from my work and projects. Pick the tool that solved each one.</SectionHead>
        <div className="battle-console on-dark" ref={console_}>
          <div className="battle-bar">
            <span>{status}</span>
            {phase !== "start" && (
              <>
                <button type="button" onClick={battle.begin}><Icon name="flip" /> Restart</button>
                <button type="button" onClick={battle.leave}><Icon name="close" /> Leave</button>
              </>
            )}
          </div>
          <Scene battle={battle} onSkip={() => skip.current()} />
          <div className="battle-deck">
            <TextBox text={lineFor(battle)} skip={skip} />
            <Actions battle={battle} />
          </div>
        </div>
      </div>
    </section>
  );
}
