import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useLang } from '../i18n'
import { asset } from '../links'

export default function Navbar() {
  const { t, lang, toggle } = useLang()
  const [open, setOpen] = useState(false)
  const links = [
    [t.nav.experience, '#experience'],
    [t.nav.projects, '#projects'],
    [t.nav.skills, '#skills'],
    [t.nav.contact, '#contact'],
  ]
  const langButton = (
    <button
      type="button"
      onClick={toggle}
      aria-label={lang === 'es' ? 'Switch to English' : 'Cambiar a español'}
      className="text-mut transition-colors hover:text-ink"
    >
      {lang === 'es' ? 'English' : 'Español'}
    </button>
  )
  const cv = (
    <a href={asset(t.cvFile)} target="_blank" rel="noopener noreferrer" className="btn btn-primary px-4 py-2 text-sm">
      {t.nav.cv}
    </a>
  )

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg">
      <nav className="wrap flex h-16 items-center justify-between" aria-label={t.nav.label}>
        <a href="#home" className="text-lg font-bold text-ink">Andrés Galvis</a>

        <div className="hidden items-center gap-7 md:flex">
          {links.map(([name, href]) => (
            <a key={href} href={href} className="text-soft transition-colors hover:text-ink">{name}</a>
          ))}
          {langButton}
          {cv}
        </div>

        <button
          type="button"
          className="-mr-2 p-2 text-ink md:hidden"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? t.nav.close : t.nav.open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {open && (
        <div id="menu" className="border-t border-line md:hidden">
          <div className="wrap flex flex-col items-start gap-1 py-4">
            {links.map(([name, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="w-full py-2.5 text-lg text-ink">{name}</a>
            ))}
            <div className="mt-3 flex w-full items-center justify-between">{langButton}{cv}</div>
          </div>
        </div>
      )}
    </header>
  )
}
