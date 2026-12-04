/** A row of toggle buttons where one is pressed */
interface Props<V extends string | number> {
  id?: string
  className?: string
  items: [V, string][]
  value: V
  onChange: (v: V) => void
  hidden?: boolean
}

export function Seg<V extends string | number>({ id, className = 'seg', items, value, onChange, hidden }: Props<V>) {
  return (
    <div className={className} id={id} hidden={hidden}>
      {items.map(([v, label]) => <button key={v} aria-pressed={String(v) === String(value)} onClick={() => onChange(v)}>{label}</button>)}
    </div>
  )
}
