import { useState } from 'react'
import { useLang } from '../i18n'
import { EMAIL, GITHUB, LINKEDIN } from '../links'
import Section from './Section'

export default function Contact() {
  const { t } = useLang()
  const f = t.contact.form
  const [data, setData] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const bind = (key) => ({
    id: key,
    name: key,
    required: true,
    value: data[key],
    onChange: (e) => setData({ ...data, [key]: e.target.value }),
    className: 'field mt-2',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    // Sin backend (GitHub Pages es estático): abrimos el cliente de correo
    // con el mensaje ya redactado. Nada se pierde en silencio.
    const subject = encodeURIComponent(`${f.subject}: ${data.name}`)
    const body = encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`)
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`
    setSent(true)
    setTimeout(() => setSent(false), 4000)
  }

  return (
    <Section id="contact" title={t.contact.heading} intro={t.contact.sub}>
      <div className="grid gap-12 md:grid-cols-2 md:gap-16">
        <dl className="space-y-6">
          <div>
            <dt className="text-mut">{t.contact.labels.email}</dt>
            <dd className="mt-1 text-lg font-medium"><a className="link break-all" href={`mailto:${EMAIL}`}>{EMAIL}</a></dd>
          </div>
          <div>
            <dt className="text-mut">LinkedIn</dt>
            <dd className="mt-1 text-lg font-medium"><a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">andres-galvis-bolivar</a></dd>
          </div>
          <div>
            <dt className="text-mut">GitHub</dt>
            <dd className="mt-1 text-lg font-medium"><a className="link" href={GITHUB} target="_blank" rel="noopener noreferrer">AndresGB1</a></dd>
          </div>
          <div>
            <dt className="text-mut">{t.contact.labels.location}</dt>
            <dd className="mt-1 text-lg font-medium text-ink">{t.contact.location}</dd>
          </div>
        </dl>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label htmlFor="name" className="block font-medium text-ink">
            {f.name}<input type="text" autoComplete="name" {...bind('name')} />
          </label>
          <label htmlFor="email" className="block font-medium text-ink">
            {f.email}<input type="email" autoComplete="email" {...bind('email')} />
          </label>
          <label htmlFor="message" className="block font-medium text-ink">
            {f.message}<textarea rows={5} placeholder={f.placeholder} {...bind('message')} />
          </label>
          <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={sent}>
            <span aria-live="polite">{sent ? f.sent : f.send}</span>
          </button>
        </form>
      </div>
    </Section>
  )
}
