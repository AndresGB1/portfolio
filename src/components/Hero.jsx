import recorte from '../assets/andres-recorte.webp'
import { useLang } from '../i18n'
import { EMAIL, GITHUB, LINKEDIN, asset } from '../links'

function Intro({ className }) {
  const { t } = useLang()
  return (
    <div className={className}>
      <p className="text-[clamp(1.6rem,3.1vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em]">{t.hero.statement}</p>
      <p className="mt-4">{t.hero.now}</p>
      <p className="mt-5"><a className="text-[1.15rem] font-semibold" href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      <p className="mt-1 flex flex-wrap gap-x-5">
        <a href={asset(t.cvFile)} target="_blank" rel="noopener noreferrer">{t.hero.cv}</a>
        <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a>
      </p>
    </div>
  )
}

export default function Hero() {
  const { t, lang, toggle } = useLang()
  return (
    <header>
      <div className="cloth cover-cloth">
        <div className="sheet cover relative">
          <div className="flex items-baseline justify-between gap-4 py-4 text-[clamp(0.8rem,4vw,1rem)]">
            <nav className="flex gap-x-[3.6vw] sm:gap-x-7" aria-label={t.nav.label}>
              <a href="#work">{t.nav.work}</a>
              <a href="#projects">{t.nav.projects}</a>
              <a href="#contact">{t.nav.contact}</a>
            </nav>
            <button type="button" onClick={toggle} aria-label={lang === 'es' ? 'English' : 'Español'} lang={lang === 'es' ? 'en' : 'es'} className="underline underline-offset-[3px]">
              <span className="sm:hidden">{lang === 'es' ? 'EN' : 'ES'}</span>
              <span className="hidden sm:inline">{lang === 'es' ? 'English' : 'Español'}</span>
            </button>
          </div>
          <h1 className="name pt-6 lg:pt-2">
            <span className="block lg:inline">Andrés</span>{' '}
            <span className="block lg:inline">Galvis</span>
          </h1>
          <img className="cutout" src={recorte} alt={t.hero.photoAlt} width="1104" height="1104" />
          <Intro className="hidden relative max-w-[calc(44*var(--u))] pb-12 pt-10 lg:block" />
        </div>
      </div>
      <div className="sheet pt-8 lg:hidden"><Intro className="max-w-[34em]" /></div>
    </header>
  )
}
