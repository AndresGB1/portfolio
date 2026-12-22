import { useLang } from '../i18n'

export default function About() {
  const { t } = useLang()
  const { tools, studies } = t.about
  return (
    <div className="grid gap-x-14 gap-y-20 lg:grid-cols-2">
      <section>
        <h2 className="title">{tools.heading}</h2>
        <dl className="mt-8">
          {tools.groups.map(([name, list]) => (
            <div key={name} className="grid gap-x-6 border-t border-rule py-3 sm:grid-cols-[8.5rem_1fr]">
              <dt className="text-mut">{name}</dt>
              <dd className="font-medium">{list}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2 className="title">{studies.heading}</h2>
        <ul className="mt-8">
          {studies.items.map(([when, what, where]) => (
            <li key={what} className="grid gap-x-6 border-t border-rule py-3 sm:grid-cols-[8.5rem_1fr]">
              <span className="text-mut">{when}</span>
              <span><span className="font-medium">{what}</span>, {where}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
