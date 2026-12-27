import Icon from '../Icon'
import { labKeys, labs, type LabKey } from './navigation'
import Architecture from './Architecture'
import Incident from './Incident'
import Playground from './Playground'
import Fleet from './Fleet'
import Pipeline from './Pipeline'
import './lab.css'

const activities = { incident: Incident, playground: Playground, fleet: Fleet, pipeline: Pipeline }
export default function Lab({
  current,
  setCurrent,
}: {
  current: LabKey
  setCurrent: (key: LabKey) => void
}) {
  const Activity = activities[current]
  return (
    <section id="lab" className="wrap ruled">
      <div className="row between lab-title">
        <h2>Engineering lab</h2>
        <span className="mono row">
          <Icon name="cpu" size={16} /> Browser simulations
        </span>
      </div>
      <div className="lab-shell">
        <div className="lab-rail" role="group" aria-label="Engineering lab activities">
          {labKeys.map((k) => (
            <button key={k} aria-pressed={k === current} onClick={() => setCurrent(k)}>
              <Icon name={labs[k].icon} />
              {labs[k].title}
            </button>
          ))}
        </div>
        <div className="lab-content" role="region" aria-label={labs[current].title}>
          <Activity />
          {current !== 'playground' && <Architecture key={current} view={current} />}
        </div>
      </div>
    </section>
  )
}
