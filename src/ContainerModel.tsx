import { memo, useRef, useState, type ReactNode } from 'react'
import Icon from './Icon'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
type Point = [number, number, number]
type Surface = 'front' | 'end' | 'top'

// Orthographic projection in model coordinates. The camera stays in the
// front-right quadrant so the visible face order remains stable as it turns.
function projection(yaw: number) {
  const a = (yaw * Math.PI) / 180
  const c = Math.cos(a),
    s = Math.sin(a)
  const u = 0.335,
    v = Math.sqrt(1 - u * u)
  function point(x: number, y: number, z: number) {
    x -= 238
    y -= 97
    z -= 97
    return [320 + c * x + s * y, 202 + u * (s * x - c * y) - v * z]
  }
  function face(plane: Surface, x: number, y: number, z: number) {
    const [px, py] = point(x, y, z)
    const basis =
      plane === 'top'
        ? [c, s * u, s, -c * u]
        : plane === 'front'
          ? [c, s * u, 0, v]
          : [s, -c * u, 0, v]
    return 'matrix(' + [...basis, px, py].join(' ') + ')'
  }
  function box(p: Point, size: Point, colors: string[], detail?: ReactNode) {
    const [x, y, z] = p,
      [w, d, h] = size
    return (
      <g>
        <g transform={face('front', x, y, z + h)}>
          <rect width={w} height={h} fill={colors[0]} />
          {detail}
        </g>
        <rect transform={face('end', x + w, y, z + h)} width={d} height={h} fill={colors[1]} />
        <rect transform={face('top', x, y, z + h)} width={w} height={d} fill={colors[2]} />
      </g>
    )
  }
  return { point, face, box }
}

function Fan({ x }: { x: number }) {
  return (
    <g transform={'translate(' + x + ' 51)'}>
      <circle r="39" fill="#293945" stroke="#85999e" strokeWidth="2" />
      <circle r="35" fill="#081c29" />
      <g className="condenser">
        {range(7).map((i) => (
          <path
            key={i}
            d="M0 0C-11-14 -8-36 3-32L16-26Q4-22 2 0Z"
            fill="#94b2b5"
            transform={'rotate(' + (i * 360) / 7 + ')'}
          />
        ))}
      </g>
      {range(6).map((i) => (
        <circle key={i} r={9 + i * 5} fill="none" stroke="#162e36" strokeWidth="2" />
      ))}
      <path d="M-36 0H36M0 -36V36M-25-25L25 25M-25 25 25-25" stroke="#132f36" strokeWidth="2" />
      <circle r="9" fill="#536d77" stroke="#051c23" strokeWidth="3" />
    </g>
  )
}

const steel = ['#dceaea', '#90a7ad', '#fbffff']
const base = ['#3f6871', '#294451', '#749295']
const pins = [
  { id: 'camera', label: 'Inspect camera', icon: 'camera', at: [48, 146, 164] },
  { id: 'board', label: 'Inspect Raspberry Pi', icon: 'cpu', at: [337, 12, 105] },
  { id: 'sync', label: 'Inspect LTE link', icon: 'signal', at: [387, 142, 198] },
  { id: 'transit', label: 'Inspect movement sensors', icon: 'pin', at: [144, 12, 42] },
] as const

type Props = {
  select: (key: (typeof pins)[number]['id']) => void
  moving: boolean
  offline: boolean
  closed: boolean
  setClosed: (value: boolean) => void
}
export default function ContainerModel({ select, moving, offline, closed, setClosed }: Props) {
  const [yaw, setYaw] = useState(33)
  const drag = useRef<{ start: number; angle: number } | null>(null)
  const rotate = (degrees: number) => setYaw(Math.round(Math.max(14, Math.min(66, degrees))))
  const { point } = projection(yaw)
  return (
    <>
      <div className="model-scene">
        <div className={'model-object' + (moving ? ' in-transit' : '')}>
          <div
            className="model-drag"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = { start: e.clientX, angle: yaw }
            }}
            onPointerMove={(e) => {
              if (drag.current)
                rotate(
                  drag.current.angle +
                    ((e.clientX - drag.current.start) * 105) / e.currentTarget.clientWidth,
                )
            }}
            onLostPointerCapture={() => {
              drag.current = null
            }}
          >
            <Container yaw={yaw} closed={closed} offline={offline} />
          </div>
          {!closed &&
            pins.map(({ id, icon, label, at }) => {
              const [x, y] = point(at[0], at[1], at[2])
              return (
                <button
                  key={id}
                  aria-label={label}
                  title={label}
                  className="model-pin"
                  style={{ left: x / 6.4 + '%', top: y / 4 + '%' }}
                  onClick={() => select(id)}
                >
                  <Icon name={icon} size={17} />
                </button>
              )
            })}
        </div>
      </div>
      <div className="model-controls row between">
        <div className="row">
          <button aria-label="Rotate left" disabled={yaw === 14} onClick={() => rotate(yaw - 10)}>
            <Icon name="back" size={15} />
          </button>
          <button className="mono" aria-label="Reset rotation" onClick={() => setYaw(33)}>
            {yaw}°
          </button>
          <button aria-label="Rotate right" disabled={yaw === 66} onClick={() => rotate(yaw + 10)}>
            <Icon name="next" size={15} />
          </button>
        </div>
        <button className="row" onClick={() => setClosed(!closed)}>
          <Icon name="cube" size={15} />
          {closed ? 'Show cutaway' : 'Show exterior'}
        </button>
      </div>
    </>
  )
}

const Container = memo(function Container({
  yaw,
  closed,
  offline,
}: {
  yaw: number
  closed: boolean
  offline: boolean
}) {
  const { box, face } = projection(yaw)
  return (
    <svg
      viewBox="0 0 640 400"
      role="img"
      aria-label={
        closed
          ? 'Refrigerated container exterior'
          : 'Refrigerated container cutaway with produce crates, monitoring device, camera and cooling unit'
      }
    >
      <defs>
        <linearGradient id="cold-wall" x2="0" y2="1">
          <stop stopColor="#f2ffff" />
          <stop offset="1" stopColor="#8faeb3" />
        </linearGradient>
        <linearGradient id="cold-panel" x2="0" y2="1">
          <stop stopColor="#f3ffff" />
          <stop offset=".78" stopColor="#d1e0e2" />
          <stop offset="1" stopColor="#92a8ad" />
        </linearGradient>
        <linearGradient id="cold-shadow">
          <stop stopColor="#193038" stopOpacity=".38" />
          <stop offset="1" stopColor="#193038" stopOpacity="0" />
        </linearGradient>
        <pattern id="caution" width="16" height="8" patternUnits="userSpaceOnUse">
          <rect width="16" height="8" fill="#f7b34b" />
          <path d="M-4 8 4 0H12L4 8Z" fill="#223439" />
        </pattern>
        <pattern id="slots" width="15" height="9" patternUnits="userSpaceOnUse">
          <rect x="2" y="2" width="11" height="4" rx="1.5" fill="#102b36" opacity=".62" />
        </pattern>
        <pattern id="ribbing" width="17" height="20" patternUnits="userSpaceOnUse">
          <rect width="17" height="20" fill="#dbe9ec" />
          <rect width="7" height="20" fill="#96b4bc" />
          <rect x="6" width="3" height="20" fill="#b5c9d2" />
          <rect x="9" width="2" height="20" fill="#fff" />
        </pattern>
      </defs>
      <g transform={face('top', 0, 0, -3)}>
        <rect
          x="-3"
          y="-3"
          width="489"
          height="206"
          fill="#011219"
          opacity=".7"
          style={{ filter: 'blur(9px)' }}
        />
      </g>
      {box([0, 0, 0], [476, 194, 11], base)}
      {box([2, 0, 11], [472, 194, 5], steel)}
      <g transform={face('top', 0, 0, 16)}>
        {range(23).map((i) => (
          <path key={i} d={'M0 ' + i * 8 + 'h462'} stroke="#a2bdc2" strokeWidth="2" />
        ))}
      </g>
      {!closed && (
        <g className="reveal-interior">
          {box([0, 0, 16], [7, 194, 170], steel)}
          <g transform={face('end', 7, 0, 186)}>
            <rect width="194" height="170" fill="#92aeb4" />
            {range(11).map((i) => (
              <path key={i} d={'M' + (8 + i * 17) + ' 10v150'} stroke="#627f87" strokeWidth="3" />
            ))}
          </g>
          {box(
            [7, 185, 16],
            [442, 9, 170],
            ['url(#cold-wall)', steel[1], steel[2]],
            <>
              {range(29).map((i) => (
                <path
                  key={i}
                  d={'M' + (6 + i * 15) + ' 5v160'}
                  stroke="#617f84"
                  strokeWidth="1.5"
                  opacity=".4"
                />
              ))}
              <rect y="32" width="440" height="3" fill="#efffff" />
              <rect y="12" width="440" height="5" fill="#6a9299" />
              <path d="M32 18H357V50H421" fill="none" stroke="#153f49" strokeWidth="4" />
              <path
                d="M32 18H357V50H421"
                fill="none"
                stroke="#43fff3"
                strokeWidth="2"
                className="wire-light"
              />
              <rect x="18" y="10" width="80" height="20" fill="#334c5d" />
              <rect x="22" y="14" width="72" height="12" fill="#f8ffff" />
            </>,
          )}
          {box([0, 184, 184], [461, 10, 10], steel)}
          {box([0, 0, 184], [10, 194, 10], steel)}
          {box(
            [30, 150, 139],
            [28, 30, 27],
            steel,
            <>
              <rect x="3" y="3" width="22" height="21" rx="8" fill="#102332" />
              <circle cx="14" cy="13" r="6" stroke="#5c98ca" strokeWidth="2" />
              <circle cx="17" cy="9" r="2" fill="white" />
            </>,
          )}
          {box(
            [10, 20, 16],
            [280, 145, 11],
            ['#a77449', '#866246', '#d1ab77'],
            <path d="M15 6h250" stroke="#533d31" strokeDasharray="38 12" strokeWidth="6" />,
          )}
          {[104, 28].map((y) =>
            [20, 109, 198].map((x, i) => {
              const height = (y === 104 ? [3, 2, 3] : [1, 2, 1])[i]
              const color =
                (i + (y === 104 ? 1 : 0)) % 2 === 0
                  ? ['#ef9a31', '#ab541d', '#ffcb63']
                  : ['#18917b', '#135b56', '#63cabb']
              return (
                <g key={x + '-' + y}>
                  {range(height).map((k) => (
                    <g key={k}>
                      {box(
                        [x, y, 27 + k * 36],
                        [82, 65, 36],
                        color,
                        <>
                          <rect x="3" y="6" width="76" height="26" fill="url(#slots)" />
                          <rect y="1" width="82" height="3" fill={color[2]} />
                          <rect x="30" y="4" rx="2" width="21" height="5" fill="#102930" />
                        </>,
                      )}
                      <g transform={face('end', x + 82, y, 63 + k * 36)}>
                        <rect x="3" y="6" width="59" height="26" fill="url(#slots)" />
                        <rect y="1" width="65" height="3" fill={color[0]} />
                      </g>
                    </g>
                  ))}
                  <g transform={face('top', x, y, 27 + height * 36)}>
                    <rect x="4" y="4" width="74" height="57" fill="#243b35" />
                    {range(12).map((j) => (
                      <circle
                        key={j}
                        cx={14 + (j % 4) * 18}
                        cy={14 + Math.floor(j / 4) * 18}
                        r="9.4"
                        fill={i === 1 ? '#ffc342' : '#9fca53'}
                        stroke={i === 1 ? '#dc6e21' : '#4f8a31'}
                        strokeWidth="2"
                      />
                    ))}
                  </g>
                </g>
              )
            }),
          )}
          {box([432, 0, 16], [29, 194, 171], base)}
          {box(
            [317, 18, 16],
            [115, 125, 125],
            steel,
            <>
              <rect x="5" y="6" width="105" height="112" fill="#1f424f" />
              <rect x="13" y="15" width="60" height="60" fill="#159574" />
              <rect x="20" y="22" width="24" height="24" fill="#c3d7d9" />
              <rect x="50" y="39" width="15" height="29" fill="#193440" />
              <rect x="82" y="12" width="19" height="56" fill="#d3e1d2" />
              <path d="M25 30h-9v76h69V37" stroke="#f8bf66" strokeWidth="3" fill="none" />
              <path d="M45 62v32h50V53" stroke="#ec7258" strokeWidth="3" fill="none" />
              <circle cx="80" cy="80" r="5" fill={offline ? '#fda754' : '#69ffad'} />
            </>,
          )}
          {box([357, 46, 141], [46, 72, 9], base)}
          {[366, 390].map((x) => (
            <g key={x}>{box([x, 96, 150], [5, 5, 60], ['#24424c', '#0a242a', '#7b9ca6'])}</g>
          ))}
          <g transform={face('front', 0, 18, 190)}>
            <path d="M408 81H426V50H456" stroke="#062d39" strokeWidth="5" fill="none" />
            <path
              d="M408 81H426V50H456"
              stroke="#60fff0"
              strokeWidth="2"
              fill="none"
              className="wire-light"
            />
          </g>
          {box([0, 0, 16], [10, 9, 177], steel)}
        </g>
      )}
      {closed && (
        <g>
          {box(
            [0, 0, 16],
            [460, 194, 176],
            ['url(#ribbing)', base[1], '#c3d4d7'],
            <>
              <rect width="460" height="176" fill="url(#cold-panel)" opacity=".34" />
              <rect x="0" y="4" width="460" height="5" fill="#f2ffff" />
              <rect x="0" y="160" width="460" height="12" fill="#8da8ae" />
              <rect x="140" y="52" width="173" height="62" fill="#f8ffff" stroke="#8197a0" />
              <text
                x="226"
                y="83"
                textAnchor="middle"
                fontSize="23"
                fontWeight="750"
                fill="#10505a"
              >
                ZEPH C
              </text>
              <text
                x="226"
                y="99"
                textAnchor="middle"
                fontSize="9"
                letterSpacing="2"
                fill="#40737b"
              >
                COLD STORAGE
              </text>
            </>,
          )}
          <g transform={face('top', 0, 0, 192)}>
            <rect x="8" y="8" width="444" height="178" fill="url(#ribbing)" />
          </g>
        </g>
      )}
      {box([451, 0, 16], [25, 194, 178], steel)}
      <g transform={face('end', 476, 0, 194)}>
        <rect width="194" height="182" fill="#8ca4af" />
        <rect x="6" y="5" width="182" height="173" fill="url(#cold-panel)" />
        <rect x="12" y="10" width="170" height="83" fill="#344b57" rx="4" />
        <Fan x={55} />
        <Fan x={139} />
        <rect x="13" y="100" width="110" height="64" fill="#324a52" />
        {range(12).map((i) => (
          <path key={i} d={'M15 ' + (102 + i * 5) + 'h106'} stroke="#8ba6a8" strokeWidth="2" />
        ))}
        <rect x="130" y="100" width="47" height="64" fill="#162f3a" rx="2" />
        <rect x="135" y="106" width="37" height="17" fill="#67f4da" rx="1" />
        <path d="M136 133h38M136 143h38" stroke="#c2e6d9" strokeWidth="6" strokeDasharray="9 4" />
        <path d="M136 155h20" stroke="#ff9e41" strokeWidth="4" />
        <rect y="170" width="194" height="8" fill="url(#caution)" />
        <rect width="15" height="178" fill="url(#cold-shadow)" />
      </g>
      {box([0, -1, 9], [476, 8, 10], steel)}
      {[0, 457].map((x) => (
        <g key={x}>
          {[0, 180].map((z) => (
            <g key={z}>
              {box(
                [x, -2, z],
                [19, 12, 14],
                base,
                <rect x="4" y="4" width="10" height="5" rx="2" fill="#10222b" />,
              )}
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
})
