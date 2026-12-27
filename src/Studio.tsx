import { verifyExample } from './simulation'
import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import Flow from './Flow'
import { CashIn, Loans } from './BankStories'
import ColdChain from './ColdChain'
import type { Story } from './Stack'
import './studio.css'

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

const info = {
  payments: {
    label: 'Cash-in',
    title: 'Two taps. One payment.',
    copy: 'I worked on duplicate protection for cash-in requests. Each transfer has an ID. When the same ID arrives twice, this demo rejects the second request, even if the first response never reached the phone.',
    demo: CashIn,
  },
  loans: {
    label: 'Loans',
    title: 'Where does a loan application go?',
    copy: 'I designed the Loans API, including its business rules, database schema and connections to core banking systems. Follow a sample application and see where it stops when something goes wrong.',
    demo: Loans,
  },
  security: {
    label: 'Request security',
    demo: Security,
    title: 'Can the API trust this request?',
    copy: 'I added HMAC validation to mobile banking APIs. Try changing the card ID after signing. The API checks the signature before any card details are returned.',
  },
  speed: {
    label: 'Load time',
    demo: Performance,
    title: 'A faster card dashboard',
    copy: 'I reworked the backend API calls behind the mobile credit card dashboard. Average load time fell from about 10 seconds to 1–2 seconds.',
  },
}
export default function Studio({ initial, close }: { initial: Story; close: () => void }) {
  const [view, setView] = useState(initial)
  const ref = useRef<HTMLDialogElement>(null)
  const bank = view !== 'sensors' ? info[view] : null
  const Demo = bank?.demo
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
      className={bank ? 'studio' : 'studio cold-studio'}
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
        {bank && Demo ? (
          <div className="studio-body">
            <div className="studio-intro">
              <div className="choices bank-tabs" role="group" aria-label="Banking demo">
                {(Object.keys(info) as (keyof typeof info)[]).map((key) => (
                  <button
                    key={key}
                    aria-pressed={view === key}
                    onClick={() => {
                      setView(key)
                      ref.current?.scrollTo({ top: 0 })
                    }}
                  >
                    {info[key].label}
                  </button>
                ))}
              </div>
              <h2 id="studio-title">{bank.title}</h2>
              <p>{bank.copy}</p>
              <small>
                {view === 'security' ? 'This demo uses a temporary key in your browser. ' : ''}
                Simulation with fictional data. The flow is illustrative and runs entirely in your
                browser.
              </small>
              <details className="contribution">
                <summary>
                  My role at RCBC <Icon name="plus" size={16} />
                </summary>
                <p>
                  I design APIs and database schemas, estimate work and write API documentation. I
                  review code, mentor junior developers, deploy to UAT and production, and
                  investigate incidents.
                </p>
              </details>
            </div>
            <div className="simulation">
              <Demo />
            </div>
          </div>
        ) : (
          <ColdChain />
        )}
      </div>
    </dialog>
  )
}
