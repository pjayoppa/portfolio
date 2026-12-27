import { useEffect, useState } from 'react'
import Icon from '../Icon'

const evidence = {
  'Event log': [
    ['09:40:02', 'Dashboard response · 200 ms'],
    ['09:41:05', 'Database reads up 38×'],
    ['09:41:12', 'GET /api/dashboard · 8,000 ms'],
    ['09:41:15', 'Request timeout · HTTP 504'],
  ],
  Trace: [
    ['Gateway', '30 ms · Route matched'],
    ['API', '105 ms · Build response'],
    ['SQL', '7,865 ms · Read recent activity'],
    ['Total', '8,000 ms'],
  ],
  'Query plan': [
    ['Filter', 'Account ID + date range'],
    ['Scan', '1,200,000 rows read'],
    ['Result', '20 rows returned'],
    ['Index', 'No matching index'],
  ],
}
type Evidence = keyof typeof evidence
const resolved = {
  'Event log': [
    ...evidence['Event log'].slice(-2),
    ['09:42:01', 'Query now uses the new index'],
    ['09:42:03', 'Recovered · 200 ms'],
  ],
  Trace: [
    ['Gateway', '30 ms · Route matched'],
    ['API', '105 ms · Build response'],
    ['SQL', '65 ms · Read recent activity'],
    ['Total', '200 ms'],
  ],
  'Query plan': [
    ['Filter', 'Account ID + date range'],
    ['Seek', '20 rows read'],
    ['Result', '20 rows returned'],
    ['Index', 'Account + date index used'],
  ],
}
const choices = [
  [
    'Raise the timeout',
    'This lets requests wait longer. Inspect the trace to see where those eight seconds went.',
  ],
  [
    'Index the activity query',
    'The query can now find the latest activity for one account without scanning the whole table.',
  ],
  [
    'Add API instances',
    'The API contributes only 105 ms. Check the database operation in the trace.',
  ],
]
const alert = [
  210, 290, 230, 290, 200, 290, 260, 190, 310, 490, 730, 1450, 1880, 3200, 2900, 5100, 6300, 5710,
  6900, 8000,
]
const recovery = [6850, 5420, 2890, 1800, 780, 425, 275, 200]

function Chart({ tick }: { tick: number }) {
  const data = alert.concat(recovery.slice(0, tick))
  const project = (v: number) => 143 - v * 0.016
  const points = data.map((v, i) => [i * (451 / (data.length - 1)), project(v)].join(',')).join(' ')
  const value = data.at(-1)!
  const healthy = tick === recovery.length
  return (
    <div className="metrics">
      <div className="row between">
        <span className="mono">Dashboard latency</span>
        <span className={healthy ? 'good' : 'bad'}>
          {healthy ? 'Recovered' : tick ? 'Recovering' : 'Degraded'}
        </span>
      </div>
      <div className="row chart-summary">
        <strong>{value >= 1000 ? (value / 1000).toFixed(1) + ' s' : value + ' ms'}</strong>
        <span>{Math.round((12 * (value - 200)) / 7800)}% timeouts</span>
      </div>
      <svg
        className={healthy ? 'good' : 'bad'}
        viewBox="0 0 500 174"
        role="img"
        aria-label={
          'Latency from 200 milliseconds to 8 seconds' +
          (healthy ? ' and back to 200 milliseconds' : '')
        }
      >
        <defs>
          <linearGradient id="latency-area" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".35" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {[8000, 6000, 4000, 2000, 0].map((v) => (
          <g key={v}>
            <text x="0" y={project(v) + 4}>
              {v / 1000}s
            </text>
            <path d={'M36 ' + project(v) + 'h455'} stroke="#5a5575" strokeDasharray="2 5" />
          </g>
        ))}
        <g transform="translate(36 0)" className={healthy ? 'good' : 'bad'}>
          <polygon points={'0,143 ' + points + ' 451,143'} fill="url(#latency-area)" />
          <polyline
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="451" cy={project(value)} r="8" fill="currentColor" opacity=".23" />
          <circle cx="451" cy={project(value)} r="4" fill="currentColor" />
        </g>
        <text x="36" y="166">
          09:40
        </text>
        <text x="487" y="166" textAnchor="end">
          {healthy ? '09:42' : '09:41'}
        </text>
      </svg>
    </div>
  )
}

export default function Incident() {
  const [source, setSource] = useState<Evidence>('Event log')
  const [examined, setExamined] = useState(false)
  const [choice, setChoice] = useState<number>()
  const [tick, setTick] = useState(0)
  const healthy = tick === recovery.length
  const fixing = choice === 1 && !healthy
  useEffect(() => {
    if (!fixing) return
    const timer = setTimeout(() => setTick(tick + 1), 300)
    return () => clearTimeout(timer)
  }, [tick, fixing])
  function reset() {
    setChoice(undefined)
    setTick(0)
    setExamined(false)
    setSource('Event log')
  }
  return (
    <div className="lab-grid incident">
      <div className="lab-screen">
        <Chart tick={tick} />
        <div className="evidence">
          <div className="row" role="group" aria-label="Incident evidence">
            {(Object.keys(evidence) as Evidence[]).map((key) => (
              <button
                key={key}
                aria-pressed={source === key}
                onClick={() => {
                  setSource(key)
                  if (key === 'Query plan') setExamined(true)
                }}
              >
                {key}
              </button>
            ))}
          </div>
          <div className="log-lines">
            {(healthy ? resolved[source] : evidence[source]).map(([time, message]) => (
              <div key={time}>
                <span>{time}</span>
                {message}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="lab-notes">
        <span className="mono">Incident 01 &nbsp;/&nbsp; API performance</span>
        <h3>{healthy ? 'Back to 200 ms' : 'Why is the app timing out?'}</h3>
        <p>
          {healthy
            ? 'The dashboard is back within its normal range. Timeouts have stopped.'
            : 'A dashboard request went from 200 ms to eight seconds. Inspect the trace and query plan, then choose a fix.'}
        </p>
        <div className="fixes">
          {choices.map(([label], i) => (
            <button
              className="row between"
              key={label}
              aria-pressed={choice === i}
              disabled={healthy || fixing}
              onClick={() => {
                if (i === 1 && !examined) {
                  setSource('Query plan')
                  setExamined(true)
                  setChoice(undefined)
                  return
                }
                if (i === 1) setSource('Event log')
                setChoice(i)
              }}
            >
              {i === 1 && !examined ? 'Inspect the query plan' : label}
              <Icon name={choice === i ? (i === 1 ? 'check' : 'close') : 'next'} size={16} />
            </button>
          ))}
        </div>
        <p role="status" className="outcome">
          {fixing
            ? 'Applying the index and checking response times…'
            : choice !== undefined
              ? choices[choice][1]
              : examined
                ? 'The query reads 1.2 million rows to return just 20. Which change reduces that work?'
                : 'Explore a fictional incident with sample logs.'}
        </p>
        <button className="subtle row" onClick={reset}>
          <Icon name="reset" size={15} /> Restart incident
        </button>
      </div>
    </div>
  )
}
