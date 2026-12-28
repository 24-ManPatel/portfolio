import "../styles/hobbies.css";
import { DATA, SectionHead } from "../ui/kit.jsx";
import { KeepItUp } from "./hobbies/KeepItUp.jsx";
import { Art } from "./projects/pixels.jsx";

/* 16x16 drawings, one per hobby. */
const ART = {
  cricket: [ // three stumps, a bat and a ball
    ["#d9b06a", 1, 4, 1, 11], ["#d9b06a", 4, 4, 1, 11], ["#d9b06a", 7, 4, 1, 11], ["#8a5a2b", 1, 3, 3, 1], ["#8a5a2b", 5, 3, 3, 1],
    ["#231f1c", 11, 1, 2, 4], ["#c98d45", 10, 5, 4, 10], ["#e8bd7c", 11, 5, 1, 10], ["#b3261e", 14, 12, 2, 3], ["#b3261e", 13, 13, 1, 2],
  ],
  books: [ // three on a shelf, one leaning
    ["#8a5a2b", 0, 14, 16, 2], ["#b4541f", 1, 3, 4, 11], ["#f0cd7e", 1, 5, 4, 1], ["#f0cd7e", 1, 11, 4, 1], ["#2a78a8", 5, 1, 3, 13], ["#fbf3dc", 6, 4, 1, 5],
    ["#3e5f3a", 8, 4, 4, 10], ["#d89b2c", 9, 6, 2, 2], ["#9b3a6e", 12, 6, 3, 8], ["#f6d9e2", 12, 8, 3, 1],
  ],
  travel: [ // a suitcase with stickers
    ["#231f1c", 5, 1, 6, 1], ["#231f1c", 5, 2, 1, 3], ["#231f1c", 10, 2, 1, 3], ["#8a5a2b", 1, 4, 14, 10], ["#b57a3c", 2, 5, 12, 8], ["#5f3b18", 4, 4, 1, 10], ["#5f3b18", 11, 4, 1, 10],
    ["#5aa0c8", 6, 6, 3, 3], ["#c7421e", 8, 10, 2, 2], ["#231f1c", 3, 14, 2, 1], ["#231f1c", 11, 14, 2, 1],
  ],
  games: [ // an old monitor
    ["#cfc3a0", 1, 1, 14, 10], ["#231f1c", 2, 2, 12, 8], ["#3e5f3a", 2, 8, 12, 2], ["#f0cd7e", 4, 6, 2, 2], ["#c7421e", 9, 6, 2, 2], ["#fbf3dc", 11, 3, 1, 1], ["#fbf3dc", 6, 3, 1, 1],
    ["#a99a78", 6, 11, 4, 2], ["#cfc3a0", 2, 13, 12, 2],
  ],
  music: [ // headphones
    ["#231f1c", 4, 1, 8, 2], ["#231f1c", 2, 3, 2, 2], ["#231f1c", 12, 3, 2, 2], ["#231f1c", 1, 5, 2, 4], ["#231f1c", 13, 5, 2, 4],
    ["#b4541f", 1, 8, 4, 7], ["#b4541f", 11, 8, 4, 7], ["#f0cd7e", 2, 9, 1, 5], ["#f0cd7e", 13, 9, 1, 5],
  ],
};

export function Hobbies() {
  const [star, ...rest] = DATA.hobbies;
  return (
    <section id="hobbies" className="section hobbies">
      <KeepItUp sign={star.title}>
        <SectionHead title="Hobbies">
          Away from the keyboard, volleyball comes first. Help me keep this one in the air.
        </SectionHead>
      </KeepItUp>
      <div className="hobbies-towels">
        <ul className="wrap">
          {rest.map((hobby) => (
            <li key={hobby.title} className="hobbies-towel">
              <Art w={16} h={16} px={4} blocks={ART[hobby.art] || []} />
              <div><h3>{hobby.title}</h3><p>{hobby.line}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
