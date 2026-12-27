import { useEffect, useState } from 'react'
import Icon from '../Icon'
import { nextStep, pipelineInfo, stages, type PipelineState } from './models'

export default function Pipeline() {
  const [state, setState] = useState<PipelineState>('ready')
  const [fail, setFail] = useState(false)
  const [history, setHistory] = useState<PipelineState[]>([])
  const { step, label, log } = pipelineInfo[state]
  const next = nextStep(state, fail)
  const released = state === 'released'
  function transition(to: PipelineState) {
    setState(to)
    setHistory((prev) => (to === 'ready' ? [] : [...prev, to]))
  }
  useEffect(() => {
    if (!next) return
    const timer = setTimeout(() => transition(next), 880)
    return () => clearTimeout(timer)
  }, [next])
  const ready = state === 'ready'
  const action =
    state === 'approval'
      ? 'Approve production'
      : state === 'failed'
        ? 'Roll back'
        : ready
          ? 'Run pipeline'
          : 'Run again'
  return (
    <div className="lab-grid pipeline">
      <div className="lab-screen">
        <div className="release-top row between">
          <span className="row mono">
            <Icon name="branch" size={16} />
            release / v1.9
          </span>
          <span className={state === 'failed' ? 'bad' : 'good'}>
            Live · {released ? 'v1.9' : 'v1.8'}
          </span>
        </div>
        <ol className="build-stages">
          {stages.map((title, i) => {
            const current = step === i
            const passed = step > i || (i === 3 && state === 'approval')
            const error = current && state === 'failed'
            const caption = error
              ? 'Failed'
              : current && state === 'restored'
                ? 'Restored'
                : passed
                  ? 'Passed'
                  : current
                    ? 'Running'
                    : 'Waiting'
            return (
              <li key={title} className={passed ? 'passed' : current ? 'current' : ''}>
                <span className={error ? 'bad' : passed || caption === 'Restored' ? 'good' : ''}>
                  <Icon
                    size={19}
                    name={
                      error ? 'alert' : passed ? 'check' : caption === 'Restored' ? 'reset' : 'time'
                    }
                  />
                </span>
                <b>{title}</b>
                <small>{caption}</small>
              </li>
            )
          })}
        </ol>
        <div className="release-log">
          <span className="mono">
            Pipeline log<span className="recent-entries"> · Latest events</span>
          </span>
          <div className="log-lines">
            {history.length === 0 ? (
              <div>
                <span>00</span>Waiting for a commit…
              </div>
            ) : (
              history.map((item, i) => (
                <div key={i}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {pipelineInfo[item].label}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <div className="lab-notes">
        <span className="mono">Delivery &nbsp;/&nbsp; GitLab CI/CD</span>
        <h3>Ship a release</h3>
        <p>
          I use GitLab to deploy changes to UAT and production. In this example, you decide when the
          release goes live.
        </p>
        <div className="choices row" role="group" aria-label="Deployment scenario">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              aria-pressed={fail === v}
              onClick={() => {
                setFail(v)
                transition('ready')
              }}
            >
              {v ? 'Failed deployment' : 'Normal release'}
            </button>
          ))}
        </div>
        <div className="deploy-state" role="status">
          <b>{label}</b>
          <p>{log}</p>
        </div>
        <div className="row between">
          <button
            className="btn"
            disabled={!!next}
            onClick={() => {
              if (ready || released || state === 'restored') setHistory([])
              transition(
                state === 'approval' ? 'deploying' : state === 'failed' ? 'rollback' : 'commit',
              )
            }}
          >
            {next ? 'Running…' : action}
            <Icon name="next" size={16} />
          </button>
          <button className="subtle row" onClick={() => transition('ready')}>
            <Icon name="reset" size={15} />
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}
