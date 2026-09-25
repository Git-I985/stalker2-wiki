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
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <span className="font-mono text-[10px] tracking-widest text-zone-dim uppercase">{sortLabel}</span>
      {buttons.map(({ id, label, direction, index, toggle }) => (
        <button
          key={id}
          type="button"
          onClick={toggle}
          className={`cursor-pointer rounded-sm border px-2 py-1 font-mono text-[11px] transition-colors ${
            direction
              ? 'border-zone-acid bg-zone-acid/10 text-zone-acid'
              : 'border-zone-line bg-zone-panel text-zone-dim hover:border-zone-dim hover:text-zone-text'
          }`}
        >
          {label}
          {direction && (
            <span className="ml-1.5 text-[10px]">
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
        className="cursor-pointer rounded-sm px-2 py-1 font-mono text-[11px] text-zone-dim hover:text-zone-text disabled:invisible"
      >
        {resetLabel}
      </button>
    </div>
  )
}
