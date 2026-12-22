import { useLang } from '../i18n'

export default function About() {
  const { t } = useLang()
  const { tools, studies } = t.about
  return (
    <div className="about" id="skills">
      <section>
        <h2 className="title">{tools.heading}</h2>
        <dl>
          {tools.groups.map(([name, list]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{list}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2 className="title">{studies.heading}</h2>
        <ul>
          {studies.items.map(([when, what, where]) => (
            <li key={what}>
              <span className="mono">{when}</span>
              <span><strong>{what}</strong><br />{where}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
