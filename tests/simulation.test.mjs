import test from 'node:test'
import assert from 'node:assert/strict'
import { initialDevice, loanRoute, postCashIn, sample, verifyExample } from '../src/simulation.ts'
import { chapters, deviceReducer, deviceStart, stepTicks } from '../src/device.ts'

test('only the unchanged example matches its HMAC', async () => {
  assert.equal(await verifyExample(false), true)
  assert.equal(await verifyExample(true), false)
})

test('a change made offline stays on the Pi until reconnect', () => {
  const offline = sample(initialDevice, 9, false)
  assert.equal(offline.local.value, 9)
  assert.equal(offline.cloud.value, 3.8)
  assert.deepEqual(offline.pending, [offline.local])
  const synced = sample(offline, 7, true)
  assert.deepEqual(synced.pending, [])
  assert.deepEqual(synced.cloud, synced.local)
})

test('a long outage preserves order beyond the chart window, even across a second outage', () => {
  let device = initialDevice
  for (let i = 1; i <= 60; i++) device = sample(device, i / 10, false)
  assert.equal(device.history.length, 40)
  assert.equal(device.pending.length, 60)
  device = sample(device, 6.1, true)
  assert.equal(device.cloud.id, 4)
  assert.equal(device.pending[0].id, 5)
  device = sample(device, 6.2, false)
  assert.equal(device.cloud.id, 4)
  for (let i = 0; i < 24; i++) device = sample(device, 6.3, true)
  assert.equal(device.pending.length, 0)
  assert.deepEqual(device.cloud, device.local)
})

test('a second tap or retry with the same transaction ID is rejected without crediting twice', () => {
  const request = { requestId: 'A', amount: 5000 }
  const initial = postCashIn([], request, true)
  const retry = postCashIn(initial.ledger, { ...request }, true)
  assert.equal(initial.rejected, false)
  assert.equal(retry.rejected, true)
  assert.deepEqual(retry.ledger, [request])
  assert.equal(postCashIn(retry.ledger, { ...request, requestId: 'B' }, true).ledger.length, 2)
  assert.equal(
    postCashIn(initial.ledger, request, false).ledger.reduce((n, entry) => n + entry.amount, 0),
    10000,
  )
})

test('loan checks stop at the first failed step without marking the loan approved', () => {
  assert.equal(loanRoute('incomplete').steps.length, 2)
  assert.equal(loanRoute('incomplete').blocked, true)
  assert.equal(loanRoute('unavailable').steps.at(-1), 'Awaiting the banking service')
  assert.equal(loanRoute('unavailable').blocked, true)
  assert.equal(loanRoute('complete').steps.at(-1), 'Sent for review')
  assert.equal(loanRoute('complete').blocked, false)
})

function tick(model, count = 1) {
  for (let i = 0; i < count; i++) model = deviceReducer(model, { type: 'tick' })
  return model
}
test('the guided tour can pause, resume, disconnect, resync and finish', () => {
  let state = deviceReducer(deviceStart, { type: 'play' })
  state = tick(state, 2 * stepTicks + 4)
  assert.equal(state.chapter, 'sync')
  assert.equal(state.readings.online, false)
  assert.notEqual(state.readings.local.value, state.readings.cloud.value)
  state = deviceReducer(state, { type: 'pause' })
  assert.deepEqual(tick(state, 6), state)
  state = deviceReducer(state, { type: 'play' })
  state = tick(state, chapters.length * stepTicks - state.elapsed)
  assert.equal(state.tour, 'finished')
  assert.equal(state.readings.pending.length, 0)
  assert.deepEqual(state.readings.local, state.readings.cloud)
  assert.equal(state.photo, 5)
  assert.equal(state.trip, 6)
  assert.equal(state.reboot, 4)
})
test('offline media and pending readings survive a simulated Pi restart and upload after reconnect', () => {
  let state = deviceReducer(deviceStart, { type: 'lte' })
  state = deviceReducer(state, { type: 'camera' })
  state = tick(state, 8)
  assert.equal(state.photo, 4)
  assert.equal(state.readings.cloud.id, 0)
  const pending = state.readings.pending.length
  state = tick(deviceReducer(state, { type: 'restart' }), 3)
  assert.equal(state.reboot, 4)
  assert.equal(state.readings.pending.length, pending)
  assert.equal(state.photo, 4)
  state = tick(deviceReducer(state, { type: 'lte' }), 6)
  assert.equal(state.photo, 5)
  assert.deepEqual(state.readings.pending, [])
})
test('manual selection leaves the tour and manual updates work with sampling paused', () => {
  let state = deviceReducer(deviceStart, { type: 'play' })
  state = deviceReducer(state, { type: 'chapter', chapter: 'sync' })
  assert.equal(state.tour, 'off')
  state = deviceReducer(state, { type: 'sampling' })
  state = tick(state, 10)
  assert.equal(state.readings.local.id, 0)
  state = deviceReducer(state, { type: 'temperature', value: 6 })
  assert.equal(state.readings.cloud.value, 6)
})
