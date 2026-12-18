export type SortButton = {
  id: string
  label: string
  direction: false | 'asc' | 'desc'
  index: number
  toggle: () => void
}

type Props = {
  buttons: SortButton[]
  onReset: () => void
  active: boolean
  sortLabel: string
  resetLabel: string
}

export function SortBar({ buttons, onReset, active, sortLabel, resetLabel }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-zone-muted">{sortLabel}</span>
      {buttons.map(({ id, label, direction, index, toggle }) => (
        <button
          key={id}
          type="button"
          onClick={toggle}
          aria-pressed={!!direction}
          className="glass-button cursor-pointer px-3 py-1.5"
        >
          {label}
          {direction && (
            <span className="ml-1.5 text-xs tabular-nums">
              {direction === 'desc' ? '↓' : '↑'}
              {index + 1}
            </span>
          )}
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        disabled={!active}
        className="glass-button cursor-pointer px-3 py-1.5 first-letter:uppercase disabled:invisible"
      >
        {resetLabel}
      </button>
    </div>
  )
}
