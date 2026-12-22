import { useLang } from '../i18n'
import { EMAIL, GITHUB, LINKEDIN, asset } from '../links'

export default function Footer() {
  const { t } = useLang()
  return (
    <footer id="contact" className="cloth">
      <div className="sheet py-16 sm:py-24">
        <p className="max-w-[12em] text-[clamp(2.6rem,7vw,5.6rem)] font-bold leading-[0.95] tracking-[-0.045em]">{t.footer.call}</p>
        <p className="mt-6 max-w-[33em] text-[1.15rem]">{t.footer.open}</p>
        <p className="mt-6"><a className="break-words text-[clamp(1.3rem,3vw,2rem)] font-bold" href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        <p className="mt-3 flex flex-wrap gap-x-5">
          <a href={asset(t.cvFile)} target="_blank" rel="noopener noreferrer">{t.hero.cv}</a>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a>
        </p>
      </div>
    </footer>
  )
}
