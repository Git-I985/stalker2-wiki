import { useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { badgeStyle } from './weapons'

type Props = {
  hideDone: boolean
  onHideDoneChange: (hide: boolean) => void
  counts: ReadonlyMap<string, number>
  selected: string[]
  onChange: (markers: string[]) => void
}

export function WeaponFilters({ hideDone, onHideDoneChange, counts, selected, onChange }: Props) {
  const { t, i18n } = useTranslation()
  const id = useId()
  const activeCount = selected.length + Number(hideDone)
  const button = useRef<HTMLButtonElement>(null)
  const label = (marker: string) => t(`markers.${marker}`, { defaultValue: marker })
  const options = [...counts.keys()].sort((a, b) => label(a).localeCompare(label(b), i18n.language))

  return (
    <div className="weapon-filters">
      <button
        ref={button}
        type="button"
        popoverTarget={id}
        data-active={activeCount > 0}
        className="glass-button flex cursor-pointer items-center gap-1.5 px-3 py-1.5"
      >
        {activeCount ? (
          <span className="grid size-4 place-items-center rounded-full bg-zone-acid text-[11px] leading-none font-semibold text-zone-bg">
            {activeCount}
          </span>
        ) : (
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M3 5h18l-7 8v6l-4 2v-8Z" />
          </svg>
        )}
        {t('ui.filters')}
        <svg aria-hidden="true" className="size-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m2 4 4 4 4-4" />
        </svg>
      </button>
      <div
        id={id}
        popover="auto"
        role="group"
        aria-label={t('ui.filters')}
        className="glass-panel weapon-filter-options"
        onBeforeToggle={({ currentTarget, newState }) => {
          if (newState !== 'open' || !button.current) return
          const { left, bottom } = button.current.getBoundingClientRect()
          currentTarget.style.setProperty('--left', `${left}px`)
          currentTarget.style.setProperty('--top', `${bottom + 8}px`)
        }}
      >
        <label className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-[13px] hover:bg-zone-hover has-checked:bg-white/5 has-checked:text-zone-acid">
          <input
            type="checkbox"
            className="size-4 shrink-0 cursor-pointer accent-zone-acid [color-scheme:dark]"
            checked={hideDone}
            onChange={(event) => onHideDoneChange(event.target.checked)}
          />
          {t('ui.hide-done')}
        </label>
        <div className="mt-1 flex items-center justify-between px-2 py-2 text-[13px] text-zone-muted">
          {t('ui.any-marker')}
          <button
            type="button"
            disabled={!activeCount}
            onClick={() => {
              onHideDoneChange(false)
              onChange([])
            }}
            className="cursor-pointer text-zone-acid hover:text-zone-title disabled:invisible"
          >
            {t('ui.clear-filters')}
          </button>
        </div>
        {options.map((marker) => (
          <label key={marker} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 hover:bg-zone-hover has-checked:bg-white/5">
            <input
              type="checkbox"
              className="size-4 cursor-pointer accent-zone-acid [color-scheme:dark]"
              checked={selected.includes(marker)}
              onChange={(event) => onChange(event.target.checked
                ? [...selected, marker]
                : selected.filter((item) => item !== marker))}
            />
            <span className={`rounded-full px-2 py-0.5 text-[13px] ${badgeStyle(marker)}`}>{label(marker)}</span>
            <span aria-hidden="true" className="ml-auto text-[13px] text-zone-muted tabular-nums">{counts.get(marker)}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
