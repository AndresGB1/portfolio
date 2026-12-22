import { useRef, useState } from 'react'
import { useLang } from '../i18n'
import { EMAIL, GITHUB, LINKEDIN, asset } from '../links'

const paths = {
  arrow: 'M5 19 19 5M5 5h14v14',
  up: 'M12 21V3m-8 8 8-8 8 8',
  download: 'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',
  mail: 'M2 5h20v14H2ZM2 6l10 8L22 6',
  moon: 'M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5.2 0a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 1 1 5.6 0Z',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  close: 'M5 5l14 14M5 19 19 5',
  menu: 'M2 8h20M2 16h20',
  copy: 'M8 8h13v13H8ZM4 16H3V3h13v1',
  check: 'm3 12 6 6L21 6',
  zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
  camera: 'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  refresh: 'M21 10a9 9 0 1 0-1 7m1-13v6h-6',
}

export function Icon({ name, size = 20 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

export function External({ href, children, className = '' }) {
  return <a href={href} className={className} target="_blank" rel="noopener noreferrer">{children}</a>
}

export function ContactLinks() {
  const { t } = useLang()
  return (
    <div className="contact-links">
      <a href={asset(t.cvFile)} className="resume" download><Icon name="download" size={18} /> <span className="cv-long">{t.hero.cv}</span><span className="cv-short">CV</span></a>
      <External href={GITHUB}><span className="social github" aria-hidden="true" />GitHub</External>
      <External href={LINKEDIN}><span className="social linkedin" aria-hidden="true" />LinkedIn</External>
      <a href={`mailto:${EMAIL}`}><Icon name="mail" />{t.hero.email}</a>
    </div>
  )
}

export function ImageViewer({ src, alt, label, className, children }) {
  const dialog = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const { t } = useLang()
  return (
    <>
      <button type="button" className={className} aria-label={label} aria-haspopup="dialog" onClick={() => {
        setLoaded(true)
        dialog.current.showModal()
      }}>
        {children}
      </button>
      <dialog aria-label={label} ref={dialog} onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close()
      }}>
        <button type="button" aria-label={t.nav.close} onClick={() => dialog.current.close()}><Icon name="close" /></button>
        {loaded && <img src={src} alt={alt} />}
      </dialog>
    </>
  )
}
