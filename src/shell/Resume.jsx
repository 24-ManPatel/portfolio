import "../styles/resume.css";
import { DATA, Icon } from "../ui/kit.jsx";

function Entry({ title, right, sub, subRight, bullets }) {
  return (
    <article className="cv-entry">
      <header>
        <h3>{title}</h3><span>{right}</span>
        {sub && <em>{sub}</em>}{subRight && <em>{subRight}</em>}
      </header>
      {bullets && <ul>{bullets.map((line) => <li key={line}>{line}</li>)}</ul>}
    </article>
  );
}

export function Resume() {
  const { profile, education, experience, projects, resumeSkills, certifications } = DATA;
  return (
    <div className="cv-page">
      <nav className="cv-bar on-dark" aria-label="Résumé">
        <a className="btn btn--paper btn--small" href="#town">Back<span className="cv-long"> to the town</span></a>
        <a className="btn btn--amber btn--small" href={profile.resumePdf} download>
          <Icon name="download" size={12} />Download PDF
        </a>
      </nav>
      <main className="cv">
        <h1>{profile.name}</h1>
        <p className="cv-contact">
          <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <a href={profile.github}>GitHub</a>
        </p>

        <h2>Summary</h2>
        <p>{profile.summary}</p>

        <h2>Education</h2>
        <Entry title={education.school} right={education.place} sub={education.degree} subRight={education.when} />
        <p>CGPA: {education.cgpa}</p>

        <h2>Experience</h2>
        {experience.map((job) => (
          <Entry key={job.id} title={job.role} right={job.when} sub={job.company} subRight={job.place} bullets={job.bullets} />
        ))}

        <h2>Projects</h2>
        {projects.map((project) => (
          <Entry key={project.id} title={project.name} sub={project.tools.join(", ")} bullets={project.bullets} />
        ))}

        <h2>Technical Skills</h2>
        <dl>
          {resumeSkills.map(([group, list]) => <div key={group}><dt>{group}:</dt> <dd>{list}</dd></div>)}
        </dl>

        <h2>Achievements &amp; Certifications</h2>
        <p><strong>Academic Rank:</strong> {education.rank} at Ganpat University.</p>
        <ul>
          {certifications.map((cert) => (
            <li key={cert.name}>{cert.name}{cert.code && ` (${cert.code})`} — {cert.issuer}</li>
          ))}
        </ul>
      </main>
    </div>
  );
}
