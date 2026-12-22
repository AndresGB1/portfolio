export default function Section({ id, title, intro, children }) {
  return (
    <section id={id} className="scroll-mt-16 border-t border-line py-16 sm:py-24">
      <div className="wrap">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
        {intro && <p className="mt-3 max-w-[60ch] text-lg text-mut">{intro}</p>}
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  )
}
