import { ArrowUpRight } from 'lucide-react'
import { useLang } from '../i18n'
import { GITHUB, asset } from '../links'
import Section from './Section'

/* Repos públicos. El texto de cada uno está en i18n.jsx, con la misma clave. */
const FEATURED = { key: 'thunderbird', repo: 'thunderbird-modern-theme', tech: 'CSS, JavaScript' }
const OTHERS = [
  { key: 'alttab', repo: 'alt-tab-libre', tech: 'Swift' },
  { key: 'redmi', repo: 'redmi-pad-pro-keyboard-fix', tech: 'Python' },
  { key: 'wifi', repo: 'arkon_data', tech: 'FastAPI, PostGIS, Docker' },
]

function RepoLink({ repo, name, children }) {
  return (
    <a
      href={`${GITHUB}/${repo}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${children}: ${name}`}
      className="link inline-flex items-center gap-1 font-medium"
    >
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  )
}

export default function Projects() {
  const { t } = useLang()
  const text = t.projects.items
  const main = text[FEATURED.key]

  return (
    <Section id="projects" title={t.projects.heading} intro={t.projects.sub}>
      <article className="grid items-center gap-8 md:grid-cols-[1.45fr_1fr] md:gap-12">
        <img
          src={asset('assets/thunderbird-theme.webp')}
          alt={main.imageAlt}
          width="1400"
          height="884"
          loading="lazy"
          className="h-auto w-full rounded-xl"
        />
        <div>
          <h3 className="text-2xl font-bold tracking-tight">{main.title}</h3>
          <p className="mt-3 leading-relaxed">{main.description}</p>
          <p className="mt-3 text-mut">{FEATURED.tech}</p>
          <p className="mt-5"><RepoLink repo={FEATURED.repo} name={main.title}>{t.projects.code}</RepoLink></p>
        </div>
      </article>

      <div className="mt-14 grid gap-10 border-t border-line pt-10 md:grid-cols-3">
        {OTHERS.map(({ key, repo, tech }) => (
          <article key={key} className="flex flex-col items-start">
            <h3 className="text-xl font-bold tracking-tight">{text[key].title}</h3>
            <p className="mt-3 leading-relaxed">{text[key].description}</p>
            <p className="mb-5 mt-3 text-mut">{tech}</p>
            <p className="mt-auto"><RepoLink repo={repo} name={text[key].title}>{t.projects.code}</RepoLink></p>
          </article>
        ))}
      </div>
    </Section>
  )
}
