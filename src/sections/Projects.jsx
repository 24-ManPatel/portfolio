import "../styles/projects.css";
import { DATA, Icon, SectionHead } from "../ui/kit.jsx";
import { ClipperDemo } from "./projects/ClipperDemo.jsx";
import { ModelsDemo } from "./projects/ModelsDemo.jsx";
import { RecordsDemo } from "./projects/RecordsDemo.jsx";
import { Tools } from "./projects/pixels.jsx";

const DEMOS = { clipper: ClipperDemo, models: ModelsDemo, records: RecordsDemo };

function Project({ project }) {
  const Demo = DEMOS[project.demo];
  return (
    <article className={`projects-row projects-row--${project.demo}`}>
      <header className="projects-head">
        <h3>{project.name}</h3>
        <p>{project.pitch}</p>
      </header>
      {Demo && <div className="projects-demo"><Demo models={project.models} /></div>}
      <div className="projects-body">
        <Tools names={project.tools} />
        <ul className="projects-bullets">{project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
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
        <SectionHead title="Projects">Every build here comes with a small machine that shows the idea. Go on, press things.</SectionHead>
        {DATA.projects.map((project) => <Project key={project.id} project={project} />)}
      </div>
    </section>
  );
}
