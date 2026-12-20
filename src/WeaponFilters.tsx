import { useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { FILTER_STATUSES, type FilterStatus } from './useObtained'
import { badgeStyle } from './weapons'

type Props = {
  status: FilterStatus | null
  onStatusChange: (status: FilterStatus | null) => void
  matchAll: boolean
  onMatchAllChange: (all: boolean) => void
  counts: ReadonlyMap<string, number>
  selected: string[]
  onChange: (markers: string[]) => void
}

export function WeaponFilters({
  status, onStatusChange, matchAll, onMatchAllChange, counts, selected, onChange,
}: Props) {
  const { t, i18n } = useTranslation()
  const id = useId()
  const activeCount = selected.length + Number(status !== null)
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
        <div className="sticky top-0 z-10 -mx-2 grid gap-2 bg-zone-surface p-2">
          <div role="radiogroup" aria-label={t('ui.marker-mode')} className="filter-segments grid-cols-2">
            {(['or', 'and'] as const).map((mode) => (
              <label key={mode}>
                <input
                  type="radio"
                  name={id}
                  className="sr-only"
                  checked={matchAll === (mode === 'and')}
                  onChange={() => onMatchAllChange(mode === 'and')}
                />
                {t(`ui.match-${mode}`)}
                <span className="font-mono text-[11px] font-bold">{mode.toUpperCase()}</span>
              </label>
            ))}
          </div>
          <div role="group" aria-label={t('ui.weapon-status')} className="filter-segments grid-cols-[1fr_1fr_1.4fr]">
            {FILTER_STATUSES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={status === option}
                onClick={() => onStatusChange(status === option ? null : option)}
              >
                {t(`ui.status-${option}`)}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-1 flex items-center justify-between px-2 py-2 text-[13px] text-zone-muted">
          {t('ui.markers')}
          <button
            type="button"
            disabled={!activeCount && !matchAll}
            onClick={() => {
              onStatusChange(null)
              onMatchAllChange(false)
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
