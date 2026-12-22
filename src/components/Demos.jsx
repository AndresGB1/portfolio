import { useState } from 'react'
import { useLang } from '../i18n'

/* Cada dibujo arranca con el problema; el botón aplica el arreglo. */
function Frame({ className, fixed, onToggle, label, children }) {
  return (
    <div className={`flex flex-col justify-between gap-8 p-6 sm:p-9 ${className}`}>
      {children}
      <div><button type="button" className="fix" aria-pressed={fixed} onClick={onToggle}>{label}</button></div>
    </div>
  )
}

/* La tableta solo actualiza si su versión es mayor que la que dice el teclado. */
export function KeyboardDemo() {
  const { t } = useLang()
  const d = t.demos.keyboard
  const [fixed, setFixed] = useState(false)
  const num = 'text-[13vw] font-bold leading-[0.95] tracking-[-0.05em] tabular-nums sm:text-[clamp(3.6rem,9vw,6.6rem)]'
  return (
    <Frame className="min-h-[430px] bg-navy text-white" fixed={fixed} onToggle={() => setFixed(!fixed)} label={fixed ? t.demos.undo : t.demos.apply}>
      <dl className="grid grid-cols-[auto_auto_auto] justify-start items-end gap-x-3 sm:gap-x-6">
        <div className="flex flex-col-reverse"><dd className={num}>0116</dd><dt>{d.tablet}</dt></div>
        <div className={`${num} opacity-60`} aria-label={fixed ? d.less : d.more}>{fixed ? '<' : '>'}</div>
        <div className="flex flex-col-reverse"><dd className={`${num} ${fixed ? 'text-grass' : ''}`}>{fixed ? '0199' : '010b'}</dd><dt>{d.keyboard}</dt></div>
      </dl>
      <div className="min-h-[7.2em] font-mono text-[0.78rem] leading-[1.8] sm:text-[0.85rem]" aria-live="polite">
        {fixed ? (
          <>
            <p>getKeyboardVersion :0199</p>
            <p className="text-grass">Keyboard unnecessary upgrade</p>
          </>
        ) : (
          d.loop.map((line, i) => <p key={i} style={{ opacity: 1 - i * 0.2 }}>{line}</p>)
        )}
      </div>
    </Frame>
  )
}

export function SwitcherDemo() {
  const { t } = useLang()
  const [fixed, setFixed] = useState(false)
  const windows = ['real', 'ghost', 'real', 'ghost', 'ghost', 'real', 'ghost']
  return (
    <Frame className="min-h-[380px] bg-stone lg:h-full text-[#191b1f]" fixed={fixed} onToggle={() => setFixed(!fixed)} label={fixed ? t.demos.undo : t.demos.apply}>
      <div className="my-auto flex h-32 items-stretch justify-center rounded-2xl bg-[#191b1f] p-3 sm:h-36" role="img" aria-label={fixed ? t.demos.switcher.clean : t.demos.switcher.ghosts}>
        {windows.map((kind, i) => (
          <span
            key={i}
            className={`ease m-1 block overflow-hidden rounded-md ${kind === 'real'
              ? `${i === 0 ? 'bg-white outline-3 outline-offset-3 outline-[#7fa8ea]' : 'bg-white/85'}`
              : 'border-2 border-dashed border-white/45'}`}
            style={kind === 'ghost' && fixed ? { flex: '0 0 0px', margin: 0, borderWidth: 0, opacity: 0 } : { flex: '1 1 0px' }}
          >
            {kind === 'real' && <span className="block h-3 bg-[#234f95]" />}
          </span>
        ))}
      </div>
    </Frame>
  )
}

/* Puntos de ejemplo: la gracia es que las distancias sí se calculan. */
const SPOTS = [[52, 64], [118, 40], [205, 78], [286, 46], [352, 92], [80, 142], [160, 168], [246, 150], [322, 186], [388, 158], [48, 224], [130, 248], [214, 236], [296, 262], [370, 244]]
const PLACES = [[186, 122], [318, 122], [92, 196], [262, 208]]

export function MapDemo() {
  const { t } = useLang()
  const [at, setAt] = useState(PLACES[0])
  const [turn, setTurn] = useState(0)
  const near = SPOTS.map((s) => ({ s, d: Math.hypot(s[0] - at[0], s[1] - at[1]) })).sort((a, b) => a.d - b.d).slice(0, 4)
  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    setAt([((e.clientX - box.left) / box.width) * 430, ((e.clientY - box.top) / box.height) * 290])
  }
  const next = () => { const i = (turn + 1) % PLACES.length; setTurn(i); setAt(PLACES[i]) }
  return (
    <div className="flex min-h-[380px] lg:h-full flex-col justify-between gap-6 bg-grass p-6 text-[#191b1f] sm:p-9">
      <svg viewBox="0 0 430 290" className="h-auto w-full cursor-crosshair" onClick={move} role="img" aria-label={t.demos.map.alt}>
        {near.map(({ s }) => <line key={s} x1={at[0]} y1={at[1]} x2={s[0]} y2={s[1]} stroke="#14305f" strokeWidth="2.5" />)}
        {SPOTS.map((s) => {
          const rank = near.findIndex((n) => n.s === s)
          return (
            <g key={s}>
              <circle cx={s[0]} cy={s[1]} r={rank >= 0 ? 13 : 6} fill={rank >= 0 ? '#14305f' : 'none'} stroke="#14305f" strokeWidth="2.5" />
              {rank >= 0 && <text x={s[0]} y={s[1] + 5.5} textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">{rank + 1}</text>}
            </g>
          )
        })}
        <circle cx={at[0]} cy={at[1]} r="9" fill="#fff" stroke="#14305f" strokeWidth="5" />
      </svg>
      <div><button type="button" className="fix" onClick={next}>{t.demos.map.move}</button></div>
    </div>
  )
}
