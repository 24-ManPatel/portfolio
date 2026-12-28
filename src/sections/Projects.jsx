import "../styles/projects.css";
import { DATA, Icon, SectionHead } from "../ui/kit.jsx";
import { Art, Tools } from "./projects/pixels.jsx";

/* 16x16 drawings, one per project. */
const ART = {
  clipper: [ // a clapperboard
    ["#231f1c", 1, 6, 14, 9], ["#fbf3dc", 2, 7, 12, 7], ["#231f1c", 1, 2, 14, 3], ["#fbf3dc", 3, 2, 2, 3], ["#fbf3dc", 7, 2, 2, 3], ["#fbf3dc", 11, 2, 2, 3],
    ["#7a3be0", 6, 8, 2, 5], ["#7a3be0", 8, 9, 1, 3], ["#7a3be0", 9, 10, 1, 1],
  ],
  models: [ // a rising chart
    ["#231f1c", 1, 1, 2, 14], ["#231f1c", 1, 13, 14, 2], ["#5aa0c8", 4, 9, 2, 4], ["#d89b2c", 7, 6, 2, 7], ["#b4541f", 10, 3, 2, 10], ["#3e5f3a", 13, 1, 2, 12],
  ],
  records: [ // a clipboard
    ["#8a5a2b", 2, 2, 12, 13], ["#fbf3dc", 3, 4, 10, 10], ["#231f1c", 5, 1, 6, 3], ["#c7421e", 7, 5, 2, 4], ["#c7421e", 6, 6, 4, 2], ["#a99a78", 4, 10, 8, 1], ["#a99a78", 4, 12, 6, 1],
  ],
};

function Project({ project }) {
  return (
    <article className="projects-row">
      <header className="projects-head">
        <h3>{project.name}</h3>
        <p>{project.pitch}</p>
      </header>
      <div className="frame projects-sheet">
        <div className="projects-sheet-top">
          <Art w={16} h={16} px={4} blocks={ART[project.art]} />
          <h4>How it works</h4>
        </div>
        <ol className="projects-steps">
          {project.steps.map(([title, text]) => (
            <li key={title}><h5>{title}</h5><p>{text}</p></li>
          ))}
        </ol>
      </div>
      <div className="projects-body">
        <dl className="projects-facts">
          {project.facts.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
        </dl>
        <Tools names={[...project.tools, ...(project.also || [])]} />
        {project.repo && (
          <a className="btn btn--paper" href={project.repo} target="_blank" rel="noreferrer">
            <span>View the code<span className="sr-only"> for {project.name} on GitHub</span></span>
            <Icon name="external" size={24} />
          </a>
        )}
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <section id="projects" className="section section--moss on-dark projects">
      <div className="wrap">
        <SectionHead title="Projects">Three things I’ve built, what they do and how they work.</SectionHead>
        {DATA.projects.map((project) => <Project key={project.id} project={project} />)}
      </div>
    </section>
  );
}
