import Board from './Board'
import Icon from './Icon'

const row = Array.from({ length: 8 }, (_, i) => i)
export function Hardware({ online, booting }: { online: boolean; booting: boolean }) {
  return (
    <div className={'assembly' + (booting ? ' booting' : '')}>
      <svg
        viewBox="0 0 620 350"
        role="img"
        aria-label="Exploded view of a monitoring assembly with GPIO cabling and a SIM7600 modem"
      >
        <g transform="translate(80 85) skewY(9)">
          <rect
            x="-20"
            y="-40"
            width="470"
            height="230"
            rx="16"
            fill="#0a2330"
            stroke="#3a6368"
            strokeWidth="3"
          />
          <rect
            x="-20"
            y="-46"
            width="470"
            height="230"
            rx="16"
            fill="#244d54"
            stroke="#688d8a"
            strokeWidth="2"
          />
          <rect
            x="-12"
            y="-38"
            width="454"
            height="214"
            rx="12"
            fill="#12343c"
            stroke="#436e71"
            strokeWidth="2"
          />
          {[0, 427].map((x) =>
            [-25, 162].map((y) => (
              <g key={x + '-' + y} transform={'translate(' + x + ' ' + y + ')'}>
                <circle r="7" fill="#97aeb6" />
                <path d="M-4 0h8M0 -4v8" stroke="#163645" strokeWidth="2" />
              </g>
            )),
          )}
          <rect x="288" y="8" width="128" height="125" rx="8" fill="#10223b" />
          <rect
            x="288"
            y="1"
            width="128"
            height="125"
            rx="8"
            fill="#235b9c"
            stroke="#6286bf"
            strokeWidth="2"
          />
          <rect x="308" y="30" width="90" height="73" rx="3" fill="#859ab6" />
          <rect x="308" y="26" width="90" height="73" rx="3" fill="#d8e3eb" />
          <text
            x="353"
            y="57"
            textAnchor="middle"
            fontFamily="monospace"
            fontWeight="bold"
            fontSize="14"
            fill="#1c364d"
          >
            SIM7600
          </text>
          <path d="M322 77h62" stroke="#254354" strokeWidth="14" strokeDasharray="1 3 3 1 1 2" />
          {row.map((i) => (
            <path
              key={i}
              d={'M294 ' + (15 + i * 13) + 'h6m104 0h6'}
              stroke="#f0d399"
              strokeWidth="4"
            />
          ))}
          <circle cx="399" cy="114" r="4" fill={online ? '#6effc8' : '#ffbf7d'} />
          {[323, 381].map((x) => (
            <g key={x}>
              <rect
                x={x}
                y="-66"
                width="10"
                height="81"
                rx="5"
                fill="#061e2c"
                stroke="#58818b"
                strokeWidth="1.4"
              />
              <rect x={x - 3} y="-7" width="16" height="20" fill="#d5a04f" />
            </g>
          ))}
          {['#ff9354', '#71e8c8', '#f2d47e', '#e58ab3'].map((color, i) => (
            <path
              key={i}
              d={
                'M' +
                (108 + i * 9) +
                ' -12v-24q0 -16 17 -16h' +
                (99 + i * 5) +
                'q19 0 19 25V' +
                (20 + i * 13) +
                'Q' +
                (244 + i * 14) +
                ' ' +
                (38 + i * 13) +
                ' 296 ' +
                (41 + i * 13)
              }
              fill="none"
              stroke={color}
              strokeWidth="4"
            />
          ))}
        </g>
        <path
          d="M100 95V36h45M448 280v35h36"
          stroke="#7ee9d2"
          strokeWidth="1.4"
          fill="none"
          strokeDasharray="4 4"
        />
        <g fill="#d1fffa" fontFamily="monospace" fontSize="15">
          <text x="153" y="40">
            GPIO
          </text>
          <text x="491" y="320">
            LTE + GPS
          </text>
        </g>
      </svg>
      <Board />
      {booting && (
        <div className="boot-screen">
          <Icon name="reset" size={25} />
          Restarting Pi…
        </div>
      )}
    </div>
  )
}

// Simulated camera view. No video, network connection or media permissions.
export function CameraView({ photo }: { photo: number }) {
  return (
    <div className="feed">
      <svg
        viewBox="0 0 600 330"
        role="img"
        aria-label="Illustration of a trolley moving between produce crates"
      >
        <defs>
          <linearGradient id="floor" x2="0" y2="1">
            <stop stopColor="#638994" />
            <stop offset="1" stopColor="#adc2c3" />
          </linearGradient>
          <pattern id="rack" width="46" height="31" patternUnits="userSpaceOnUse">
            <rect
              x="1"
              y="1"
              width="44"
              height="29"
              fill="#3f7676"
              stroke="#193e4a"
              strokeWidth="2"
            />
            <path
              d="M4 5h38M5 13h36m-36 7h36"
              stroke="#112f3e"
              strokeWidth="5"
              strokeDasharray="7 3"
            />
            <path d="M0 2h46" stroke="#8cb6b1" strokeWidth="3" />
          </pattern>
        </defs>
        <rect width="600" height="330" fill="#b8d0d3" />
        <path d="M0 0H600L386 96H214Z" fill="#779aa0" />
        <path d="M0 330H600L386 205H214Z" fill="url(#floor)" />
        <path d="M0 0V330L214 205V96ZM600 0V330L386 205V96Z" fill="#90abb1" />
        {row.map((i) => (
          <g key={i}>
            <path d={'M' + (i * 90 - 15) + ' 330 300 152'} stroke="#516977" fill="none" />
            <path d={'M' + (i * 90 - 15) + ' 0 300 152'} stroke="#526e7b" fill="none" />
          </g>
        ))}
        <rect
          x="214"
          y="96"
          width="172"
          height="110"
          fill="#d6e0dc"
          stroke="#506d78"
          strokeWidth="4"
        />
        <path d="M300 96v109M230 110v86M370 110v86" stroke="#748b96" strokeWidth="4" />
        {[0, 1].map((i) => (
          <g key={i} transform={i ? 'translate(600 0) scale(-1 1)' : ''}>
            <path d="M128 0 240 72" stroke="#daffff" strokeWidth="9" />
            {[2, 1, 0].map((q) => (
              <g
                key={q}
                transform={
                  'translate(' +
                  (q * 75 - 24) +
                  ' ' +
                  (105 + q * 5) +
                  ') scale(' +
                  (1.52 - q * 0.42) +
                  ')'
                }
              >
                <rect width="118" height="146" fill="url(#rack)" />
                <path d="M0 146h118" stroke="#483f38" strokeWidth="9" />
              </g>
            ))}
          </g>
        ))}
        <g className={photo && photo < 5 ? 'trolley moved' : 'trolley'}>
          <ellipse cx="0" cy="15" rx="65" ry="9" fill="#14333d" opacity=".32" />
          <circle r="9" cx="-42" cy="6" fill="#122530" />
          <circle r="9" cx="42" cy="6" fill="#122530" />
          <rect x="-56" width="112" y="-8" height="12" fill="#263c46" />
          <path d="M-42 0v-100h84V0" stroke="#31414b" strokeWidth="7" fill="none" />
          <rect
            x="-52"
            y="-76"
            width="104"
            height="69"
            fill="#d69a51"
            stroke="#7d532f"
            strokeWidth="3"
          />
          <rect x="-10" y="-75" width="20" height="66" fill="#e6c391" />
          <rect x="15" y="-42" width="26" height="18" fill="#fff4d7" />
          {photo > 0 && photo < 5 && (
            <rect
              x="-70"
              y="-119"
              width="140"
              height="149"
              stroke="#ffbc4b"
              strokeWidth="3"
              fill="none"
              strokeDasharray="14 5"
            />
          )}
        </g>
        <rect width="600" height="330" fill="#003340" opacity=".17" />
        <path
          d="M20 50V20h30M550 20h30v30M20 280v30h30M550 310h30v-30"
          stroke="#fff"
          strokeWidth="2"
          fill="none"
        />
      </svg>
      <div className="mono">
        CAM 01 &nbsp; / &nbsp; {photo && photo < 5 ? 'Motion captured' : 'Monitoring'}
      </div>
    </div>
  )
}
