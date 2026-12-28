import "../styles/hobbies.css";
import { DATA, SectionHead } from "../ui/kit.jsx";
import { KeepItUp } from "./hobbies/KeepItUp.jsx";

export function Hobbies() {
  const groups = DATA.hobbies.filter((group) => group.lines.length > 0);
  const star = groups.find((group) => group.lines.includes("Volleyball"));
  const rest = groups.filter((group) => group !== star);

  return (
    <section id="hobbies" className="section hobbies">
      <KeepItUp sign={star && `${star.title}: ${star.lines.join(", ")}`}>
        <SectionHead title="Hobbies">
          Away from the keyboard, I play volleyball. Help me keep this one in the air.
        </SectionHead>
      </KeepItUp>
      {rest.length > 0 && (
        <div className="hobbies-towels">
          <ul className="wrap">
            {rest.map((group) => (
              <li key={group.id} className="hobbies-towel">
                <h3>{group.title}</h3>
                <ul>{group.lines.map((line) => <li key={line}>{line}</li>)}</ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
