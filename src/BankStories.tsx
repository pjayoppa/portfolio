import { useEffect, useState } from 'react'
import Flow from './Flow'
import Icon from './Icon'
import { loanRoute, postCashIn, type LoanCase } from './simulation'
import './bank.css'

const format = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
})
const money = (value: number) => format.format(value)

function usePlayback(end: number, delay: number, holdAt = -1) {
  const [frame, setFrame] = useState(-1)
  const playing = frame >= 0 && frame < end
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setFrame(frame + 1), frame === holdAt ? 1100 : delay)
    return () => clearTimeout(timer)
  }, [playing, frame, delay, holdAt])
  return { frame, playing, start: () => setFrame(0), clear: () => setFrame(-1) }
}

type Scenario = 'single' | 'double' | 'timeout'
export function CashIn() {
  const [amount, setAmount] = useState('5000')
  const [guard, setGuard] = useState(true)
  const [scenario, setScenario] = useState<Scenario>('single')
  const retry = scenario === 'timeout'
  const twice = scenario !== 'single'
  const transfer = { requestId: 'TX-4821', amount: Number(amount) }
  const first = postCashIn([], transfer, guard)
  const second = postCashIn(first.ledger, transfer, guard)
  // The first posting precedes a possible lost response. A retry retains the ID.
  const end = !twice ? 3 : second.rejected ? 6 : 8
  const { frame, playing, start, clear } = usePlayback(end, 430, retry ? 4 : -1)
  const idle = frame < 0
  const secondAttempt = frame >= 5
  const posted = frame >= 3
  const rejected = frame === 6 && second.rejected
  const credits = frame === 8 ? second.ledger : posted ? first.ledger : []
  const total = credits.reduce((sum, item) => sum + item.amount, 0)
  const valid = /^[1-9]\d{0,5}$/.test(amount)
  const phase = secondAttempt ? frame - 5 : Math.min(frame, 3)
  const reset = () => {
    clear()
    setScenario('single')
  }
  const run = (kind: Scenario) => {
    if (!valid) return
    setScenario(kind)
    if (idle) start()
  }
  function notice() {
    if (!valid) return 'Enter a whole peso amount from 1 to 999,999.'
    if (idle) return 'Tap Cash in twice on the phone, or run a scenario below.'
    if (rejected)
      return (
        'Duplicate request rejected. Only ' +
        money(total) +
        ' was credited. Turn protection off to compare.'
      )
    if (frame === 8)
      return (
        'Both requests were processed. The account received ' + money(total) + ' for one transfer.'
      )
    if (frame === 4 && retry)
      return 'The transfer posted, but the confirmation timed out. Retrying with the same ID…'
    if (secondAttempt || frame === 4) return 'Checking the second request with the original ID.'
    if (posted)
      return 'The first cash-in posted.' + (twice ? '' : ' Tap again to resend the same request.')
    return 'Processing the first request…'
  }
  function requestLabel(attempt: number) {
    if (attempt < credits.length) return '+' + money(transfer.amount)
    if (idle || (attempt === 1 && !twice)) return 'Waiting'
    if (attempt === 0) return 'Checking…'
    if (rejected) return 'Rejected'
    if (!secondAttempt) return retry ? 'Retry pending' : 'Queued'
    return 'Checking…'
  }
  return (
    <>
      <div className="stage payment-stage">
        <div className="phone cash-phone">
          <div className="row between">
            <b>9:41</b>
            <i />
            <Icon name="signal" size={14} />
          </div>
          <h4>Cash in</h4>
          <label>
            Amount (PHP)
            <span>
              ₱
              <input
                inputMode="numeric"
                aria-label="Amount in pesos"
                autoComplete="off"
                value={amount}
                disabled={!idle}
                aria-invalid={!valid}
                onChange={(e) => setAmount(e.target.value)}
              />
            </span>
          </label>
          <button
            className="btn"
            disabled={!valid || twice}
            onClick={() => run(idle ? 'single' : 'double')}
          >
            {idle ? 'Cash in' : !twice ? 'Tap again' : playing ? 'Sending…' : 'Sent twice'}
          </button>
          <div className="home-line" />
        </div>
        <div className="receipt">
          <span className="mono">Total credited</span>
          <strong>{money(total)}</strong>
          {[0, 1].map((i) => {
            const waiting = i === 0 ? idle : !twice
            const paid = i < credits.length
            const denied = i === 1 && rejected
            return (
              <div key={i} className={denied ? 'denied' : paid ? 'paid' : ''}>
                <Icon name={denied ? 'close' : paid ? 'check' : 'time'} size={15} />
                <div>
                  <small>{waiting ? 'Request 0' + (i + 1) : transfer.requestId}</small>
                  <b>{requestLabel(i)}</b>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="console payment">
        <Flow
          index={phase === 3 ? 4 : phase}
          blocked={rejected}
          steps={[
            {
              icon: 'phone',
              title: 'App',
              status: idle
                ? 'Ready'
                : secondAttempt
                  ? retry
                    ? 'Retry'
                    : 'Tap 2'
                  : frame === 4 && retry
                    ? 'Timeout'
                    : 'Tap 1',
            },
            {
              icon: 'shield',
              title: 'API',
              status: !guard
                ? 'Check off'
                : rejected
                  ? 'Duplicate'
                  : phase < 1
                    ? 'Waiting'
                    : phase === 1
                      ? 'Check ID'
                      : 'New ID',
            },
            {
              icon: 'server',
              title: 'Database',
              status: rejected
                ? 'Skipped'
                : phase < 2
                  ? 'Waiting'
                  : phase === 2
                    ? 'Saving'
                    : 'Saved',
            },
            {
              icon: 'cash',
              title: 'Payment',
              status: rejected ? 'Skipped' : phase === 3 ? 'Posted' : 'Waiting',
            },
          ]}
        />
        <div className="row between guard">
          <button
            role="switch"
            aria-label="Duplicate protection"
            aria-checked={guard}
            className="row"
            onClick={() => {
              reset()
              setGuard(!guard)
            }}
          >
            <span /> Duplicate protection {guard ? 'on' : 'off'}
          </button>
          <button className="row" onClick={reset}>
            <Icon name="reset" size={14} />
            Reset
          </button>
        </div>
        <div className="controls row actions-bank">
          <button
            className="btn"
            disabled={!valid || playing}
            onClick={() => {
              setScenario('double')
              start()
            }}
          >
            Double tap
          </button>
          <button
            className="btn outline"
            disabled={!valid || playing}
            onClick={() => {
              setScenario('timeout')
              start()
            }}
          >
            Timeout + retry
          </button>
        </div>
        <p role="status" className="notice">
          {notice()}
        </p>
      </div>
    </>
  )
}

const cases = {
  complete: {
    label: 'Complete',
    prompt: 'Follow a complete application through all four steps.',
    feedback:
      'The banking service received the application for review. The loan decision is still pending.',
  },
  incomplete: {
    label: 'Missing data',
    prompt: 'See what happens if the applicant leaves out a required field.',
    feedback: 'The details check failed. Nothing was submitted to core banking.',
  },
  unavailable: {
    label: 'Outage',
    prompt: 'Simulate an unavailable core banking service.',
    feedback:
      'The application was saved locally. Processing is pending because the banking service is unavailable.',
  },
}
export function Loans() {
  const [scenario, setScenario] = useState<LoanCase>('complete')
  const { steps, blocked } = loanRoute(scenario)
  const { frame, playing, start, clear } = usePlayback(steps.length, 660)
  const finished = frame === steps.length
  const stopped = finished && blocked
  const progress = stopped ? frame - 1 : frame
  const { feedback, prompt } = cases[scenario]
  function stepStatus(i: number) {
    if (i < progress) return ['Received', 'Passed', 'Saved', 'In review'][i]
    if (stopped && progress === i) return scenario === 'incomplete' ? 'Missing data' : 'Offline'
    if (playing && progress === i) return 'Working'
    return stopped ? 'Skipped' : 'Waiting'
  }
  return (
    <>
      <div className="stage loan-stage">
        <div className="application">
          <div className="row between">
            <span className="mono">Loan application</span>
            <Icon name="form" />
          </div>
          <strong>{money(75000)}</strong>
          <div className="row between">
            <span>Term</span>
            <b>12 months</b>
          </div>
          <div className="row between">
            <span>Employment</span>
            <b className={scenario === 'incomplete' ? 'missing' : ''}>
              {scenario === 'incomplete' ? 'Missing' : 'Provided'}
            </b>
          </div>
          <div className={stopped ? 'stopped' : ''}>
            <i />
            {finished ? steps[frame - 1] : playing ? 'Processing application…' : 'Ready to submit'}
          </div>
        </div>
      </div>
      <div className="console">
        <Flow
          index={progress}
          blocked={stopped}
          steps={(['phone', 'shield', 'server', 'cloud'] as const).map((icon, i) => ({
            title: ['App', 'Rules', 'Database', 'Core bank'][i],
            icon,
            status: stepStatus(i),
          }))}
        />
        <div className="choices row loan-options" role="group" aria-label="Loan scenario">
          {(Object.keys(cases) as LoanCase[]).map((key) => (
            <button
              key={key}
              aria-pressed={scenario === key}
              onClick={() => {
                clear()
                setScenario(key)
              }}
            >
              {cases[key].label}
            </button>
          ))}
        </div>
        <div className="controls">
          <button className="btn submit-loan" disabled={playing} onClick={start}>
            {playing ? 'Processing…' : finished ? 'Run again' : 'Submit application'}{' '}
            <Icon name="next" size={17} />
          </button>
        </div>
        <p className="notice" role="status">
          {finished ? feedback : playing ? (steps[frame - 1] ?? 'Sending application…') : prompt}
        </p>
      </div>
    </>
  )
}
