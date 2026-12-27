import { verifyExample, initialDevice, sample } from './simulation'
import { useEffect, useRef, useState } from 'react'
import Icon, { type SymbolName } from './Icon'
import type { Story } from './Stack'
import './studio.css'

type Step = { icon: SymbolName; title: string; status: string }
function Flow({ steps, index, blocked = false }: { steps: Step[]; index: number; blocked?: boolean }) {
  return (
    <ol className="flow" aria-label="Data flow">
      {steps.map(({ icon, title, status }, i) => (
        <li
          key={title}
          className={
            i === index && blocked ? 'blocked' : i < index ? 'done' : i === index ? 'active' : ''
          }
        >
          <span>
            <Icon name={i === index && blocked ? 'close' : icon} size={21} />
          </span>
          <b>{title}</b>
          <small>{status}</small>
        </li>
      ))}
    </ol>
  )
}
function Phone({
  ready,
  children,
  placeholder,
}: {
  ready: boolean
  children?: React.ReactNode
  placeholder?: string
}) {
  return (
    <div className="phone">
      <div className="row between">
        <b>9:41</b>
        <i />
        <Icon name="signal" size={14} />
      </div>
      <h4>My cards</h4>
      <div className={ready ? 'miniCard' : 'miniCard waiting'}>
        {ready ? (
          <>
            <div className="row between">
              <i />
              <Icon name="shield" size={18} />
            </div>
            <b>•••• &nbsp; •••• &nbsp; •••• &nbsp; 4821</b>
            <small>PJ ABANTE</small>
          </>
        ) : (
          <span>{placeholder ?? 'Loading…'}</span>
        )}
      </div>
      {children}
      <div className="home-line" />
    </div>
  )
}

type RequestState = 'idle' | 'sign' | 'verify' | 'passed' | 'rejected' | 'error'
function Security() {
  const [changed, setChanged] = useState(false)
  const [stage, setStage] = useState<RequestState>('idle')
  const busy = stage === 'sign' || stage === 'verify'
  const passed = stage === 'passed',
    rejected = stage === 'rejected'
  const received = changed ? '9035' : '4821'
  const messages = {
    idle: 'Choose a request, then send it to follow the check.',
    sign: 'Signing the original request for card 4821…',
    verify: 'Comparing the signature against the received message…',
    passed: 'Accepted. The message matches the signature. The demo returns the card details.',
    rejected:
      'Rejected. The card ID changed after signing. The demo stops before reading any card data.',
    error: 'The signature check needs Web Crypto. Try HTTPS or open the site on localhost.',
  }
  useEffect(() => {
    if (stage === 'sign') {
      const timer = setTimeout(() => setStage('verify'), 850)
      return () => clearTimeout(timer)
    }
    if (stage === 'verify') {
      let cancelled = false
      const timer = setTimeout(() => {
        verifyExample(changed)
          .then((ok) => {
            if (!cancelled) setStage(ok ? 'passed' : 'rejected')
          })
          .catch(() => {
            if (!cancelled) setStage('error')
          })
      }, 950)
      return () => {
        cancelled = true
        clearTimeout(timer)
      }
    }
  }, [stage, changed])
  return (
    <>
      <div className="stage bank-stage">
        <Phone
          ready={passed}
          placeholder={rejected ? 'Access blocked' : busy ? 'Checking…' : 'Card •• 4821'}
        >
          <div className="phone-note">
            {passed
              ? 'Card details loaded'
              : rejected
                ? 'Request declined'
                : busy
                  ? 'Checking request…'
                  : 'Request card details'}
          </div>
        </Phone>
        <div className={`payload ${busy ? 'sending' : ''}`}>
          <span className="mono">Request preview</span>
          <div>
            <small>Signed message</small>
            <code>card=4821</code>
          </div>
          <div>
            <small>{busy || passed || rejected ? 'Received message' : 'Message to send'}</small>
            <code className={changed ? 'amber' : ''}>card={received}</code>
          </div>
          <span className="mono row">
            <Icon name="shield" size={16} />
            HMAC-SHA256
          </span>
        </div>
      </div>
      <div className="console">
        <Flow
          index={passed ? 3 : stage === 'verify' || rejected ? 1 : stage === 'sign' ? 0 : -1}
          blocked={rejected}
          steps={[
            {
              icon: 'phone',
              title: 'Client',
              status: stage === 'idle' ? 'Ready' : stage === 'sign' ? 'Signing' : 'Signed',
            },
            {
              icon: 'shield',
              title: 'API check',
              status: passed
                ? 'Verified'
                : rejected
                  ? 'Mismatch'
                  : stage === 'verify'
                    ? 'Verifying'
                    : 'Waiting',
            },
            {
              icon: 'server',
              title: 'Card service',
              status: passed ? 'Data returned' : rejected ? 'Skipped' : 'Waiting',
            },
          ]}
        />
        <div className="row between controls">
          <div className="choices row" role="group" aria-label="Request type">
            {[false, true].map((v) => (
              <button
                key={String(v)}
                aria-pressed={changed === v}
                disabled={busy}
                onClick={() => {
                  setChanged(v)
                  setStage('idle')
                }}
              >
                {v ? 'Modified' : 'Original'}
              </button>
            ))}
          </div>
          <button className="btn" onClick={() => setStage('sign')} disabled={busy}>
            {busy ? 'Checking…' : 'Send request'} <Icon name="next" size={17} />
          </button>
        </div>
        <p className="notice" role="status">
          {messages[stage]}
        </p>
      </div>
    </>
  )
}
function Performance() {
  const [progress, setProgress] = useState(0)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running) return
    const start = performance.now()
    const timer = setInterval(() => {
      const value = Math.min(10, (performance.now() - start) / 1000)
      setProgress(value)
      if (value >= 10) setRunning(false)
    }, 50)
    return () => clearInterval(timer)
  }, [running])
  return (
    <>
      <div className="stage race">
        {[10, 1.5].map((target, i) => (
          <div key={target}>
            <div className="mono">{i ? 'Optimized' : 'Before'}</div>
            <Phone ready={progress >= target} placeholder={running ? 'Loading…' : 'Card •• 4821'}>
              <div className="phone-note">
                {progress >= target ? 'Loaded' : running ? 'Fetching details…' : 'Ready'}
              </div>
            </Phone>
          </div>
        ))}
      </div>
      <div className="console">
        {[10, 1.5].map((target, i) => (
          <div className="meter" key={target}>
            <span>{i ? 'Optimized' : 'Before'}</span>
            <div>
              <i style={{ width: 100 * Math.min(1, progress / target) + '%' }} />
            </div>
            <code>{Math.min(progress, target).toFixed(1)} s</code>
          </div>
        ))}
        <div className="row between controls">
          <button
            className="btn"
            disabled={running}
            onClick={() => {
              setProgress(0)
              setRunning(true)
            }}
          >
            <Icon name="play" size={16} />
            {running ? 'Comparing…' : progress ? 'Run again' : 'Run comparison'}
          </button>
          <button
            className="skip-race"
            disabled={progress === 10}
            onClick={() => {
              setProgress(10)
              setRunning(false)
            }}
          >
            Show result
          </button>
        </div>
        <p className="notice" role="status">
          {progress >= 10
            ? '8.5 seconds saved in this example. Actual dashboard load time dropped from about 10 seconds to 1–2 seconds.'
            : 'A real-time illustration using 1.5 seconds for the optimized dashboard. No live requests are made.'}
        </p>
      </div>
    </>
  )
}

function Board() {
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
function Telemetry() {
  const [temp, setTemp] = useState(3.8)
  const [d, setDevice] = useState(initialDevice)
  const [paused, setPaused] = useState(false)
  // A drag can produce dozens of events. Log one reading when the control settles.
  useEffect(() => {
    if (temp === d.local.value) return
    const timer = setTimeout(() => setDevice((prev) => sample(prev, temp)), 120)
    return () => clearTimeout(timer)
  }, [temp, d.local.value])
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setDevice((prev) => sample(prev, temp)), 1600)
    return () => clearInterval(timer)
  }, [temp, paused])
  const { online, local, history, pending, cloud } = d
  const syncing = online && pending.length > 0
  return (
    <>
      <div className={`stage sensor-stage ${paused ? 'paused' : ''}`}>
        <div className="row between">
          <b className="mono">Container 020</b>
          <button
            aria-label={paused ? 'Resume sampling' : 'Pause sampling'}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? 'play' : 'pause'} size={16} />
          </button>
        </div>
        <div className="row between">
          <div className="temperature">
            <small>Sensor reading</small>
            <strong>{temp.toFixed(1)}°C</strong>
            <svg
              viewBox="0 0 240 64"
              aria-label="Recent temperature readings in degrees Celsius"
              role="img"
            >
              {[8, 32, 56].map((y) => (
                <path key={y} d={`M0 ${y}h240`} stroke="#417a79" strokeDasharray="2 4" />
              ))}
              <polyline
                fill="none"
                stroke="#7df7d7"
                strokeWidth="3"
                points={history
                  .map(({ value }, i) => [238 - (history.length - 1 - i) * 6, 56 - value * 4].join(','))
                  .join(' ')}
              />
              <circle r="3" cx="237" cy={56 - local.value * 4} fill="white" />
            </svg>
          </div>
          <Board />
        </div>
        <div className="row between mono">
          <span>MySQL · {local.id + 1} logged</span>
          <span>{paused ? 'Paused' : 'Sample / 1.6s'}</span>
        </div>
      </div>
      <div className={`console telemetry ${online && !paused ? 'connected' : ''}`}>
        <Flow
          index={online ? (syncing ? 1 : 3) : 1}
          blocked={!online}
          steps={[
            { icon: 'cpu', title: 'Pi storage', status: pending.length + ' queued' },
            {
              icon: 'signal',
              title: 'LTE',
              status: online ? (syncing ? 'Syncing' : 'Connected') : 'Offline',
            },
            {
              icon: 'cloud',
              title: 'Cloud',
              status: cloud.value.toFixed(1) + '°C · #' + (cloud.id + 1),
            },
          ]}
        />
        <div className="row between controls">
          <label className="slider">
            Temperature · {temp.toFixed(1)}°C
            <input
              type="range"
              min="0"
              max="12"
              step=".1"
              value={temp}
              onChange={(e) => {
                const val = e.target.valueAsNumber
                setTemp(val)
              }}
            />
          </label>
          <button
            className="btn"
            onClick={() => {
              setDevice((prev) => (prev.online ? sample(prev, temp, false) : { ...prev, online: true }))
              setPaused(false)
            }}
          >
            {online ? 'Disconnect LTE' : 'Reconnect LTE'}
          </button>
        </div>
        <p className="notice" role="status">
          {paused
            ? 'Automatic sampling paused. You can still change the sensor manually.'
            : !online
              ? 'The Pi keeps recording locally. Change the temperature and compare the cloud reading, then reconnect.'
              : syncing
                ? 'The connection is back. The oldest readings upload first while the Pi keeps recording.'
                : local.id
                  ? 'Cloud up to date. Disconnect LTE to test offline storage.'
                  : 'Disconnect LTE, then change the temperature to simulate a gap in coverage.'}
        </p>
      </div>
    </>
  )
}
const info = {
  security: {
    title: 'Can the API trust this request?',
    copy: 'I added HMAC validation to mobile banking APIs. Try changing the card ID after signing. The API checks the signature before any card details are returned.',
  },
  speed: {
    title: 'A faster card dashboard',
    copy: 'I reworked the backend API calls behind the mobile credit card dashboard. Average load time fell from about 10 seconds to 1–2 seconds.',
  },
  sensors: {
    title: 'When the signal drops',
    copy: 'I built a monitoring system for refrigerated containers. A Raspberry Pi logs readings in MySQL and sends them over LTE. We delivered 20 devices across Japan (12), Thailand (5) and the Philippines (3).',
  },
}
export default function Studio({ initial, close }: { initial: Story; close: () => void }) {
  const [view, setView] = useState(initial)
  const ref = useRef<HTMLDialogElement>(null)
  const bank = view !== 'sensors'
  useEffect(() => {
    const trigger = document.activeElement
    const dialog = ref.current!
    dialog.showModal()
    return () => {
      dialog.close()
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className="studio"
      aria-labelledby="studio-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <div className="studio-bar row between">
          <span className="mono">{bank ? 'RCBC / Mobile banking' : 'Cool Innovation / IoT'}</span>
          <button autoFocus aria-label="Close demo" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="studio-body">
          <div className="studio-intro">
            {bank && (
              <div className="choices row" role="group" aria-label="Banking demo">
                <button aria-pressed={view === 'security'} onClick={() => setView('security')}>
                  Request security
                </button>
                <button aria-pressed={view === 'speed'} onClick={() => setView('speed')}>
                  Load time
                </button>
              </div>
            )}
            <h2 id="studio-title">{info[view].title}</h2>
            <p>{info[view].copy}</p>
            {!bank && (
              <p className="more">
                The system also tracked GPS and motion, sent SMS alerts through SIM7600 modules and ran
                device diagnostics.
              </p>
            )}
            <small>
              {view === 'security' ? 'This demo uses a temporary key in your browser. ' : ''}Illustrative
              flow with sample data. No production systems or customer information are used.
            </small>
          </div>
          <div className="simulation">
            {view === 'security' ? <Security /> : view === 'speed' ? <Performance /> : <Telemetry />}
          </div>
        </div>
      </div>
    </dialog>
  )
}
