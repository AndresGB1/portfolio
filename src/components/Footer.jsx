import { useEffect, useState } from 'react'
import { useLang } from '../i18n'
import { EMAIL } from '../links'
import { ContactLinks, Icon } from './UI'

export default function Footer() {
  const { t } = useLang()
  const [status, setStatus] = useState('')
  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(''), 2500)
    return () => clearTimeout(timer)
  }, [status])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <footer id="contact">
      <div className="sheet">
        <h2>{t.footer.call}<span aria-hidden="true">{t.footer.call.endsWith('?') ? '' : '.'}</span></h2>
        <p>{t.footer.open}</p>
        <div className="email">
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <button onClick={copyEmail} aria-label={t.footer.copy} title={t.footer.copy}>
            <Icon name={status === 'copied' ? 'check' : 'copy'} />
          </button>
          <span role="status">{t.footer[status]}</span>
        </div>
        <div className="footer-links">
          <ContactLinks />
          <a className="text-action" href="#top">{t.footer.top} <Icon name="up" size={17} /></a>
        </div>
      </div>
    </footer>
  )
}
