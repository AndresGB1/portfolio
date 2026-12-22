import { useLang } from '../i18n'
import Section from './Section'

export default function Experience() {
  const { t } = useLang()
  const { jobs, earlier, education, certifications } = t.experience

  return (
    <Section id="experience" title={t.experience.heading}>
      <ol>
        {jobs.map((job) => (
          <li key={job.company} className="grid gap-x-10 gap-y-3 border-t border-line py-9 first:border-t-0 first:pt-0 md:grid-cols-[190px_1fr]">
            <div className="text-mut md:pt-1">
              <p className="font-medium tabular-nums text-soft">{job.period}</p>
              <p>{job.location}</p>
              {job.current && (
                <p className="mt-2 inline-flex items-center gap-2 font-medium text-accent">
                  <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
                  {t.experience.current}
                </p>
              )}
            </div>
            <div>
              <h3 className="text-2xl font-bold tracking-tight">{job.company}</h3>
              <p className="mt-1 text-lg font-medium text-role">{job.title}</p>
              {job.context && <p className="mt-3 max-w-[65ch] text-soft">{job.context}</p>}
              <ul className="mt-4 max-w-[65ch] list-disc space-y-2 pl-5 leading-relaxed marker:text-accent">
                {job.description.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="mt-4 text-mut">{job.technologies.join(' · ')}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="border-t border-line pt-9">
        <h3 className="text-xl font-bold">{t.experience.earlierHeading}</h3>
        <ul className="mt-4 space-y-4 md:space-y-2">
          {earlier.map((job) => (
            <li key={job.company} className="grid gap-x-10 md:grid-cols-[190px_1fr]">
              <span className="tabular-nums text-mut">{job.period}</span>
              <span><strong className="font-semibold text-ink">{job.company}</strong>, {job.title}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-14 grid gap-12 md:grid-cols-2">
        <div>
          <h3 className="text-xl font-bold">{t.experience.educationHeading}</h3>
          <ul className="mt-4 space-y-5">
            {education.map((e) => (
              <li key={e.title}>
                <p className="font-semibold text-ink">{e.title}</p>
                <p>{e.institution}, <span className="tabular-nums text-mut">{e.period}</span></p>
                <p className="text-mut">{e.description}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xl font-bold">{t.experience.certificationsHeading}</h3>
          <ul className="mt-4 space-y-3">
            {certifications.map((c) => (
              <li key={c.name}>
                <p className="font-semibold text-ink">{c.name}</p>
                <p className="text-mut">{c.platform}, {c.date}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
