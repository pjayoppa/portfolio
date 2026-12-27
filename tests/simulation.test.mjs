import test from 'node:test'
import assert from 'node:assert/strict'
import { initialDevice, sample, verifyExample } from '../src/simulation.ts'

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
