import { useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { HiddenStatuses } from './useObtained'
import { badgeStyle } from './weapons'

type Props = {
  hidden: HiddenStatuses
  onHiddenChange: (hidden: HiddenStatuses) => void
  matchAll: boolean
  onMatchAllChange: (all: boolean) => void
  counts: ReadonlyMap<string, number>
  selected: string[]
  onChange: (markers: string[]) => void
}

export function WeaponFilters({
  hidden, onHiddenChange, matchAll, onMatchAllChange, counts, selected, onChange,
}: Props) {
  const { t, i18n } = useTranslation()
  const id = useId()
  const activeCount = selected.length + Number(hidden.obtained) + Number(hidden.missed)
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
        <div className="sticky top-0 z-10 -mx-2 bg-zone-surface p-2">
          <div role="radiogroup" aria-label={t('ui.marker-mode')} className="flex rounded-full border border-zone-line bg-zone-bg p-0.5">
            {(['or', 'and'] as const).map((mode) => (
              <label
                key={mode}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full py-1.5 text-[13px] text-zone-muted hover:text-zone-title has-checked:bg-zone-acid/15 has-checked:text-zone-acid has-focus-visible:outline-2 has-focus-visible:outline-zone-acid"
              >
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
        </div>
        {(['obtained', 'missed'] as const).map((status) => (
          <label key={status} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-[13px] hover:bg-zone-hover has-checked:bg-white/5 has-checked:text-zone-acid">
            <input
              type="checkbox"
              className="size-4 shrink-0 cursor-pointer accent-zone-acid [color-scheme:dark]"
              checked={hidden[status]}
              onChange={(event) => onHiddenChange({ ...hidden, [status]: event.target.checked })}
            />
            {t(`ui.hide-${status}`)}
          </label>
        ))}
        <div className="mt-1 flex items-center justify-between px-2 py-2 text-[13px] text-zone-muted">
          {t('ui.markers')}
          <button
            type="button"
            disabled={!activeCount && !matchAll}
            onClick={() => {
              onHiddenChange({ obtained: false, missed: false })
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
