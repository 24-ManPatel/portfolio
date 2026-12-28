/* App Success Analyzer's "dynamic model selection": the best model that is switched on gives the answer. */
import { useEffect, useState } from "react";
import { Icon, useApp, useReducedMotion } from "../../ui/kit.jsx";
import { Console } from "./Console.jsx";

const FILL = 420; // one bar

export function ModelsDemo({ models }) {
  const { sfx } = useApp();
  const reduced = useReducedMotion();
  const [off, setOff] = useState([]);
  const [filled, setFilled] = useState(0); // bars filled so far; past the last one, the winner shows
  const [running, setRunning] = useState(false);

  const on = models.filter((model) => !off.includes(model.name));
  const best = on.reduce((top, model) => (!top || model.accuracy > top.accuracy ? model : top), null);
  const done = filled > models.length;
  const winner = done ? best : null;

  useEffect(() => {
    if (!running) return undefined;
    if (done) { setRunning(false); sfx("win"); return undefined; }
    const timer = setTimeout(() => setFilled(filled + 1), filled ? FILL : 60);
    return () => clearTimeout(timer);
  }, [running, filled]);

  const run = () => {
    if (!on.length) { sfx("miss"); return; }
    sfx("select");
    if (reduced) { setFilled(models.length + 1); return; }
    setFilled(0);
    setRunning(true);
  };
  const flip = (name) => {
    sfx("move");
    setOff(off.includes(name) ? off.filter((other) => other !== name) : [...off, name]);
  };

  let verdict = "Three trained models, one answer. Run them to see which one gets picked.";
  if (!on.length) verdict = "Every model is off, so there is nobody to ask. Switch one back on.";
  else if (running) verdict = "Comparing accuracy...";
  else if (winner) {
    const silent = models.filter((model) => model.accuracy > winner.accuracy).map((model) => model.name);
    verdict = silent.length
      ? `${silent.join(" and ")} ${silent.length > 1 ? "are" : "is"} off, so ${winner.name} takes over at ${winner.accuracy}%.`
      : `${winner.name} is picked at ${winner.accuracy}%. Now switch it off.`;
  }

  return (
    <Console shell="amber" label="App Success Analyzer model selection" className="projects-mixer" controls={
      <button type="button" className="btn projects-run" onClick={run}>{done ? "Run them again" : "Run the models"}</button>
    }>
      <div className="projects-mixer-face">
        <div className="projects-screen">
          <div className="projects-bar"><span>Accuracy, 0–100%</span></div>
          <ul className="projects-models">
            {models.map((model, i) => {
              const muted = off.includes(model.name);
              const picked = winner === model;
              return (
                <li key={model.name} className={`projects-model${muted ? " projects-model--off" : ""}${picked ? " projects-model--picked" : ""}`}>
                  <p>
                    {picked && <Icon name="cursor" size={12} />}
                    <span>{model.name}</span>
                    {picked && <span className="sr-only">picked, </span>}
                    <b>{model.accuracy}%</b>
                  </p>
                  <div className="projects-track">
                    <i style={{ width: `${model.accuracy}%` }} className={filled > i ? "projects-fill projects-fill--full" : "projects-fill"} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="projects-status" role="status">{verdict}</p>
        </div>
        <div className="projects-switches">
          {models.map((model) => {
            const active = !off.includes(model.name);
            return (
              <button key={model.name} type="button" role="switch" aria-checked={active} aria-label={model.name}
                className="projects-switch" onClick={() => flip(model.name)}>
                <i /><span aria-hidden="true">{active ? "On" : "Off"}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Console>
  );
}
