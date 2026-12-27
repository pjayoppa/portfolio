import { useEffect, useReducer } from 'react'
import Icon, { type SymbolName } from './Icon'
import ContainerModel from './ContainerModel'
import { CameraView, Hardware } from './DeviceViews'
import {
  chapters,
  deviceReducer,
  deviceStart,
  restarting,
  stepTicks,
  tickMs,
  type Chapter,
} from './device'
import './cold.css'

const guide: Record<
  Chapter,
  { icon: SymbolName; label: string; title: string; description: string }
> = {
  inside: {
    icon: 'cube',
    label: 'Container',
    title: 'Inside a cold chain',
    description:
      'I built the monitoring system for refrigerated produce containers. The refrigeration controller runs the cooling cycle. My Raspberry Pi reads its measurements and operating state over TCP/IP.',
  },
  board: {
    icon: 'cpu',
    label: 'Hardware',
    title: 'From solder to software',
    description:
      'I soldered the connections, assembled the devices and wrote the Python software. Each Pi pairs with a SIM7600 modem for mobile data and GPS. I also built in health checks for field diagnostics.',
  },
  sync: {
    icon: 'signal',
    label: 'LTE sync',
    title: 'When the signal drops',
    description:
      'I logged readings in MySQL on the Pi. When LTE returned, the device could send the backlog to an API I built to store the data in Azure.',
  },
  camera: {
    icon: 'camera',
    label: 'Camera',
    title: 'Motion in the frame',
    description:
      'I integrated a Tapo camera over IP. My software used FFmpeg to capture motion events and prepared the captured media as Base64 data for cloud upload.',
  },
  transit: {
    icon: 'pin',
    label: 'Transit',
    title: 'On the road',
    description:
      'I collected GPS coordinates, vibration and tilt readings. A change in position tells you where the container went. The motion sensors tell you how it moved.',
  },
  sms: {
    icon: 'mail',
    label: 'SMS restart',
    title: 'A restart by text',
    description:
      'I implemented one SMS command. A text to the SIM7600 restarts the Pi. Sampling pauses during the reboot while the refrigeration controller keeps running independently.',
  },
}

const cameraLog = [
  'Ready for motion',
  'Motion detected',
  'FFmpeg capture',
  'Base64 encoding',
  'Waiting for upload',
  'Uploaded to the cloud',
]
const smsLog = [
  'Ready for a text',
  'SMS received',
  'Restarting the Pi',
  'Starting the monitoring software',
  'Monitoring software running',
]
const tilt = [0, 2, 8, 14, 7, 2, 0]
const vibration = [0, 0.1, 0.4, 0.7, 0.3, 0.1, 0]

export default function ColdChain() {
  const [m, dispatch] = useReducer(deviceReducer, deviceStart)
  const { chapter, readings: d, photo, trip, reboot, tour } = m
  const { local, cloud, pending, online } = d
  const busy = restarting(m)
  const playing = tour === 'running'
  const stopped = tour === 'paused'
  const touring = playing || stopped
  const index = chapters.indexOf(chapter)
  const info = guide[chapter]
  const board = chapter === 'board' || chapter === 'sms'
  const moving = trip > 0 && trip < 6
  const snapshot = photo > 0 && photo < 5
  const select = (chapter: Chapter) => dispatch({ type: 'chapter', chapter })
  useEffect(() => {
    if (stopped) return
    const timer = setInterval(() => dispatch({ type: 'tick' }), tickMs)
    return () => clearInterval(timer)
  }, [stopped])
  const syncStatus = busy
    ? 'Pi restarting. Readings are paused.'
    : m.paused
      ? 'Automatic sampling paused.'
      : !online
        ? 'Offline. The cloud holds its last reading while MySQL keeps logging.'
        : pending.length
          ? 'Reconnected. Uploading the oldest readings first.'
          : 'Cloud up to date. Disconnect LTE to try offline logging.'
  return (
    <div className={'cold-body' + (stopped ? ' tour-paused' : '')}>
      <div className="cold-lead row between">
        <div className="row tour-controls">
          <button className="row" onClick={() => dispatch({ type: playing ? 'pause' : 'play' })}>
            <Icon name={playing ? 'pause' : 'play'} size={14} />
            {playing
              ? 'Pause tour'
              : stopped
                ? 'Resume tour'
                : tour === 'finished'
                  ? 'Replay tour'
                  : 'Guided tour'}
          </button>
          {touring ? (
            <button className="leave-tour" onClick={() => dispatch({ type: 'exit' })}>
              Exit tour
            </button>
          ) : (
            <span className="mono">{tour === 'finished' ? 'Tour complete' : '48 sec'}</span>
          )}
        </div>
        <span className="mono">
          <span>Interactive model · Simulated data</span>
        </span>
      </div>
      <div className="cold-chapters" role="group" aria-label="Explore system">
        {chapters.map((key) => (
          <button key={key} aria-pressed={chapter === key} onClick={() => select(key)}>
            <Icon name={guide[key].icon} size={17} />
            {guide[key].label}
            {touring && chapter === key && (
              <i style={{ width: (((m.elapsed % stepTicks) + 1) * 100) / stepTicks + '%' }} />
            )}
          </button>
        ))}
      </div>
      <div className="cold-split">
        <div className="cold-visual">
          <div className="cold-hud row between mono">
            <span>
              RF–020 &nbsp; / &nbsp;{' '}
              {board ? 'Pi assembly' : chapter === 'camera' ? 'IP camera' : '20 ft'}
            </span>
            <span className={online && !busy ? '' : 'outage'}>
              <i />
              {busy ? 'Rebooting' : online ? 'LTE online' : 'LTE offline'}
            </span>
          </div>
          {board || chapter === 'camera' ? (
            <>
              <div className="model-scene" key={chapter}>
                {board ? <Hardware online={online} booting={busy} /> : <CameraView photo={photo} />}
              </div>
              <div className="model-controls row between">
                <button className="row" onClick={() => select('inside')}>
                  <Icon name="back" size={15} />
                  Container
                </button>
                <span className="mono">{board ? 'Assembly detail' : 'Simulated feed'}</span>
              </div>
            </>
          ) : (
            <ContainerModel
              select={select}
              moving={moving}
              offline={!online}
              closed={m.closed}
              setClosed={(closed) => dispatch({ type: 'shell', closed })}
            />
          )}
          <dl className="cold-readings">
            <div>
              <dt>Pi reading</dt>
              <dd>{local.value.toFixed(1)}°C</dd>
            </div>
            <div>
              <dt>MySQL logs</dt>
              <dd>{local.id + 1}</dd>
            </div>
            <div>
              <dt>Queued</dt>
              <dd className={pending.length ? 'waiting' : ''}>{pending.length}</dd>
            </div>
            <div>
              <dt>Azure</dt>
              <dd>{cloud.value.toFixed(1)}°C</dd>
            </div>
          </dl>
        </div>
        <div className="field-notes">
          <div className="mono">
            0{index + 1} / 06 &nbsp; · &nbsp; {info.label}
          </div>
          <h2 id="studio-title" aria-live="polite">
            {info.title}
          </h2>
          <p>{info.description}</p>
          <div className="field-action">
            {chapter === 'inside' && (
              <>
                <dl className="health">
                  <div>
                    <dt>Controller</dt>
                    <dd>Cooling</dd>
                  </div>
                  <div>
                    <dt>Humidity</dt>
                    <dd>94% RH</dd>
                  </div>
                </dl>
                <button className="btn" onClick={() => select('board')}>
                  Inspect hardware <Icon name="next" size={16} />
                </button>
                <p>Drag to rotate or select a component to inspect it.</p>
              </>
            )}
            {chapter === 'board' && (
              <>
                <dl className="health">
                  <div>
                    <dt>CPU</dt>
                    <dd>{busy ? '—' : (44 + (m.ticks % 5) * 0.3).toFixed(1) + '°C'}</dd>
                  </div>
                  <div>
                    <dt>Memory</dt>
                    <dd>{busy ? '—' : 41 + (m.ticks % 4) + '%'}</dd>
                  </div>
                  <div>
                    <dt>Disk</dt>
                    <dd>{busy ? '—' : '53%'}</dd>
                  </div>
                </dl>
                <button className="btn" onClick={() => select('sync')}>
                  See the data flow <Icon name="next" size={16} />
                </button>
                <p>Illustrated assembly with sample diagnostics.</p>
              </>
            )}
            {chapter === 'sync' && (
              <>
                <div className="row between sample-tools">
                  <label htmlFor="controller-input">
                    Simulated reading · {local.value.toFixed(1)}°C
                  </label>
                  <button
                    aria-label={m.paused ? 'Resume sampling' : 'Pause sampling'}
                    disabled={busy}
                    onClick={() => dispatch({ type: 'sampling' })}
                  >
                    <Icon name={m.paused ? 'play' : 'pause'} size={15} />
                  </button>
                </div>
                <svg
                  viewBox="0 0 240 36"
                  className="sparkline"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="Recent simulated temperatures"
                >
                  <path d="M0 3h240M0 18h240M0 33h240" stroke="#dee7e7" strokeDasharray="3 4" />
                  <polyline
                    fill="none"
                    stroke="#008976"
                    strokeWidth="2"
                    points={d.history
                      .map(({ value }, i) =>
                        [237 - (d.history.length - i - 1) * 6, 33 - value * 2.5].join(','),
                      )
                      .join(' ')}
                  />
                  <circle r="2.5" cx="237" cy={33 - local.value * 2.5} fill="#006758" />
                </svg>
                <input
                  type="range"
                  id="controller-input"
                  min="0"
                  max="12"
                  step="0.1"
                  value={local.value}
                  disabled={busy}
                  onChange={(event) =>
                    dispatch({ type: 'temperature', value: event.target.valueAsNumber })
                  }
                />
                <div
                  className={
                    'link-path row' + (online && !busy && !m.paused ? ' sending-data' : '')
                  }
                >
                  <span>MySQL</span>
                  <i />
                  <span>LTE</span>
                  <i />
                  <span>API</span>
                  <i />
                  <span>Azure</span>
                </div>
                <button className="btn" disabled={busy} onClick={() => dispatch({ type: 'lte' })}>
                  <Icon name="signal" size={16} />
                  {online ? 'Disconnect LTE' : 'Reconnect LTE'}
                </button>
                <p role="status">{syncStatus}</p>
              </>
            )}
            {chapter === 'camera' && (
              <>
                <div className="row event-label">
                  <Icon name="camera" size={17} />
                  <span role="status">{busy ? 'Pi restarting' : cameraLog[photo]}</span>
                </div>
                <div className="event-progress">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span key={i} className={i <= photo ? 'filled' : ''} />
                  ))}
                </div>
                <button
                  className="btn"
                  disabled={busy || (snapshot && (photo !== 4 || online))}
                  onClick={() => {
                    if (photo === 4) dispatch({ type: 'lte' })
                    else dispatch({ type: 'camera' })
                  }}
                >
                  {photo === 4 && !online
                    ? 'Reconnect LTE'
                    : snapshot
                      ? 'Processing…'
                      : 'Trigger motion'}
                </button>
                <p>Only simulated footage is used.</p>
              </>
            )}
            {chapter === 'transit' && (
              <>
                <dl className="health">
                  <div>
                    <dt>Tilt</dt>
                    <dd>{tilt[trip]}°</dd>
                  </div>
                  <div>
                    <dt>Vibration</dt>
                    <dd>{vibration[trip].toFixed(1)} g</dd>
                  </div>
                </dl>
                <button
                  className="btn"
                  disabled={busy || moving}
                  onClick={() => dispatch({ type: 'move' })}
                >
                  <Icon name="pin" size={16} />
                  {moving ? 'Moving…' : 'Simulate movement'}
                </button>
                <p className="gps">
                  GPS &nbsp; {(14.6 + trip * 0.0005).toFixed(4)}° N &nbsp;{' '}
                  {(121.03 + trip * 0.0004).toFixed(4)}° E
                </p>
              </>
            )}
            {chapter === 'sms' && (
              <>
                <div className="row event-label">
                  <Icon name="mail" size={16} />
                  <span role="status">
                    {photo > 0 && photo < 4 ? 'Finishing the capture…' : smsLog[reboot]}
                  </span>
                </div>
                <div className="event-progress">
                  {[1, 2, 3, 4].map((i) => (
                    <span key={i} className={i <= reboot ? 'filled' : ''} />
                  ))}
                </div>
                <button
                  className="btn"
                  disabled={busy || (photo > 0 && photo < 4)}
                  onClick={() => dispatch({ type: 'restart' })}
                >
                  <Icon name="reset" size={16} />
                  {busy ? 'Restarting…' : 'Send restart SMS'}
                </button>
                <p>Simulated SMS. No message leaves this browser.</p>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="cold-foot row between">
        <b>20 devices delivered</b>
        <span>
          Japan &nbsp;12 &nbsp; · &nbsp; Thailand &nbsp;5 &nbsp; · &nbsp; Philippines &nbsp;3
        </span>
      </div>
    </div>
  )
}
