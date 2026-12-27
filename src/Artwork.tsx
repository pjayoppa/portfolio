import { useId } from 'react'

const ticks = Array.from({ length: 25 }, (_, i) => i)
export function BankArt() {
  const id = useId()
  return (
    <svg viewBox="0 0 600 320" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'body'} x2="1" y2=".5">
          <stop stopColor="#f4f8ff" />
          <stop offset=".35" stopColor="#708cde" />
          <stop offset=".7" stopColor="#ebfbff" />
          <stop offset="1" stopColor="#536bc2" />
        </linearGradient>
        <linearGradient id={id + 'card'} x2=".9" y2=".65">
          <stop stopColor="#0b2361" />
          <stop offset="1" stopColor="#244cc8" />
        </linearGradient>
        <linearGradient id={id + 'shield'} x2=".9" y2=".85">
          <stop stopColor="#80caff" />
          <stop offset=".55" stopColor="#367aff" />
          <stop offset="1" stopColor="#112ce0" />
        </linearGradient>
        <filter id={id + 'blur'} x="-80%" width="260%" y="-80%" height="260%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <clipPath id={id + 'mask'}>
          <rect width="207" height="120" rx="13" />
        </clipPath>
        <path
          id={id + 'outline'}
          d="M0 -95C25 -76 59 -69 81 -67L80 -13Q80 60 0 98Q-80 60 -80 -13L-81 -67C-59 -69 -25 -76 0 -95Z"
        />
      </defs>
      {ticks.slice(0, 9).map((i) => (
        <ellipse
          key={i}
          cx="307"
          cy="228"
          rx={213 + 18 * i}
          ry={116 + 18 * i}
          transform="rotate(-29 307 228)"
          stroke="#b0dcff"
          opacity=".23"
          strokeWidth=".8"
        />
      ))}
      <g transform="rotate(-11 280 230) translate(145 45)">
        <rect
          y="10"
          width="257"
          height="485"
          rx="46"
          fill="#051750"
          opacity=".35"
          filter={`url(#${id}blur)`}
        />
        <rect
          x="-4"
          y="-3"
          width="262"
          height="490"
          rx="45"
          fill={`url(#${id}body)`}
          stroke="#193578"
          strokeWidth="2"
        />
        <path d="M-5 88v19m0 17v34m0 10v34M259 113v52" stroke="#9bbde2" strokeWidth="3" />
        <rect width="254" height="484" rx="43" fill="#0a102a" />
        <rect x="8" y="8" width="238" height="466" rx="36" fill="#f7faff" />
        <rect x="89" y="15" width="76" height="20" rx="10" fill="#0a102a" />
        <g fill="#101a38" fontFamily="Inter,sans-serif" fontWeight="650">
          <text x="34" y="30" fontSize="11">
            9:41
          </text>
          <path d="M182 28v-2h2v2zm4 0v-4h2v4zm4 0v-6h2v6zm4 0v-8h2v8z" />
          <rect x="204" y="21" width="16" height="7" rx="2" fill="none" stroke="#11172f" />
          <rect x="206" y="23" width="12" height="3" rx="1" />
          <text x="24" y="81" fontSize="23" letterSpacing="-.9">
            My cards
          </text>
          <circle cx="211" cy="73" r="14" fill="#dbe7ff" />
          <text x="205" y="79" fontSize="19" fill="#2751ce">
            +
          </text>
        </g>
        <g transform="translate(23 100)">
          <rect width="207" height="120" rx="13" fill={`url(#${id}card)`} />
          <g clipPath={`url(#${id}mask)`}>
            {ticks.map((i) => (
              <path
                key={i}
                d={`M${i * 7 + 61} -12Q${i * 3 + 160} 41 ${i * 8 + 125} 141`}
                stroke="#74a6ff"
                strokeWidth="1"
                opacity=".6"
              />
            ))}
          </g>
          <rect x="15" y="20" width="27" height="21" rx="5" fill="#f5d99c" />
          <path d="M15 27h8v8h-8m26-8h-8v8h8M24 20v7m7-7v7m-7 8v6m7-6v6" stroke="#ba8b49" />
          <text x="14" y="76" fill="white" fontFamily="monospace" fontSize="15">
            •••• •••• •••• 4821
          </text>
          <text
            x="15"
            y="103"
            fill="white"
            fontFamily="Inter,sans-serif"
            fontSize="9"
            letterSpacing="1.2"
          >
            PJ ABANTE
          </text>
          <circle cx="170" cy="95" r="11" fill="#fff" opacity=".86" />
          <circle cx="183" cy="95" r="11" fill="#fff" opacity=".6" />
        </g>
        {['Pay', 'Activity', 'Settings'].map((s, i) => (
          <g key={s} transform={`translate(${51 + i * 73} 257)`}>
            <circle r="21" fill="#e5edff" />
            <path
              d={['M-7 6 7-6M-4-6H7V5', 'M-9 0h5l4-8 3 15 3-7h4', 'M-8-4H8M-8 4H8M3-7v6m-6 2v6'][i]}
              stroke="#1b4ee4"
              strokeWidth="2"
            />
            <text textAnchor="middle" fill="#10192c" y="40" fontSize="11">
              {s}
            </text>
          </g>
        ))}
      </g>
      <g transform="translate(408 193) rotate(12)">
        <use
          href={'#' + id + 'outline'}
          y="20"
          filter={`url(#${id}blur)`}
          fill="#061c72"
          opacity=".55"
        />
        <use href={'#' + id + 'outline'} x="-7" y="6" fill="#1537a5" stroke="#93caff" strokeWidth="4" />
        <use href={'#' + id + 'outline'} fill={`url(#${id}shield)`} stroke="#f3ffff" strokeWidth="5" />
        <use href={'#' + id + 'outline'} transform="scale(.88)" stroke="#99daff" strokeWidth="2" />
        <path d="M0-90v184Q78 54 78-13L78-64Q31-70 0-90" fill="#1b3fcc" opacity=".25" />
        <path
          d="m-33-3 23 23 42-48"
          stroke="white"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

export function ContainerArt() {
  const id = useId()
  return (
    <svg viewBox="0 0 600 320" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'side'} x2="1" y2="1">
          <stop stopColor="#128779" />
          <stop offset="1" stopColor="#07433f" />
        </linearGradient>
        <linearGradient id={id + 'roof'} x2=".8" y2="1">
          <stop stopColor="#8adacf" />
          <stop offset="1" stopColor="#38a99e" />
        </linearGradient>
        <filter id={id + 'blur'} x="-50%" width="200%" y="-120%" height="340%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      <g
        transform="translate(306 236) matrix(1 .415 -1 .415 0 0)"
        fill="none"
        stroke="#579c9b"
        opacity=".5"
        strokeWidth=".8"
      >
        {ticks.map((i) => (
          <path key={i} d={`M-450 ${i * 32 - 384}h900M${i * 32 - 384} -450v900`} />
        ))}
      </g>
      <path d="m72 188 142-61 312 120-150 76Z" fill="#004844" opacity=".43" filter={`url(#${id}blur)`} />
      <g transform="translate(101 51)">
        <g transform="matrix(1 .415 -1 .415 133 -32)">
          <rect width="270" height="133" fill={`url(#${id}roof)`} stroke="#2f8780" strokeWidth="2" />
          {ticks.map((i) => (
            <path key={i} d={`M${10 + i * 10} 7v119`} stroke="#308e85" strokeWidth="4" />
          ))}
          {ticks.map((i) => (
            <path key={i} d={`M${11 + i * 10} 7v119`} stroke="#8bded4" strokeWidth="2" />
          ))}
          <rect x="3" y="3" width="264" height="127" fill="none" stroke="#b0ede4" strokeWidth="2" />
        </g>
        <g transform="translate(0 23.2) skewY(22.54)">
          <rect width="270" height="120" fill={`url(#${id}side)`} stroke="#094946" strokeWidth="2" />
          {ticks.map((i) => (
            <g key={i} transform={`translate(${12 + i * 10} 7)`}>
              <rect width="6" height="106" rx="2" fill="#033e3c" opacity=".68" />
              <rect width="2" height="106" fill="#66c8b2" opacity=".73" />
            </g>
          ))}
          <path d="M0 5h270M0 114h270M5 0v120M264 0v120" stroke="#138479" strokeWidth="7" />
          <path d="M0 0h270M0 111h270" stroke="#79d4c5" strokeWidth="1.6" />
          <g fill="#fff" fontFamily="monospace" fontSize="8" letterSpacing="1.5">
            <text x="15" y="25">
              RF · 020
            </text>
            <text x="219" y="105">
              45R1
            </text>
          </g>
          <g stroke="#e0fffc" strokeWidth="5" strokeLinecap="round">
            <path d="M135 33v54M112 47l46 26M112 73l46-26M127 39l8 6 8-6M127 81l8-6 8 6M112 57l10-4-2-9M150 76l-2-9 10-4M112 63l10 4-2 9M150 44l-2 9 10 4" />
          </g>
          {[3, 259].map((x) => (
            <path key={x} d={`M${x} 4h7M${x} 116h7`} stroke="#132c32" strokeWidth="5" />
          ))}
        </g>
        <g transform="translate(270 135.25) skewY(-22.54)">
          <rect width="133" height="120" fill="#255c60" stroke="#143537" strokeWidth="2" />
          <rect x="5" y="4" width="123" height="112" fill="#a6c6c8" stroke="#e0f3f3" strokeWidth="2" />
          <rect x="10" y="10" width="113" height="58" fill="#38585d" />
          {[39, 94].map((x) => (
            <g key={x} transform={`translate(${x} 39)`}>
              <circle r="24" fill="#172f38" stroke="#5d8282" strokeWidth="3" />
              {ticks.slice(0, 7).map((i) => (
                <path
                  key={i}
                  d="M0 0q-15-16 0-21l5 5Z"
                  fill="#689294"
                  transform={`rotate(${(i * 360) / 7})`}
                />
              ))}
              {[5, 11, 16, 21].map((r) => (
                <circle key={r} r={r} fill="none" stroke="#10262c" strokeWidth="1.6" />
              ))}
              <circle r="5" fill="#1d4346" />
            </g>
          ))}
          {ticks.slice(0, 8).map((i) => (
            <path key={i} d={`M14 ${76 + i * 4}h63`} stroke="#35595f" strokeWidth="2" />
          ))}
          <rect x="84" y="75" width="34" height="30" fill="#27414c" />
          <rect x="88" y="79" width="26" height="10" fill="#61efe4" />
          <path d="M89 97h24" stroke="#f9d973" strokeWidth="4" strokeDasharray="4 3" />
        </g>
      </g>
      <g fill="none" stroke="#07867a" strokeWidth="2">
        <path d="M337 116V66h31" strokeDasharray="4 4" />
        <circle cx="337" cy="115" r="13" stroke="white" opacity=".6" />
        <circle cx="337" cy="115" r="6" fill="white" strokeWidth="4" />
      </g>
      <g transform="translate(365 42)">
        <rect
          width="134"
          height="48"
          y="6"
          rx="10"
          fill="#186454"
          opacity=".24"
          filter={`url(#${id}blur)`}
        />
        <rect width="134" height="48" rx="10" fill="#f4fffd" />
        <circle cx="18" cy="24" r="5" fill="#05b087" />
        <text x="32" y="31" fill="#0e4844" fontSize="20" letterSpacing="-1" fontWeight="650">
          3.8°C
        </text>
        <path d="M97 31v-4m6 4v-8m6 8V19m6 12V15" stroke="#138474" strokeWidth="3" />
      </g>
    </svg>
  )
}
