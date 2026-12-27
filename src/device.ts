import { initialDevice, sample } from './simulation.ts'

export type Chapter = 'inside' | 'board' | 'sync' | 'camera' | 'transit' | 'sms'
export const chapters: Chapter[] = ['inside', 'board', 'sync', 'camera', 'transit', 'sms']
export const stepTicks = 10
export const tickMs = 800
export const deviceStart = {
  readings: initialDevice,
  chapter: 'inside' as Chapter,
  ticks: 0,
  photo: 0,
  trip: 0,
  reboot: 0,
  paused: false,
  tour: 'off' as 'off' | 'running' | 'paused' | 'finished',
  elapsed: 0,
  closed: false,
}

type Model = typeof deviceStart
type Action =
  | {
      type: 'tick' | 'lte' | 'camera' | 'move' | 'restart' | 'sampling' | 'play' | 'exit' | 'pause'
    }
  | { type: 'chapter'; chapter: Chapter }
  | { type: 'shell'; closed: boolean }
  | { type: 'temperature'; value: number }

export const restarting = (m: Model) => m.reboot > 0 && m.reboot < 4
const active = (frame: number, end: number) => frame > 0 && frame < end
function toggleData(m: Model) {
  const d = m.readings
  return {
    ...m,
    paused: false,
    readings: d.online ? sample(d, d.local.value, false) : { ...d, online: true },
  }
}

// Accelerated, synthetic event timeline shared by manual controls and the tour.
function clock(m: Model): Model {
  const reboot = active(m.reboot, 4) ? m.reboot + 1 : m.reboot
  const ticks = m.ticks + 1
  const trip = active(m.trip, 6) ? m.trip + 1 : m.trip
  if (restarting(m)) return { ...m, ticks, reboot, trip }
  const d = m.readings
  const photo = active(m.photo, 4) || (m.photo === 4 && d.online) ? m.photo + 1 : m.photo
  const readings = !m.paused && ticks % 2 === 0 ? sample(d, d.local.value) : d
  return { ...m, readings, ticks, trip, photo }
}

function tourStep(m: Model): Model {
  const elapsed = m.elapsed + 1
  const chapter = chapters[Math.floor(elapsed / stepTicks)]
  if (!chapter) return { ...m, tour: 'finished', elapsed }
  const time = elapsed % stepTicks
  const state = { ...m, elapsed, chapter }
  if (chapter === 'inside' && time === 2) return { ...state, closed: false }
  if (chapter === 'sync') {
    if (time === 1 || time === 6) return toggleData(state)
    if (time === 3) return { ...state, readings: sample(m.readings, 5.2) }
  }
  if (chapter === 'camera' && time === 1) return { ...state, photo: 1 }
  if (chapter === 'transit' && time === 1) return { ...state, trip: 1 }
  if (chapter === 'sms' && time === 2) return { ...state, reboot: 1 }
  return state
}

export function deviceReducer(state: Model, action: Action): Model {
  if (action.type === 'tick') {
    if (state.tour === 'paused') return state
    const m = clock(state)
    return m.tour === 'running' ? tourStep(m) : m
  }
  const m: Model = { ...state, tour: 'off' }
  const d = m.readings
  switch (action.type) {
    case 'play':
      return state.tour === 'paused'
        ? { ...state, tour: 'running' }
        : { ...deviceStart, tour: 'running', closed: true }
    case 'pause':
      return { ...state, tour: 'paused' }
    case 'exit':
      return m
    case 'chapter':
      return { ...m, chapter: action.chapter, closed: false }
    case 'shell':
      return { ...m, closed: action.closed }
    case 'sampling':
      return { ...m, paused: !m.paused }
    case 'lte':
      return toggleData(m)
    case 'temperature':
      return restarting(m) ? m : { ...m, readings: sample(d, action.value) }
    case 'camera':
      return restarting(m) || active(m.photo, 5) ? m : { ...m, photo: 1 }
    case 'move':
      return { ...m, trip: 1 }
    case 'restart':
      return active(m.photo, 4) || restarting(m) ? m : { ...m, reboot: 1 }
  }
}
