export default function Board() {
  return (
    <svg className="board" viewBox="0 0 220 150" aria-label="Illustrated Raspberry Pi" role="img">
      <rect x="3" y="8" width="200" height="140" rx="10" fill="#063834" />
      <rect
        x="3"
        y="3"
        width="200"
        height="140"
        rx="10"
        fill="#137a65"
        stroke="#61b297"
        strokeWidth="2"
      />
      <g stroke="#65bf99" strokeWidth=".8" fill="none" opacity=".65">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${i * 5 + 36} 21v19l16 16v22l-12 12v19h61l12 -12V${121 - i * 6}h66`} />
        ))}
      </g>
      {[14, 141].map((x) =>
        [14, 132].map((y) => (
          <circle
            key={x + '-' + y}
            cx={x}
            cy={y}
            r="5"
            fill="#133442"
            stroke="#f8d491"
            strokeWidth="2"
          />
        )),
      )}
      <rect x="25" y="7" width="106" height="14" fill="#153830" />
      {Array.from({ length: 20 }, (_, i) => (
        <path key={i} d={`M${29 + i * 5} 9v3m0 3v3`} stroke="#ebbd67" strokeWidth="3" />
      ))}
      <rect x="48" y="43" width="52" height="52" rx="2" fill="#17322e" />
      <rect x="53" y="48" width="42" height="42" fill="#cbded9" rx="2" />
      <text x="74" y="72" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#143e41">
        CPU
      </text>
      <text x="16" y="116" fontSize="10" fontFamily="monospace" fill="#defffb">
        Raspberry Pi
      </text>
      {[11, 57, 103].map((y) => (
        <g key={y}>
          <rect x="169" y={y} width="46" height="35" rx="2" fill="#91a6aa" />
          <rect x="168" y={y} width="45" height="31" rx="2" fill="#e3ebed" />
          <path d={`M208 ${y + 3}v25`} stroke="#889ba9" strokeWidth="3" />
        </g>
      ))}
      {[31, 63, 97].map((x) => (
        <rect key={x} x={x} y="127" width="24" height="20" rx="2" fill="#c9d7d7" />
      ))}
      <path
        d="M8 38h23m-23 6h23m-23 6h23M113 80h39m-39 9h39m-39 9h39"
        stroke="#202e30"
        strokeWidth="5"
      />
      <rect x="117" y="35" width="28" height="28" fill="#162c34" />
      <circle cx="17" cy="86" r="4" fill="#9bff93" className="blink" />
    </svg>
  )
}
