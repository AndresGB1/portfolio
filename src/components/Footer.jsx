import { useLang } from '../i18n'

export default function Footer() {
  const { t } = useLang()
  return (
    <footer className="border-t border-line py-8 text-mut">
      <div className="wrap flex flex-col gap-2 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Andrés Felipe Galvis Bolívar</p>
        <p>{t.contact.available}</p>
      </div>
    </footer>
  )
}
