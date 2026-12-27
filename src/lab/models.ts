import { postCashIn, verifyMessage, loanRoute, type Entry } from '../simulation.ts'

// Totals reflect deployments. Device IDs, observations and statuses are fictional.
export const locations = {
  JP: { name: 'Japan', count: 12, x: 76.4, y: 27.1 },
  TH: { name: 'Thailand', count: 5, x: 25, y: 70.8 },
  PH: { name: 'Philippines', count: 3, x: 54.2, y: 75 },
}
export type Region = keyof typeof locations
export const regions = Object.keys(locations) as Region[]
export function snapshot(country: Region, tick = 0) {
  return Array.from({ length: locations[country].count }, (_, i) => {
    const seed = i + locations[country].count
    const connected = (seed + tick) % 7 !== 0
    return {
      id: country + '–' + String(i + 1).padStart(2, '0'),
      temperatureC: +(3.7 + Math.cos(seed + tick / 4) * 0.6).toFixed(1),
      humidityRH: 91 + ((seed + tick) % 6),
      connected,
      cpuC: 41 + ((seed * 3 + tick) % 10),
      queued: connected ? 0 : seed + 4,
    }
  })
}

export const requests = {
  'cash-in': {
    method: 'POST',
    hint: 'Send twice with the same ID to test duplicate protection.',
    example: { requestId: 'DEMO-001', amount: 5000 },
    alternative: { requestId: 'DEMO-002', amount: 1000 },
    action: 'New ID',
  },
  loans: {
    method: 'POST',
    hint: 'Submit a sample loan. Missing employment details stop the request.',
    example: { amount: 75000, employment: 'Employed' },
    alternative: { amount: 75000, employment: '' },
    action: 'Missing data',
  },
  dashboard: {
    method: 'GET',
    hint: 'Compare the original and optimized sample response times.',
    example: { version: 'optimized' },
    alternative: { version: 'original' },
    action: 'Original',
  },
  verify: {
    method: 'POST',
    hint: 'A temporary HMAC key signs the original text. Change the received text to test verification.',
    example: { original: 'card=4821', received: 'card=4821' },
    alternative: { original: 'card=4821', received: 'card=9035' },
    action: 'Modify text',
  },
  devices: {
    method: 'GET',
    hint: 'Filter simulated container telemetry by country. Use JP, TH or PH.',
    example: { country: 'PH' },
    alternative: { country: 'JP' },
    action: 'Japan',
  },
} as const
export type Route = keyof typeof requests
export type ApiResult = { status: number; body: object; ledger: Entry[] }
export async function sendExample(route: Route, text: string, ledger: Entry[]): Promise<ApiResult> {
  function error(status: number, message: string) {
    return { status, body: { error: message }, ledger }
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return error(400, 'Invalid JSON. Check the commas and quotes.')
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
    return error(400, 'Use a JSON object.')
  const data = parsed as Record<string, unknown>
  const amount = data.amount
  if (route === 'loans' || route === 'cash-in') {
    if (
      typeof amount !== 'number' ||
      !Number.isSafeInteger(amount) ||
      amount < 1 ||
      amount > 999999
    )
      return error(422, 'Amount must be a whole number between 1 and 999999.')
    if (route === 'cash-in') {
      if (typeof data.requestId !== 'string' || !data.requestId.trim())
        return error(422, 'A request ID is required.')
      const requestId = data.requestId.trim()
      const entry = postCashIn(ledger, { amount, requestId }, true)
      if (entry.rejected) return error(409, 'Duplicate request rejected. No additional credit.')
      return {
        status: 201,
        body: { requestId, creditedPHP: amount, credits: entry.ledger.length },
        ledger: entry.ledger,
      }
    }
    if (typeof data.employment !== 'string' || !data.employment.trim())
      return error(422, loanRoute('incomplete').steps.at(-1)!)
    return {
      status: 202,
      body: { amountPHP: amount, state: loanRoute('complete').steps.at(-1) },
      ledger,
    }
  }
  if (route === 'dashboard') {
    const version = data.version
    if (version !== 'optimized' && version !== 'original')
      return error(422, 'Choose optimized or original.')
    return {
      status: 200,
      body: {
        version,
        illustrativeLoadMs: version === 'optimized' ? 1500 : 10000,
        cardLastFour: '4821',
      },
      ledger,
    }
  }
  if (route === 'verify') {
    const { original, received } = data
    if (typeof original !== 'string' || !original || typeof received !== 'string' || !received)
      return error(422, 'Enter nonempty original and received strings.')
    try {
      const matches = await verifyMessage(original, received)
      return matches
        ? { status: 200, body: { integrity: 'Verified' }, ledger }
        : error(401, 'Signature mismatch.')
    } catch {
      return error(503, 'Web Crypto needs HTTPS or localhost.')
    }
  }
  const country = data.country
  if (typeof country !== 'string' || !Object.hasOwn(locations, country))
    return error(422, 'Expected country JP, TH or PH.')
  const devices = snapshot(country as Region)
  return { status: 200, body: { country, count: devices.length, devices }, ledger }
}

export const stages = ['Commit', 'Build', 'Test', 'UAT', 'Production'] as const
export type PipelineState =
  | 'ready'
  | 'commit'
  | 'build'
  | 'test'
  | 'uat'
  | 'approval'
  | 'deploying'
  | 'failed'
  | 'rollback'
  | 'restored'
  | 'released'
export const pipelineInfo: Record<PipelineState, { step: number; label: string; log: string }> = {
  ready: { step: -1, label: 'Ready', log: 'Select a release scenario to begin.' },
  commit: {
    step: 0,
    label: 'Commit received',
    log: 'Queued changes to the sample dashboard service.',
  },
  build: {
    step: 1,
    label: 'Building',
    log: 'Restoring .NET packages and preparing a release artifact.',
  },
  test: {
    step: 2,
    label: 'Running tests',
    log: 'Checking API responses and duplicate transaction handling.',
  },
  uat: {
    step: 3,
    label: 'Deploying to UAT',
    log: 'Testing the build in the user acceptance environment.',
  },
  approval: {
    step: 3,
    label: 'Awaiting approval',
    log: 'UAT passed. Review the checks before promoting this build.',
  },
  deploying: {
    step: 4,
    label: 'Deploying',
    log: 'Deploying v1.9 alongside v1.8. Running a health check.',
  },
  failed: {
    step: 4,
    label: 'Health check failed',
    log: 'The new version failed its health check. Traffic still goes to v1.8.',
  },
  rollback: {
    step: 4,
    label: 'Rolling back',
    log: 'Removing the unhealthy release and checking v1.8.',
  },
  restored: {
    step: 4,
    label: 'Rolled back',
    log: 'v1.8 is healthy. The failed build was removed.',
  },
  released: { step: 5, label: 'Released', log: 'All checks passed. Traffic now goes to v1.9.' },
}
export function nextStep(state: PipelineState, fail: boolean): PipelineState | undefined {
  const automatic: Partial<Record<PipelineState, PipelineState>> = {
    commit: 'build',
    build: 'test',
    test: 'uat',
    uat: 'approval',
    deploying: fail ? 'failed' : 'released',
    rollback: 'restored',
  }
  return automatic[state]
}
