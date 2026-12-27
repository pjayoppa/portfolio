import { useState } from 'react'
import Icon from '../Icon'
import { locations, regions, snapshot, type Region } from './models'

export default function Fleet() {
  const [country, setCountry] = useState<Region>('JP')
  const [sample, setSample] = useState(0)
  const [unit, setUnit] = useState(0)
  const devices = snapshot(country, sample)
  const device = devices[unit]
  const online = devices.filter((item) => item.connected).length
  function focus(region: Region) {
    setCountry(region)
    setUnit(0)
  }
  return (
    <div className="lab-grid fleet">
      <div className="lab-screen fleet-screen">
        <div className="map-top row between">
          <span className="mono">20 devices deployed</span>
          <span>3 countries</span>
        </div>
        <div className="fleet-map">
          {regions.map((id) => {
            const site = locations[id]
            return (
              <button
                key={id}
                className={'station station-' + id}
                style={{ left: site.x + '%', top: site.y + '%' }}
                aria-pressed={country === id}
                onClick={() => focus(id)}
                aria-label={'Show ' + site.name + ' fleet'}
              >
                <i />
                <span>
                  {site.name} <b>{site.count}</b>
                </span>
              </button>
            )
          })}
        </div>
        <small>Country markers only · Sample device readings</small>
      </div>
      <div className="lab-notes">
        <span className="mono">Cool Innovation &nbsp;/&nbsp; IoT</span>
        <h3>{locations[country].name}</h3>
        <p>
          {online} of {devices.length} devices connected in this simulation. Select a unit to
          inspect it.
        </p>
        <div className="device-list" role="group" aria-label="Simulated devices">
          {devices.map((item, i) => (
            <button
              key={item.id}
              aria-pressed={unit === i}
              title={item.connected ? 'Connected' : 'Offline'}
              onClick={() => setUnit(i)}
            >
              <i className={item.connected ? 'online' : ''} />
              {item.id}
            </button>
          ))}
        </div>
        <div className="device-data" aria-live="polite">
          <div className="row between">
            <b>{device.id}</b>
            <span>
              {device.connected ? 'LTE online' : 'Offline · ' + device.queued + ' queued'}
            </span>
          </div>
          <dl>
            <div>
              <dt>Container</dt>
              <dd>{device.temperatureC.toFixed(1)}°C</dd>
            </div>
            <div>
              <dt>Humidity</dt>
              <dd>{device.humidityRH}%</dd>
            </div>
            <div>
              <dt>CPU</dt>
              <dd>{device.cpuC}°C</dd>
            </div>
          </dl>
        </div>
        <button className="subtle row" onClick={() => setSample(sample + 1)}>
          <Icon name="reset" size={15} /> Sample again
        </button>
      </div>
    </div>
  )
}
