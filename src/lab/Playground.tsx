import { useState } from 'react'
import Icon from '../Icon'
import Architecture from './Architecture'
import { requests, sendExample, type ApiResult, type Route } from './models'
import type { Entry } from '../simulation'

const json = (value: object) => JSON.stringify(value, null, 2)
export default function Playground() {
  const [route, setRoute] = useState<Route>('cash-in')
  const [body, setBody] = useState(json(requests['cash-in'].example))
  const [result, setResult] = useState<ApiResult>()
  const [ledger, setLedger] = useState<Entry[]>([])
  const [pending, setPending] = useState(false)
  const req = requests[route]
  function load(key: Route, alternate = false) {
    setRoute(key)
    setResult(undefined)
    setBody(json(alternate ? requests[key].alternative : requests[key].example))
  }
  function alternate() {
    if (route !== 'cash-in') {
      load(route, true)
      return
    }
    let data: { requestId?: string; amount?: number } | null
    try {
      data = JSON.parse(body)
    } catch {
      data = null
    }
    const used = new Set(ledger.map((entry) => entry.requestId))
    if (data?.requestId) used.add(data.requestId)
    let id = 1
    const formatId = (index: number) => 'DEMO-' + String(index).padStart(3, '0')
    while (used.has(formatId(id))) id++
    setBody(
      json({ requestId: formatId(id), amount: data?.amount ?? requests['cash-in'].example.amount }),
    )
    setResult(undefined)
  }
  async function send() {
    setPending(true)
    const reply = await sendExample(route, body, ledger)
    setResult(reply)
    setLedger(reply.ledger)
    setPending(false)
  }
  return (
    <>
      <div className="api-lab lab-inner">
        <div className="api-tools">
          <span className={'method ' + req.method}>{req.method}</span>
          <select
            aria-label="API endpoint"
            value={route}
            disabled={pending}
            onChange={(e) => load(e.target.value as Route)}
          >
            {(Object.keys(requests) as Route[]).map((key) => (
              <option key={key} value={key}>
                /api/{key}
              </option>
            ))}
          </select>
          <button className="btn" onClick={send} disabled={pending}>
            Send <Icon name="next" size={16} />
          </button>
        </div>
        <p>{req.hint}</p>
        <div className="editors">
          <div className="code-pane">
            <div className="row between">
              <label htmlFor="payload">
                {req.method === 'GET' ? 'Query parameters' : 'JSON body'}
              </label>
              <div className="row">
                <button onClick={alternate} disabled={pending}>
                  {req.action}
                </button>
                <button onClick={() => load(route)} disabled={pending}>
                  Example
                </button>
              </div>
            </div>
            <textarea
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              id="payload"
              disabled={pending}
              value={body}
              onChange={(e) => {
                setBody(e.target.value)
                setResult(undefined)
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault()
                  void send()
                }
              }}
            />
          </div>
          <div className="code-pane">
            <div className="row between">
              <span>Response</span>
              <span className={result && result.status >= 400 ? 'bad' : 'good'} role="status">
                {result ? 'HTTP ' + result.status : pending ? 'Running…' : 'Ready'}
              </span>
            </div>
            <pre tabIndex={0} aria-label="Response JSON">
              {result ? json(result.body) : '// Send a request to see the result.'}
            </pre>
          </div>
        </div>
        <div className="api-footer row between">
          <p>Use sample data only. All requests run in this tab.</p>
          <button
            className="subtle row"
            disabled={pending}
            onClick={() => {
              load(route)
              setLedger([])
            }}
          >
            <Icon name="reset" size={14} /> Reset session
          </button>
        </div>
      </div>
      <Architecture view={route} />
    </>
  )
}
