import { useLang } from '../i18n'
import { GITHUB, asset } from '../links'
import { KeyboardDemo, MapDemo, SwitcherDemo } from './Demos'
import { External, Icon, ImageViewer } from './UI'
import './projects.css'

function Story({ project, children }) {
  return (
    <article aria-labelledby={project.repo}>
      {children}
      <p className="tech mono">{project.tech}</p>
      <h3 id={project.repo}>{project.title}</h3>
      {project.text.map(par => <p key={par}>{par}</p>)}
      <External className="repo text-action" href={`${GITHUB}/${project.repo}`}>
        {project.repo} <Icon name="arrow" size={16} />
      </External>
    </article>
  )
}

export default function Projects() {
  const { t } = useLang()
  const { heading, more, preview, keyboard, switcher, mail, wifi, others } = t.projects
  const screenshot = asset('assets/thunderbird-theme.webp')
  return (
    <section id="projects" aria-labelledby="projects-heading">
      <div className="section-head">
        <h2 id="projects-heading" className="title">{heading}</h2>
        <External href={GITHUB} className="text-action">{more} <Icon name="arrow" size={16} /></External>
      </div>
      <div className="stories">
        <Story project={wifi}><MapDemo /></Story>
        <Story project={keyboard}><KeyboardDemo /></Story>
        <Story project={switcher}><SwitcherDemo /></Story>
        <Story project={mail}>
          <ImageViewer className="demo thunderbird" src={screenshot} label={preview} alt={mail.imageAlt}>
            <img src={screenshot} alt={mail.imageAlt} width="1400" height="884" loading="lazy" />
            <span className="demo-action"><Icon name="zoom" size={17} />{preview}</span>
          </ImageViewer>
        </Story>
      </div>
      <ul className="other-projects">
        {others.map(([repo, name, description, tech]) => (
          <li key={repo}>
            <External href={`${GITHUB}/${repo}`}>
              <strong>{name}</strong>
              <span>{description}</span>
              <span className="mono">{tech}</span>
              <Icon name="arrow" />
            </External>
          </li>
        ))}
      </ul>
    </section>
  )
}
