import { useLang } from '../i18n'
import { EMAIL, GITHUB, LINKEDIN, asset } from '../links'

function Intro({ className }) {
  const { t } = useLang()
  return (
    <div className={className}>
      <p className="text-[clamp(1.55rem,3.3vw,2.5rem)] font-extrabold leading-[1.08] tracking-[-0.01em]">{t.hero.statement}</p>
      <p className="mt-4">{t.hero.now}</p>
      <p className="mt-5"><a className="text-[1.15rem] font-bold" href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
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
          <div className="flex items-baseline justify-between gap-6 py-4">
            <p className="font-bold">{t.hero.role}</p>
            <button type="button" onClick={toggle} lang={lang === 'es' ? 'en' : 'es'} className="font-bold underline underline-offset-[3px]">
              {lang === 'es' ? 'English' : 'Español'}
            </button>
          </div>
          <h1 className="name pt-6 lg:pt-2">
            <span className="block lg:inline">Andrés</span>{' '}
            <span className="block lg:inline">Galvis</span>
          </h1>
          <img className="cutout" src={asset('assets/profile/andres-recorte.webp')} alt={t.hero.photoAlt} width="1104" height="1104" />
          <Intro className="hidden max-w-[calc(43*var(--u))] pb-12 pt-10 lg:block" />
        </div>
      </div>
      <div className="sheet pt-8 lg:hidden"><Intro className="max-w-[34em]" /></div>
    </header>
  )
}
