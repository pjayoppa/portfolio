import Icon, { type SymbolName } from './Icon'
type Step = { icon: SymbolName; title: string; status: string }
export default function Flow({
  steps,
  index,
  blocked = false,
}: {
  steps: Step[]
  index: number
  blocked?: boolean
}) {
  return (
    <ol className="flow" aria-label="Data flow">
      {steps.map(({ icon, title, status }, i) => (
        <li
          key={title}
          className={
            i === index && blocked ? 'blocked' : i < index ? 'done' : i === index ? 'active' : ''
          }
        >
          <span>
            <Icon name={i === index && blocked ? 'close' : icon} size={21} />
          </span>
          <b>{title}</b>
          <small>{status}</small>
        </li>
      ))}
    </ol>
  )
}
