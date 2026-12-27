import test from 'node:test'
import assert from 'node:assert/strict'
import { nextStep, requests, sendExample, snapshot, regions } from '../src/lab/models.ts'

const send = (route, value, ledger = []) => sendExample(route, JSON.stringify(value), ledger)

test('a retry never posts twice, even if the same ID comes back with a different amount', async () => {
  const entry = requests['cash-in'].example
  const first = await send('cash-in', entry)
  assert.equal(first.status, 201)
  const replay = await send('cash-in', { ...entry, amount: 250 }, first.ledger)
  assert.equal(replay.status, 409)
  assert.deepEqual(replay.ledger, [entry])
  const another = await send('cash-in', { ...entry, requestId: 'DEMO-002' }, replay.ledger)
  assert.equal(another.status, 201)
  assert.equal(another.body.credits, 2)
  assert.deepEqual(first.ledger, [entry])
})

test('invalid JSON, missing IDs and invalid amounts leave the session alone', async () => {
  for (const raw of ['{', 'null', '[1]', '"hello"']) {
    assert.equal((await sendExample('cash-in', raw, [])).status, 400)
  }
  for (const data of [
    { amount: 500, requestId: ' ' },
    ...[-1, 0, 1.4, '42', 1000000, null].map((amount) => ({ amount, requestId: 'ID' })),
  ]) {
    const result = await send('cash-in', data)
    assert.equal(result.status, 422)
    assert.deepEqual(result.ledger, [])
  }
})

test('a complete loan goes to review and an incomplete one stops', async () => {
  const { example, alternative } = requests.loans
  const accepted = await send('loans', example)
  assert.equal(accepted.status, 202)
  assert.equal(accepted.body.state, 'Sent for review')
  assert.equal((await send('loans', alternative)).status, 422)
})

test('dashboard examples distinguish estimated latency from network time', async () => {
  for (const [version, ms] of [
    ['original', 10000],
    ['optimized', 1500],
  ]) {
    const result = await send('dashboard', { version })
    assert.equal(result.body.illustrativeLoadMs, ms)
  }
  assert.equal((await send('dashboard', {})).status, 422)
})

test('the signature check uses both editable inputs', async () => {
  const original = 'example 123'
  assert.equal((await send('verify', { original, received: original })).status, 200)
  assert.equal((await send('verify', { original, received: 'example 124' })).status, 401)
  assert.equal((await send('verify', { original })).status, 422)
})

test('the device endpoint and map agree across all 20 unique sample devices', async () => {
  const ids = new Set()
  for (const country of regions) {
    const result = await send('devices', { country })
    assert.equal(result.body.count, { JP: 12, PH: 3, TH: 5 }[country])
    assert.deepEqual(result.body.devices, snapshot(country))
    for (const device of result.body.devices) {
      ids.add(device.id)
      assert.equal(device.connected, device.queued === 0)
    }
    assert.notDeepEqual(snapshot(country, 1), snapshot(country))
  }
  assert.equal(ids.size, 20)
  for (const country of ['CA', 'constructor', '__proto__', null]) {
    assert.equal((await send('devices', { country })).status, 422)
  }
})

test('pipeline stops for approval and waits for manual rollback after a failed health check', () => {
  for (const fail of [true, false]) {
    let state = 'commit'
    for (const expected of ['build', 'test', 'uat', 'approval', undefined]) {
      state = nextStep(state, fail)
      assert.equal(state, expected)
    }
    const outcome = nextStep('deploying', fail)
    assert.equal(outcome, fail ? 'failed' : 'released')
    assert.equal(nextStep(outcome, fail), undefined)
  }
  assert.equal(nextStep('rollback', true), 'restored')
  assert.equal(nextStep('restored', true), undefined)
})
