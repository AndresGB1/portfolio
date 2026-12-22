import { Github, Linkedin, Mail } from 'lucide-react'
import { useLang } from '../i18n'
import { EMAIL, GITHUB, LINKEDIN, asset } from '../links'

export default function Hero() {
  const { t } = useLang()
  const social = [
    [Github, GITHUB, 'GitHub'],
    [Linkedin, LINKEDIN, 'LinkedIn'],
    [Mail, `mailto:${EMAIL}`, 'Email'],
  ]

  return (
    <section id="home" className="wrap scroll-mt-16 py-12 sm:py-20">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_minmax(0,400px)] md:gap-14">
        <div>
          <h1 className="text-[clamp(2.75rem,7.5vw,4.75rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
            Andrés Galvis
          </h1>
          <p className="mt-4 text-xl font-semibold text-role sm:text-2xl">{t.hero.role}</p>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-soft">{t.hero.pitch}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#contact" className="btn btn-primary">{t.hero.ctaContact}</a>
            <a href="#experience" className="btn btn-quiet">{t.hero.ctaExperience}</a>
          </div>

          <ul className="mt-8 flex gap-5">
            {social.map(([Icon, href, label]) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                  className="block p-1 text-mut transition-colors hover:text-accent"
                >
                  <Icon size={24} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <figure className="order-first md:order-none">
          <img
            src={asset('assets/profile/andres-galvis.jpg')}
            alt={t.hero.photoAlt}
            width="460"
            height="460"
            className="aspect-[5/4] w-full rounded-2xl object-cover object-bottom md:aspect-square"
          />
        </figure>
      </div>

      <dl className="mt-12 grid grid-cols-1 gap-x-10 gap-y-5 border-t border-line pt-8 sm:grid-cols-3">
        {t.hero.facts.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-mut">{label}</dt>
            <dd className="text-xl font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
