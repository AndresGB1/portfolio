/* La API publica eventos en Kafka y tres consumidores los reciben.
   Es el mismo dibujo del encabezado del perfil de GitHub. */
const IN = 'M92 150H190'
const OUT = ['M310 120C370 120 370 50 430 50', 'M310 150H430', 'M310 180C370 180 370 250 430 250']

function Node({ x, y, w, children }) {
  return (
    <>
      <rect className="node" x={x} y={y - 25} width={w} height="50" rx="10" />
      <text className="node-text" x={x + w / 2} y={y + 6}>{children}</text>
    </>
  )
}

export default function EventDiagram({ label }) {
  return (
    <svg viewBox="-2 20 564 260" role="img" aria-label={label} className="h-auto w-full">
      {[IN, ...OUT].map((d) => <path key={d} className="wire" d={d} />)}
      {[0, 0.8].map((b) => (
        <circle key={b} className="dot" r="5">
          <animateMotion dur="1.6s" begin={`-${b}s`} repeatCount="indefinite" path={IN} />
        </circle>
      ))}
      {OUT.map((d, i) => (
        <circle key={d} className="dot" r="5">
          <animateMotion dur="2.4s" begin={`-${0.3 + i * 0.8}s`} repeatCount="indefinite" path={d} />
        </circle>
      ))}
      <Node x={0} y={150} w={92}>API</Node>
      <rect className="node" x="190" y="96" width="120" height="108" rx="12" />
      {[0, 1, 2].flatMap((row) => [0, 1, 2, 3].map((col) => (
        <rect
          key={`${row}-${col}`}
          className="cell"
          style={{ animationDelay: `${-(2.4 - col * 0.22 - row * 0.35)}s` }}
          x={202 + col * 25} y={109 + row * 29} width="21" height="23" rx="4"
        />
      )))}
      <text className="node-text" x="250" y="230">Kafka</text>
      <Node x={430} y={50} w={130}>Lambda</Node>
      <Node x={430} y={150} w={130}>PostgreSQL</Node>
      <Node x={430} y={250} w={130}>S3</Node>
    </svg>
  )
}
