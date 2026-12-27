import { useEffect, useState } from 'react'
import Icon from './Icon'
import './stack.css'

const layers = [
  {
    name: 'API',
    title: 'The banking API',
    text: 'I reworked how the credit card dashboard calls backend services. Average load time fell from 10 seconds to 1–2.',
    link: 'Compare load times',
    story: 'speed',
  },
  {
    name: 'Security',
    title: 'Request integrity',
    text: 'I added HMAC validation to banking APIs. Change the sample request and see why the signature check fails.',
    link: 'Test a request',
    story: 'security',
  },
  {
    name: 'Data',
    title: 'Device storage',
    text: 'In a refrigerated container, a Raspberry Pi keeps sensor readings locally until the mobile connection returns.',
    link: 'Explore the device',
    story: 'sensors',
  },
] as const
export type Story = (typeof layers)[number]['story'] | 'payments' | 'loans'

const range = (count: number) => Array.from({ length: count }, (_, i) => i)
const plane = 'matrix(1 .5 -1 .5 0 0)'
const slab =
  'M-192 -6 -12 -96Q0 -102 12 -96L192 -6Q204 0 192 6L12 96Q0 102 -12 96L-192 6Q-204 0 -192 -6Z'
const edge = 'M-198 0Q-198 3 -192 6L-12 96Q0 102 12 96L192 6Q198 3 198 0'
const wires = [
  'M-32 344 63 391 132 357 231 406',
  'M-5 456 42 433 109 466 218 411',
  'M104 570 189 527 189 495 273 453',
  'M235 563 284 538 350 571 477 508 477 478 401 440',
  'M700 445 617 403 561 431 466 384',
  'M710 341 647 373 579 339 499 379',
  'M674 538 565 484 510 511 391 451',
]
function Definitions() {
  const colors = {
    metal: ['#c8d6ea', '#f5faff', '#c5d4eb', '#b2c5e0', '#f4f7ff', '#c6d2e9', '#93aacd', '#e6efff'],
    white: ['#e1ebfa', '#ffffff', '#f8fbff', '#ccdcf4'],
    base: ['#8aa6ce', '#d7e4f7', '#adbfdd', '#eff6ff'],
    dark: ['#081839', '#395077', '#142752', '#0b1c42', '#1d3863'],
    blue: ['#0a2ed3', '#1f55ff', '#558cff', '#1238e7', '#061db0'],
    glass: ['#1455ff', '#53a6ff', '#2765ff', '#1035eb', '#497dff'],
    face: ['#89c1ff', '#396dff', '#2049fa', '#0a2fe7'],
  }
  return (
    <defs>
      {Object.entries(colors).map(([id, stops]) => (
        <linearGradient
          key={id}
          id={id}
          x2="1"
          y2={['white', 'base', 'face', 'glass'].includes(id) ? '.65' : '0'}
        >
          {stops.map((color, i) => (
            <stop
              key={i}
              offset={i / (stops.length - 1)}
              stopColor={`var(--chip-${id}-${i}, ${color})`}
            />
          ))}
        </linearGradient>
      ))}
      <filter id="shadow" x="-60%" y="-120%" width="220%" height="340%">
        <feGaussianBlur stdDeviation="15" />
      </filter>
      <filter id="halo" x="-60%" y="-120%" width="220%" height="340%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <radialGradient id="fade">
        <stop offset=".47" stopColor="white" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id="network">
        <ellipse cx="345" cy="350" rx="365" ry="236" fill="url(#fade)" />
      </mask>
    </defs>
  )
}
function Plate({
  depth,
  side,
  face,
  stroke = '#86a2cb',
}: {
  depth: number
  side: string
  face: string
  stroke?: string
}) {
  return (
    <>
      <path d={slab} transform={`translate(0 ${depth})`} fill={`url(#${side})`} stroke={stroke} />
      <path
        d={`${edge}v${depth}Q198 ${depth + 3} 192 ${depth + 6}L12 ${depth + 96}q-12 6 -24 0l-180 -90q-6 -3 -6 -6Z`}
        fill={`url(#${side})`}
        stroke={stroke}
        strokeWidth=".7"
      />
      <path d={slab} fill={`url(#${face})`} stroke={stroke} strokeWidth="1.3" />
      <path d={edge} stroke="#fff" strokeWidth="1.6" fill="none" opacity=".85" />
    </>
  )
}
function Lines() {
  return (
    <g transform={plane}>
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          {range(9).map((i) => {
            const x = 8 * (i - 4),
              y = 47 + [10, 16, 13, 8, 17, 12, 21, 11, 20][i],
              end = x * 2.1
            const path = `M${x} 39V${y}l${end - x} ${Math.abs(end - x) * 0.56}V${90 - (i % 3) * 3}`
            return (
              <g key={i}>
                <path d={path} stroke="var(--chip-trace, #88a5db)" strokeWidth=".9" fill="none" />
                {i % 3 === 1 && (
                  <path
                    d={path}
                    className="pulse"
                    stroke="var(--chip-signal, #1e54ff)"
                    fill="none"
                    strokeWidth="2"
                    style={{ animationDelay: -i * 0.37 + 's' }}
                  />
                )}
                <circle cx={end} cy={90 - (i % 3) * 3} r="1.75" fill="var(--chip-signal, #4b7af9)" />
              </g>
            )
          })}
          {[81, 88].map((x) => (
            <rect key={x} x={x} y={-44} width="3" height="18" rx="1" fill="#9cb5dd" />
          ))}
          <circle cx="85" cy="85" r="5" fill="#c0cfe6" stroke="#879ec2" />
          <path d="M82 85h6" stroke="#6984ae" />
        </g>
      ))}
    </g>
  )
}
function Server() {
  return (
    <g transform="translate(340 378)">
      <path
        d={slab}
        fill="#112e68"
        opacity=".29"
        transform="translate(0 65)"
        filter="url(#shadow)"
      />
      <g transform="translate(0 37)">
        <Plate depth={8} side="metal" face="base" />
      </g>
      <g transform="translate(0 30) scale(.97)">
        <Plate depth={9} side="dark" face="dark" stroke="#4c6392" />
      </g>
      <Plate depth={32} side="metal" face="base" />
      <g transform={plane} stroke="#7697dc" fill="none">
        {range(5).map((i) => (
          <rect
            key={i}
            x={-89 + i * 9}
            y={-89 + i * 9}
            width={178 - i * 18}
            height={178 - i * 18}
            rx={8}
          />
        ))}
      </g>
      <path
        d={slab}
        transform="translate(0 -12) scale(.85)"
        fill="var(--chip-glow, #124bff)"
        opacity=".6"
        filter="url(#shadow)"
      />
      {[0, 1].map((j) => (
        <g key={j} transform={`translate(${j ? 16 : -184} 15) skewY(${j ? -26.565 : 26.565})`}>
          <g transform={j ? 'translate(0 84)' : ''}>
            <rect width="168" height="17" rx="4" fill="#637da8" />
            <rect x="1" y="1" width="166" height="15" rx="3" fill="url(#dark)" />
            {range(j ? 13 : 23).map((i) => (
              <rect key={i} x={8 + i * 5} y="4" width="2" height="9" rx=".8" fill="#060f29" />
            ))}
            {j
              ? range(3).map((i) => (
                  <g key={i} transform={`translate(${79 + i * 29} 3)`}>
                    <rect width="24" height="11" rx="1.3" fill="#091129" stroke="#667799" />
                    <path d="M3 8H21" stroke="#4192ff" strokeDasharray="1.4 1" />
                  </g>
                ))
              : range(3).map((i) => (
                  <circle
                    key={i}
                    className={i === 2 ? 'blink' : ''}
                    cx={133 + i * 12}
                    cy="8.5"
                    r="2.8"
                    fill={i === 0 ? '#40f3d4' : '#74baff'}
                  />
                ))}
          </g>
        </g>
      ))}
    </g>
  )
}
function Security() {
  return (
    <g transform="translate(340 272)">
      <path
        d={slab}
        transform="translate(0 28)"
        fill="var(--chip-glow, #1f50ff)"
        filter="url(#shadow)"
        opacity=".42"
      />
      <g transform="translate(0 20)">
        <Plate depth={5} side="blue" face="face" stroke="#679bff" />
      </g>
      <g transform="translate(0 4)">
        <Plate depth={16} side="glass" face="glass" stroke="var(--chip-stroke, #2a6fff)" />
      </g>
      <path d={slab} fill="url(#glass)" stroke="var(--chip-stroke, #0d45ef)" />
      <path d={slab} transform="scale(.97)" fill="none" stroke="#a7deff" strokeWidth="2" />
      <g transform={plane}>
        {range(17).map((i) => (
          <path
            key={i}
            d={`M-88 ${10 * i - 80}h176 M${10 * i - 80} -88v176`}
            stroke="#b9dfff"
            opacity=".4"
            strokeWidth=".55"
          />
        ))}
        {range(4).map((i) => (
          <rect
            key={i}
            x={-78 + i * 13}
            y={-78 + i * 13}
            width={156 - i * 26}
            height={156 - i * 26}
            fill="none"
            stroke="#b7deff"
            rx={6}
          />
        ))}
      </g>
      <path
        d={edge}
        transform="translate(0 11)"
        fill="none"
        stroke="var(--chip-beam, #a9edff)"
        strokeWidth="2.5"
      />
      <path
        d={edge}
        transform="translate(0 11)"
        fill="none"
        stroke="var(--chip-beam, #97feff)"
        strokeWidth="6"
        filter="url(#halo)"
      />
      <path
        d={slab}
        transform="translate(0 -23) scale(.86)"
        fill="var(--chip-shade, #0717b9)"
        filter="url(#shadow)"
        opacity=".76"
      />
      {[-1, 1].map((sign) => (
        <g key={sign} transform={`scale(${sign},1)`}>
          {range(4).map((i) => (
            <path key={i} d={`M${24 + i * 7} ${87 - i * 3.5}v17`} stroke="#c3e7ff" strokeWidth="2" />
          ))}
        </g>
      ))}
    </g>
  )
}
function Processor() {
  return (
    <g transform="translate(340 151)">
      <Plate depth={18} side="metal" face="white" />
      <path d={edge} transform="translate(0 13)" fill="none" stroke="#94afd4" />
      <path d={slab} transform="scale(.95)" fill="none" stroke="#adc2ea" strokeWidth="1.1" />
      <Lines />
      <path
        d={slab}
        transform="scale(.52)"
        fill="var(--chip-glow, #1147da)"
        filter="url(#shadow)"
        opacity=".75"
      />
      <g transform="translate(0 -10) scale(.46)">
        <Plate depth={22} side="dark" face="base" stroke="#365da8" />
      </g>
      <g transform="translate(0 -29) scale(.43)">
        <Plate depth={43} side="blue" face="face" stroke="var(--chip-stroke, #003bcf)" />
        <path d={slab} transform="scale(.94)" fill="none" stroke="#c3f7ff" strokeWidth="2" />
      </g>
      <g
        transform="translate(0 -30) scale(1 .68)"
        fill="none"
        stroke="white"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m-19-17-20 17 20 17M19-17 39 0 19 17M8-27-8 27" />
      </g>
      <g transform="translate(-175 16) skewY(26.565)">
        {range(9).map((i) => (
          <rect key={i} x={i * 5} y="0" rx="1" width="2" height="8" fill="#758eb8" />
        ))}
      </g>
      <g transform="translate(126 38) skewY(-26.565)">
        {range(5).map((i) => (
          <rect
            key={i}
            x={i * 8}
            y="3"
            rx="1.5"
            width="5"
            height="4"
            fill="var(--chip-signal, #144cff)"
          />
        ))}
      </g>
    </g>
  )
}
function Schematic({ active }: { active: number }) {
  return (
    <svg className="stack-art" aria-hidden="true" viewBox="0 0 680 570">
      <Definitions />
      <g mask="url(#network)">
        {range(13).map((i) => (
          <path
            key={i}
            d={`M-30 ${116 + i * 36}l740 370M710 ${116 + i * 36}l-740 370`}
            fill="none"
            stroke="var(--chip-grid, #b1c3e9)"
            opacity=".45"
            strokeWidth=".8"
          />
        ))}
        {wires.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke="var(--chip-wire, #8aa8ee)" strokeWidth="1.6" />
            <path
              d={d}
              fill="none"
              stroke="var(--chip-signal, #2252ff)"
              strokeWidth="3"
              className="packet"
              style={{ animationDelay: -i * 0.83 + 's' }}
            />
          </g>
        ))}
      </g>
      {[
        [132, 357],
        [109, 466],
        [189, 495],
        [477, 508],
        [561, 431],
        [579, 339],
        [565, 484],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse rx="8" ry="4" fill="#b7d4ff" stroke="#91aff8" />
          <ellipse cy="-2" rx="5" ry="2.8" fill="var(--chip-signal, #285afb)" />
        </g>
      ))}
      <g className={active === 2 ? 'lit' : ''}>
        <Server />
      </g>
      {[275, 151].map((y) => (
        <g key={y}>
          {[-155, -112, 0, 112, 155].map((x) => {
            const h = y + 92 - Math.abs(x) * 0.5
            return (
              <g key={x}>
                <path
                  d={`M${340 + x} ${h}v119`}
                  stroke="var(--chip-via, #3967fb)"
                  strokeDasharray="4 5"
                  opacity=".6"
                />
                <path
                  d={`M${340 + x} ${h}v119`}
                  stroke="var(--chip-signal, #3464ff)"
                  strokeWidth="3"
                  className="pulse"
                  style={{ animationDelay: x / 121 + 's' }}
                />
              </g>
            )
          })}
        </g>
      ))}
      <g className={active === 1 ? 'lit' : ''}>
        <Security />
      </g>
      <g className="hovering">
        <g className={active === 0 ? 'lit' : ''}>
          <Processor />
        </g>
      </g>
      {['M478 110h35l38 -38h20', 'M200 276H144L109 241H91', 'M504 415h26l34 -34h15'].map((d, i) => (
        <g key={d}>
          <path d={d} fill="none" stroke="var(--chip-via, #4d77ed)" strokeWidth="1.25" />
          <circle
            cx={[478, 200, 504][i]}
            cy={[110, 276, 415][i]}
            r="5"
            fill="var(--chip-signal, #2353ff)"
            stroke="white"
            strokeWidth="2"
          />
        </g>
      ))}
    </svg>
  )
}
export default function Stack({ open }: { open: (s: Story) => void }) {
  const [active, setActive] = useState(-1)
  const [paused, setPaused] = useState(false)
  const selected = layers[active]
  useEffect(() => {
    if (!selected) return
    const dismiss = (event: Event) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !(event.target as Element).closest('.stack')
      )
        setActive(-1)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [selected])
  return (
    <div
      className={`stack ${paused ? 'paused' : ''}`}
      onPointerMove={(event) => {
        if (paused || event.pointerType !== 'mouse') return
        const box = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty(
          '--ry',
          ((event.clientX - box.left) / box.width - 0.5) * 10 + 'deg',
        )
        event.currentTarget.style.setProperty(
          '--rx',
          (0.5 - (event.clientY - box.top) / box.height) * 10 + 'deg',
        )
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty('--rx')
        event.currentTarget.style.removeProperty('--ry')
      }}
    >
      <Schematic active={active} />
      {layers.map(({ name }, i) => (
        <button
          key={name}
          className={`pin mono pin-${i}`}
          aria-expanded={active === i}
          onClick={() => setActive(active === i ? -1 : i)}
        >
          {name}
          <Icon name={active === i ? 'close' : 'plus'} size={14} />
        </button>
      ))}
      {selected && (
        <div className="annotation">
          <button className="dismiss" aria-label="Close annotation" onClick={() => setActive(-1)}>
            <Icon name="close" size={17} />
          </button>
          <b>{selected.title}</b>
          <p>{selected.text}</p>
          <button className="row" onClick={() => open(selected.story)}>
            {selected.link}
            <Icon name="next" size={16} />
          </button>
        </div>
      )}
      <button
        className="motion"
        aria-label={paused ? 'Play animation' : 'Pause animation'}
        onClick={() => setPaused(!paused)}
      >
        <Icon name={paused ? 'play' : 'pause'} size={15} />
      </button>
    </div>
  )
}
