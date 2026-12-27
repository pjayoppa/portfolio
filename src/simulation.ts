// A disposable browser-only key illustrates integrity. No real credentials or endpoints.
export async function verifyExample(changed: boolean) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ])
  const original = encoder.encode('card=4821')
  const signature = await crypto.subtle.sign('HMAC', key, original)
  const received = changed ? encoder.encode('card=9035') : original
  return crypto.subtle.verify('HMAC', key, signature, received)
}
type Reading = { id: number; value: number }
type Device = { local: Reading; cloud: Reading; history: Reading[]; online: boolean; pending: Reading[] }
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
