import { useLang } from '../i18n'

export default function Experience() {
  const { t } = useLang()
  const { heading, jobs, earlier } = t.experience
  return (
    <section id="work" className="scroll-mt-10">
      <h2 className="title">{heading}</h2>
      <div className="mt-12">
        {jobs.map((job) => (
          <article key={job.company} className="grid gap-x-14 gap-y-3 border-t-2 border-ink py-7 lg:grid-cols-[1fr_1.35fr] lg:py-9">
            <div>
              <h3 className="text-[clamp(1.6rem,3vw,2.3rem)] font-bold leading-[1.05] tracking-[-0.03em]">{job.company}</h3>
              {job.client && <p className="text-[1.15rem] font-bold">{job.client}</p>}
              <p className="mt-2 text-mut">{job.title}, {job.place}<br />{job.period}</p>
            </div>
            <p className="max-w-[36em] lg:pt-1">{job.text}</p>
          </article>
        ))}
        {earlier.map((job) => (
          <article key={job.company} className="grid gap-x-14 border-t border-rule py-4 lg:grid-cols-[1fr_1.35fr]">
            <h3 className="font-bold">{job.company}</h3>
            <p>{job.title}, <span className="text-mut">{job.period}</span></p>
          </article>
        ))}
      </div>
    </section>
  )
}
