import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import { commands, type Navigate } from './lab/navigation'

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
export default function Palette({ navigate, close }: { navigate: Navigate; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const terms = normalize(query.trim()).split(/\s+/)
  const results = commands.filter((item) => {
    const text = normalize([item.label, item.group, item.keywords].join(' '))
    return terms.every((term) => text.includes(term))
  })
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector('input')?.focus()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    document.getElementById('jump-' + selected)?.scrollIntoView({ block: 'nearest' })
  }, [selected, query])
  function choose(i: number) {
    if (!results[i]) return
    ref.current?.close()
    close()
    navigate(results[i].destination)
  }
  return (
    <dialog
      aria-label="Command palette"
      className="palette"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <div className="row finder">
          <Icon name="search" />
          <input
            aria-label="Search the portfolio"
            placeholder="Search portfolio…"
            type="search"
            value={query}
            autoComplete="off"
            onChange={(e) => {
              setQuery(e.target.value)
              setSelected(0)
            }}
            role="combobox"
            aria-controls="jump-list"
            aria-expanded="true"
            aria-activedescendant={results.length ? 'jump-' + selected : undefined}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault()
                close()
                return
              }
              if (!results.length) return
              if (e.key === 'Enter') {
                e.preventDefault()
                choose(selected)
              }
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                setSelected(
                  (selected + (e.key === 'ArrowUp' ? -1 : 1) + results.length) % results.length,
                )
              }
            }}
          />
          <button aria-label="Close command palette" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div role="listbox" aria-label="Results" id="jump-list">
          {results.map((item, i) => (
            <button
              key={item.label}
              id={'jump-' + i}
              role="option"
              tabIndex={-1}
              className="row"
              aria-selected={selected === i}
              onClick={() => choose(i)}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
              <span className="mono">{item.group}</span>
            </button>
          ))}
        </div>
        {!results.length && <p role="status">No matches. try “map” or “loan”.</p>}
        <div className="finder-hints">
          ↑ ↓ &nbsp; Navigate &nbsp; · &nbsp; Enter to open &nbsp; · &nbsp; Esc to close
        </div>
      </div>
    </dialog>
  )
}
