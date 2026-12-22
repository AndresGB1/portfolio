import { useState } from 'react'
import { useLang } from '../i18n'
import { Icon } from './UI'

export default function Experience() {
  const { t } = useLang()
  const { heading, jobs, earlier, expand, collapse } = t.experience
  const [open, setOpen] = useState([0])
  const allOpen = open.length === jobs.length
  return (
    <section id="work" aria-labelledby="experience-heading">
      <div className="section-head">
        <h2 className="title" id="experience-heading">{heading}</h2>
        <button className="text-action" onClick={() => setOpen(allOpen ? [] : jobs.map((_, i) => i))}>
          {allOpen ? collapse : expand} <Icon name={allOpen ? 'minus' : 'plus'} size={16} />
        </button>
      </div>
      {[...jobs, ...earlier].map((job, i) => {
        const active = open.includes(i)
        const summary = (
          <>
            <span className="dates mono">{job.period}</span>
            <span className="employer">{job.company}{job.client && <small> {job.client}</small>}</span>
            <span className="job-title">{job.title}{job.place && <small>{job.place}</small>}</span>
          </>
        )
        return (
          <article key={job.company} className="job">
            {job.text ? (
              <>
                <h3>
                  <button className="job-row" aria-expanded={active} aria-controls={`job-${i}`}
                    onClick={() => setOpen(active ? open.filter(j => j !== i) : [...open, i])}>
                    {summary}
                    <Icon name={active ? 'minus' : 'plus'} size={22} />
                  </button>
                </h3>
                <div id={`job-${i}`} className="job-detail" hidden={!active}><p>{job.text}</p></div>
              </>
            ) : <h3 className="job-row">{summary}</h3>}
          </article>
        )
      })}
    </section>
  )
}
