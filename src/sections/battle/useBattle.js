/* The rules. One reducer holds the whole battle, and nobody can lose it. */
import { useCallback, useEffect, useReducer, useRef } from "react";
import { DATA, useApp, useReducedMotion } from "../../ui/kit.jsx";

const { rounds, finale } = DATA.battle;
export const FOES = rounds.length;
const CHIP = 9; // what a wrong tool knocks off, out of 100

/* phase: start -> menu <-> attack -> won -> menu (next round) -> ... -> finale */
const START = { phase: "start", round: 0, tried: [], move: null };

function reducer(state, action) {
  switch (action.type) {
    case "begin": return { ...START, phase: "menu" };
    case "leave": return START;
    case "pick":
      if (state.phase !== "menu" || state.tried.includes(action.move.tool)) return state;
      return { ...state, phase: "attack", move: action.move };
    case "land":
      if (state.phase !== "attack") return state;
      return state.move.best
        ? { ...state, phase: "won" }
        : { ...state, phase: "menu", tried: [...state.tried, state.move.tool] };
    case "next":
      if (state.phase !== "won") return state;
      return state.round + 1 < FOES
        ? { ...START, phase: "menu", round: state.round + 1 }
        : { ...START, phase: "finale", round: FOES };
    default: return state;
  }
}

/* Opening the résumé unmounts the page. This brings the visitor back to the same turn. */
let saved = START;

const TAP_GUARD = 350;

export function useBattle() {
  const { sfx } = useApp();
  const reduced = useReducedMotion();
  const [state, dispatch] = useReducer(reducer, null, () => saved);
  const { phase, round, move, tried } = state;
  const foe = rounds[round] || finale;

  useEffect(() => { saved = state; }, [state]);

  useEffect(() => {
    if (phase !== "attack") return undefined;
    const timer = setTimeout(() => {
      sfx(move.best ? "hit" : "miss");
      dispatch({ type: "land" });
    }, reduced ? 120 : 340);
    return () => clearTimeout(timer);
  }, [phase, move, reduced, sfx]);

  /* New buttons appear right where the last tap was, so they ignore a tap that comes too soon.
     Someone mashing the button has to pause before it counts again. */
  const step = `${phase === "attack" ? "menu" : phase}-${round}`;
  const since = useRef(-TAP_GUARD);
  const seen = useRef(step);
  if (seen.current !== step) { seen.current = step; since.current = performance.now(); }
  const tooSoon = useCallback(() => {
    const now = performance.now();
    if (now - since.current >= TAP_GUARD) return false;
    since.current = now;
    return true;
  }, []);

  const send = (type, sound) => {
    if (tooSoon()) return;
    if (sound) sfx(sound);
    dispatch({ type });
  };

  return {
    ...state, foe, step, tooSoon,
    cleared: phase === "won" ? round + 1 : round,
    hp: phase === "won" ? 0 : 100 - CHIP * tried.length,
    begin: () => send("begin", "select"),
    leave: () => send("leave", "back"),
    next: () => send("next", phase === "won" && round + 1 === FOES ? "win" : "select"),
    pick: (choice) => { if (!tooSoon()) dispatch({ type: "pick", move: choice }); },
  };
}
