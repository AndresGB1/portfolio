import { useLang } from '../i18n'
import { GITHUB, asset } from '../links'
import { KeyboardDemo, MapDemo, SwitcherDemo } from './Demos'

/* Solo repos públicos. Los textos están en i18n.jsx. */
function Story({ p, className = '' }) {
  return (
    <div className={`max-w-[33em] ${className}`}>
      <h3 className="text-[clamp(1.5rem,2.5vw,2rem)] font-bold leading-[1.1] tracking-[-0.025em]">{p.title}</h3>
      {p.text.map((par) => <p key={par} className="mt-3">{par}</p>)}
      <p className="mt-3">
        <a className="font-bold" href={`${GITHUB}/${p.repo}`} target="_blank" rel="noopener noreferrer">{p.repo}</a>
        <span className="text-mut">, {p.tech}</span>
      </p>
    </div>
  )
}

export default function Projects() {
  const { t } = useLang()
  const { heading, intro, keyboard, switcher, mail, wifi } = t.projects
  return (
    <section id="projects" className="scroll-mt-10">
      <h2 className="title">{heading}</h2>
      <p className="mt-4 max-w-[33em] text-[1.15rem]">{intro}</p>

      <div className="mt-12 space-y-20 lg:space-y-28">
        <article className="grid grid-cols-1 items-center gap-x-14 gap-y-7 lg:grid-cols-[1.35fr_1fr]">
          <KeyboardDemo />
          <Story p={keyboard} />
        </article>

        <div className="grid grid-cols-1 gap-x-10 gap-y-20 lg:grid-cols-2 lg:grid-rows-[1fr_auto] lg:gap-y-0">
          <article className="lg:row-span-2 lg:grid lg:grid-rows-subgrid"><SwitcherDemo /><Story p={switcher} className="mt-7" /></article>
          <article className="lg:row-span-2 lg:grid lg:grid-rows-subgrid"><MapDemo /><Story p={wifi} className="mt-7" /></article>
        </div>

        <article className="grid grid-cols-1 items-center gap-x-14 gap-y-7 lg:grid-cols-[1.35fr_1fr]">
          <img src={asset('assets/thunderbird-theme.webp')} alt={mail.imageAlt} width="1400" height="884" loading="lazy" className="h-auto w-full" />
          <Story p={mail} />
        </article>
      </div>
    </section>
  )
}
