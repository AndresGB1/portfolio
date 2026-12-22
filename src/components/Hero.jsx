import { useEffect, useRef, useState } from 'react'
import day from '../assets/andres-bogota.avif'
import night from '../assets/andres-bogota-night.avif'
import { useLang } from '../i18n'
import { asset } from '../links'
import { ContactLinks, Icon, ImageViewer } from './UI'

function useTheme() {
  const root = document.documentElement
  const [dark, setDark] = useState(root.dataset.mode === 'dark')
  const [automatic, setAutomatic] = useState(!root.dataset.theme)
  useEffect(() => {
    if (!automatic) return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const sync = () => setDark(media.matches)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [automatic])

  useEffect(() => {
    root.dataset.mode = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--paper').trim()
    if (!automatic) {
      try { localStorage.setItem('portfolio-theme', root.dataset.mode) } catch { /* storage unavailable */ }
    }
  }, [automatic, dark, root])

  function toggle() {
    setAutomatic(false)
    setDark(value => !value)
  }
  return [dark, toggle]
}

function Navigation({ dark, onTheme }) {
  const { t, lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  const header = useRef(null)
  const links = ['work', 'projects', 'skills', 'contact']

  useEffect(() => {
    if (!open) return
    function dismiss(e) {
      if (!header.current.contains(e.target)) setOpen(false)
    }
    function escape(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        menu.current.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <header className="masthead" ref={header}>
      <div className="sheet bar">
        <a className="mark" href="#top" aria-label="AG. Andrés Galvis" onClick={() => setOpen(false)}>AG<span>.</span></a>
        <div className="controls">
          <div className="languages">
            {['en', 'es'].map(code => (
              <button key={code} lang={code} aria-label={code === 'en' ? 'EN · English' : 'ES · Español'} aria-pressed={lang === code}
                onClick={() => setLang(code)}>{code.toUpperCase()}</button>
            ))}
          </div>
          <button className="mode" aria-label={dark ? t.nav.light : t.nav.dark} title={dark ? t.nav.light : t.nav.dark} onClick={onTheme}>
            <Icon name={dark ? 'sun' : 'moon'} size={21} />
          </button>
          <button ref={menu} className="menu" aria-expanded={open} aria-controls="sections" aria-label={open ? t.nav.close : t.nav.label} onClick={() => setOpen(!open)}>
            <Icon name={open ? 'close' : 'menu'} size={24} />
          </button>
        </div>
        <nav className={open ? 'is-open' : ''} id="sections" aria-label={t.nav.label}>
          {links.map(id => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{t.nav[id]}</a>)}
        </nav>
      </div>
    </header>
  )
}

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit' })

function Location() {
  const [time, setTime] = useState(() => clock.format())
  useEffect(() => {
    const id = setInterval(() => setTime(clock.format()), 10000)
    return () => clearInterval(id)
  }, [])
  return (
    <p className="location mono">
      <Icon name="pin" size={16} /> Bogotá, Colombia <span aria-hidden="true">/</span> <time dateTime={time}>{time} COT</time>
    </p>
  )
}

export default function Hero() {
  const { t } = useLang()
  const [dark, toggleTheme] = useTheme()
  return (
    <>
      <a className="skip" href="#work">{t.nav.skip}</a>
      <Navigation dark={dark} onTheme={toggleTheme} />
      <div className="sheet hero">
        <div className="intro">
          <Location />
          <h1>Andrés <br />Galvis<span aria-hidden="true">.</span></h1>
          <p className="role">{t.hero.statement}</p>
          <p className="bio">{t.hero.now}</p>
          <ContactLinks />
        </div>
        <ImageViewer className="portrait" src={asset('assets/profile/andres-galvis.jpg')} label={t.hero.view} alt={t.hero.photoAlt}>
          <img fetchPriority="high" width="1402" height="1122" src={dark ? night : day} alt={t.hero.drawing} />
          <span className="photo-hint"><Icon name="camera" size={17} /> {t.hero.view}</span>
        </ImageViewer>
      </div>
    </>
  )
}
