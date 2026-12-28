/* What happens on the handheld's screen. All movement is in battle.css, keyed off data-phase. */
import { useEffect, useRef } from "react";
import { DATA, Icon, Logo, skillNamed, useOnScreen } from "../../ui/kit.jsx";
import { TRAINER_H, TRAINER_W, drawTrainer } from "../../ui/sprite.jsx";
import { FOES } from "./useBattle.js";
import { Foe } from "./foes.jsx";

export function ToolLogo({ tool, size }) {
  return <Logo name={skillNamed(tool)?.logo} label={tool} size={size} />;
}

function ManFromBehind() {
  const ref = useRef(null);
  useEffect(() => { drawTrainer(ref.current.getContext("2d"), { dir: "up" }); }, []);
  return <canvas ref={ref} width={TRAINER_W} height={TRAINER_H} aria-hidden="true" className="pixel battle-man" />;
}

/* A flat oval island, one row of pixels at a time. */
function Platform({ width = 48, height = 10 }) {
  const rows = Array.from({ length: height }, (_, y) => {
    const t = (y + 0.5 - height / 2) / (height / 2);
    return Math.round((width / 2) * Math.sqrt(1 - t * t)) * 2;
  });
  return (
    <svg className="battle-platform" viewBox={`0 0 ${width} ${height + 2}`} shapeRendering="crispEdges" aria-hidden="true">
      {rows.map((w, y) => <rect key={`e${y}`} className="battle-platform-edge" x={(width - w) / 2} y={y + 2} width={w} height="1" />)}
      {rows.map((w, y) => <rect key={`t${y}`} className="battle-platform-top" x={(width - w) / 2} y={y} width={w} height="1" />)}
      {rows.slice(2, -3).map((w, y) => <rect key={`l${y}`} className="battle-platform-lit" x={(width - w) / 2 + 5} y={y + 2} width={w - 14} height="1" />)}
    </svg>
  );
}

/* A line of trees along the horizon. Heights are typed, not random, so they never change. */
const TREES = [5, 8, 6, 10, 7, 5, 9, 6, 11, 8, 5, 7, 10, 6, 8, 5, 9, 7, 6, 10, 5, 8, 11, 6, 7, 9, 5, 8, 6, 10, 7, 5, 9, 6, 8, 11, 5, 7, 10, 6];
function Treeline() {
  return (
    <svg className="battle-trees" viewBox="0 0 320 16" shapeRendering="crispEdges" aria-hidden="true">
      {TREES.map((h, i) => {
        const x = i * 8;
        return (
          <g key={i}>
            <rect className="battle-tree" x={x} y={16 - h} width="8" height={h} />
            <rect className="battle-tree" x={x + 1} y={15 - h} width="6" height="1" />
            <rect className="battle-tree-lit" x={x + 1} y={16 - h} width="3" height="1" />
            <rect className="battle-tree-lit" x={x + 1} y={17 - h} width="1" height="2" />
          </g>
        );
      })}
    </svg>
  );
}

function FoePlate({ name, hp }) {
  return (
    <div className="battle-plate battle-plate--foe">
      <strong>{name}</strong>
      <div className="battle-hp" role="meter" aria-label={`${name} HP`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={hp}>
        <span aria-hidden="true">HP</span>
        <i><b data-low={hp < 80 || undefined} style={{ transform: `scaleX(${hp / 100})` }} /></i>
      </div>
    </div>
  );
}

function ManPlate({ cleared }) {
  return (
    <div className="battle-plate battle-plate--man">
      <strong>{DATA.profile.name.split(" ")[0].toUpperCase()}</strong>
      <span className="battle-cleared">{cleared} of {FOES} cleared</span>
      <span className="battle-pips" aria-hidden="true">
        {Array.from({ length: FOES }, (_, i) => (
          <i key={i} data-done={i < cleared || undefined}>{i < cleared && <Icon name="check" size={12} />}</i>
        ))}
      </span>
    </div>
  );
}

export function Scene({ battle, onSkip }) {
  const { phase, round, foe, move, tried, hp, cleared } = battle;
  const ref = useRef(null);
  const awake = useOnScreen(ref);
  // After a wrong tool the foe gloats; before any tool it is just standing there.
  const mood = phase === "menu" ? (tried.length ? "smug" : "enter") : phase;

  return (
    <div className="battle-scene" ref={ref} data-mood={mood} data-best={move?.best || undefined}
      data-asleep={!awake || undefined} onClick={onSkip}>
      <Treeline />
      {phase === "start" ? (
        <div className="battle-lineup">
          {DATA.battle.rounds.map((item) => <Foe key={item.foe} name={item.foe} />)}
        </div>
      ) : (
        <>
          <div className="battle-spot battle-spot--foe">
            <Platform />
            <div className="battle-foe-window">
              <div className="battle-foe-slide" key={round}>
                <div className="battle-foe-act" key={tried.length}>
                  <Foe name={foe.foe} className="battle-foe" />
                </div>
              </div>
            </div>
            {phase === "won" && (
              <div className="battle-flag">
                <ToolLogo tool={move.tool} size={64} />
                <Icon name="star" size={24} /><Icon name="star" size={24} />
              </div>
            )}
          </div>
          {(phase === "attack" || phase === "menu") && move && (
            <div className="battle-shot" key={move.tool}><ToolLogo tool={move.tool} size={64} /></div>
          )}
          <FoePlate name={foe.foe} hp={hp} />
          <ManPlate cleared={cleared} />
        </>
      )}
      <div className="battle-spot battle-spot--man">
        <Platform />
        <ManFromBehind />
      </div>
    </div>
  );
}
