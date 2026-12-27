// A disposable browser-only key illustrates integrity. No real credentials or endpoints.
export async function verifyExample(changed: boolean) {
  return verifyMessage('card=4821', changed ? 'card=9035' : 'card=4821')
}
export async function verifyMessage(signed: string, delivered: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ])
  const original = encoder.encode(signed)
  const signature = await crypto.subtle.sign('HMAC', key, original)
  const received = encoder.encode(delivered)
  return crypto.subtle.verify('HMAC', key, signature, received)
}
type Reading = { id: number; value: number }
type Device = {
  local: Reading
  cloud: Reading
  history: Reading[]
  online: boolean
  pending: Reading[]
}
const first = { id: 0, value: 3.8 }
export const initialDevice: Device = {
  local: first,
  cloud: first,
  history: [first],
  online: true,
  pending: [],
}
export function sample(d: Device, value: number, online = d.online): Device {
  const local = { id: d.local.id + 1, value }
  // Model oldest-first delivery, draining at most four records per tick.
  const queue = [...d.pending, local]
  const sent = online ? Math.min(4, queue.length) : 0
  return {
    online,
    local,
    history: [...d.history.slice(-39), local],
    pending: queue.slice(sent),
    cloud: queue[sent - 1] ?? d.cloud,
  }
}

// One demo transfer can generate two attempts with the same request ID.
// This is an in-memory model, not a concurrency control mechanism.
export type Entry = { requestId: string; amount: number }
export function postCashIn(ledger: Entry[], request: Entry, protectedMode: boolean) {
  if (protectedMode && ledger.some((entry) => entry.requestId === request.requestId)) {
    return { ledger, rejected: true }
  }
  return { ledger: [...ledger, request], rejected: false }
}

export type LoanCase = 'complete' | 'incomplete' | 'unavailable'
export function loanRoute(scenario: LoanCase) {
  const checks = [
    'Application received',
    'Required details verified',
    'Application saved',
    'Sent for review',
  ]
  if (scenario === 'incomplete')
    return { steps: [checks[0], 'Missing employment details'], blocked: true }
  if (scenario === 'unavailable')
    return { steps: [...checks.slice(0, 3), 'Awaiting the banking service'], blocked: true }
  return { steps: checks, blocked: false }
}
