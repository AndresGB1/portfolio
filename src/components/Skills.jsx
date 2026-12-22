import { useLang } from '../i18n'
import EventDiagram from './EventDiagram'
import Section from './Section'

export default function Skills() {
  const { t } = useLang()
  return (
    <Section id="skills" title={t.skills.heading} intro={t.skills.sub}>
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
        <dl className="space-y-6">
          {t.skills.categories.map(({ title, skills }) => (
            <div key={title}>
              <dt className="text-mut">{title}</dt>
              <dd className="mt-1 text-lg font-medium leading-relaxed text-ink">{skills.join(', ')}</dd>
            </div>
          ))}
        </dl>
        <figure>
          <EventDiagram label={t.skills.diagramAlt} />
          <figcaption className="mt-5 text-mut">{t.skills.diagramCaption}</figcaption>
        </figure>
      </div>
    </Section>
  )
}
