import { useState } from 'react'
import { useLang } from '../i18n'
import { Icon } from './UI'

function Fix({ fixed, setFixed }) {
  const { t } = useLang()
  return (
    <button type="button" className="demo-action" onClick={() => setFixed(!fixed)}>
      <Icon name={fixed ? 'refresh' : 'check'} size={17} />
      {fixed ? t.demos.undo : t.demos.apply}
    </button>
  )
}

export function KeyboardDemo() {
  const { t } = useLang()
  const d = t.demos.keyboard
  const [fixed, setFixed] = useState(false)
  return (
    <div className="demo keyboard">
      <div className="terminal">
        <div className="terminal-bar" aria-hidden="true"><i /><i /><i />Redmi Pad Pro</div>
        <div className="versions" aria-live="polite">
          <div>{d.tablet}<strong>0116</strong></div>
          <span className="sr-only">{fixed ? d.less : d.more}</span>
          <strong aria-hidden="true">{fixed ? '<' : '>'}</strong>
          <div>{d.keyboard}<strong className={fixed ? 'solved' : ''}>{fixed ? '0199' : '010b'}</strong></div>
        </div>
        <div className="log" aria-live="polite">
          {fixed ? (
            <>
              <p>getKeyboardVersion :0199</p>
              <p className="solved" lang="en">Keyboard unnecessary upgrade</p>
            </>
          ) : (
            d.loop.map(line => <p key={line}>{line}</p>)
          )}
        </div>
      </div>
      <Fix fixed={fixed} setFixed={setFixed} />
    </div>
  )
}

export function SwitcherDemo() {
  const { t } = useLang()
  const [fixed, setFixed] = useState(false)
  const windows = ['editor', 'ghost', 'browser', 'ghost', 'ghost', 'inbox', 'ghost']
  return (
    <div className="demo switcher">
      <svg className="wallpaper" viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <circle cx="393" cy="116" r="80" fill="#ffedbc" />
        <path fill="#e88154" d="M0 80 94 130 202 94 350 186 543 60 600 82V360H0Z" />
        <path fill="#b45849" d="M0 212 140 116 283 180 428 148 530 94 600 112V360H0Z" />
        <path fill="#663d58" d="M0 150 124 180 210 211 349 253 465 189 600 166V360H0Z" />
        <path fill="#233754" d="M0 231 133 265 350 297 471 266 600 207V360H0Z" />
      </svg>
      <div className="windows" data-fixed={fixed} role="img" aria-label={fixed ? t.demos.switcher.clean : t.demos.switcher.ghosts}>
        {windows.map((kind, i) => <span key={i} className={kind} />)}
      </div>
      <Fix fixed={fixed} setFixed={setFixed} />
    </div>
  )
}

// Sample points only. Recalculate the nearest four whenever the marker moves.
const SPOTS = [
  [34, 78], [114, 66], [207, 73], [282, 38], [362, 58],
  [72, 134], [145, 144], [246, 119], [314, 154], [390, 140],
  [46, 214], [96, 170], [205, 170], [264, 164], [380, 219],
]
const PLACES = [[186, 114], [337, 98], [107, 105], [275, 94]]

export function MapDemo() {
  const { t } = useLang()
  const [at, setAt] = useState(PLACES[0])
  const [turn, setTurn] = useState(0)
  const near = SPOTS.map(s => ({ s, d: Math.hypot(s[0] - at[0], s[1] - at[1]) }))
    .sort((a, b) => a.d - b.d).slice(0, 4)
  function move(e) {
    const map = e.currentTarget
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse())
    setAt([point.x, point.y])
  }
  function next() {
    const i = (turn + 1) % PLACES.length
    setTurn(i)
    setAt(PLACES[i])
  }
  return (
    <div className="demo map">
      <svg viewBox="0 0 430 258" onClick={move} role="img" aria-label={t.demos.map.alt}>
        <defs>
          <pattern id="blocks" width="52" height="72" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
            <rect width="52" height="72" fill="#d7e4e8" />
            <path stroke="#fffdf4" strokeWidth="2.5" d="M1 0v72m27-72v72M0 2h52M0 42h52" />
            <path stroke="#b9d3de" d="M15 3v37m24 5v25" />
          </pattern>
        </defs>
        <path fill="url(#blocks)" d="M0 0h430v258H0z" />
        <path fill="#a7d5bb" d="M-5 40 56 20 72 68 25 84 34 114 0 126ZM261 90l48-16 15 42-48 17zM346 236l92-31v53h-80z" />
        <path stroke="#fffdf4" strokeWidth="6" fill="none" d="M-10 148 270 55 350-5M98-10l90 276M318-4l91 270M0 237l433-144M27 260l164-52 245 8" />
        {near.map(({ s }) => <line key={s} x1={at[0]} y1={at[1]} x2={s[0]} y2={s[1]} stroke="#103c67" strokeWidth="1.6" strokeDasharray="4 2" />)}
        {SPOTS.map(s => {
          const rank = near.findIndex(n => n.s === s)
          return (
            <g key={s}>
              <circle cx={s[0]} cy={s[1]} r={rank >= 0 ? 11 : 4.5} fill="#103c67" stroke="#fff" strokeWidth="1.6" />
              {rank >= 0 && <text x={s[0]} y={s[1] + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">{rank + 1}</text>}
            </g>
          )
        })}
        <circle cx={at[0]} cy={at[1]} r="16" fill="#fa5428" opacity=".25" />
        <circle cx={at[0]} cy={at[1]} r="7" fill="#fa5428" stroke="#fff" strokeWidth="2" />
      </svg>
      <span className="map-label">{t.demos.map.sample}</span>
      <button type="button" className="demo-action" onClick={next}><Icon name="refresh" size={16} />{t.demos.map.move}</button>
    </div>
  )
}
