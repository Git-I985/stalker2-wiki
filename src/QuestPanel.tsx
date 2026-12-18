import { useEffect, useLayoutEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { byId, numberOf, sections } from './quests'
import type { QuestWindow } from './weapons'
import './QuestPanel.css'

function placePanel(anchor: DOMRect) {
  const margin = 10
  const gap = 8
  const width = Math.min(356, window.innerWidth - 2 * margin)
  const height = Math.min(480, window.innerHeight - 2 * margin)
  const maxLeft = window.innerWidth - width - margin
  const left = anchor.left - gap - width
  const right = anchor.right + gap
  if (left >= margin || right <= maxLeft) {
    return {
      width, height, left: left >= margin ? left : right,
      top: Math.max(margin, Math.min(anchor.top + anchor.height / 2 - height / 2, window.innerHeight - height - margin)),
    }
  }

  const above = anchor.top - margin - gap
  const below = window.innerHeight - anchor.bottom - margin - gap
  const available = Math.max(above, below)
  // Keep the list usable on short screens, even if the panel overlaps the trigger.
  const h = Math.min(height, Math.max(340, available))
  return {
    width, height: h, left: Math.max(margin, Math.min(anchor.right - width, maxLeft)),
    top: available < h ? (window.innerHeight - h) / 2 : above > below ? anchor.top - gap - h : anchor.bottom + gap,
  }
}

type Props = {
  id: string
  anchor: DOMRect
  buttonRef: RefObject<HTMLButtonElement | null>
  questWindow: QuestWindow
  weaponId: string
  onPointerEnter: () => void
  onPointerLeave: (event: PointerEvent) => void
  onDismiss: () => void
}

export default function QuestPanel({
  id, anchor, buttonRef, questWindow, weaponId, onPointerEnter, onPointerLeave, onDismiss,
}: Props) {
  const { t, i18n } = useTranslation()
  const ru = i18n.resolvedLanguage === 'ru'
  const panelRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const firstRef = useRef<HTMLLIElement>(null)
  const lastRef = useRef<HTMLLIElement>(null)
  const from = byId.get(questWindow.from)!
  const to = byId.get(questWindow.to)!
  const line = from.line
  const titleId = id + '-title'
  const lineTitle = t(line === 'dlc' ? 'map.dlcTitle' : 'map.story')

  useLayoutEffect(() => {
    const list = listRef.current!
    const first = firstRef.current!
    const last = lastRef.current ?? first
    const span = last.offsetTop + last.offsetHeight - first.offsetTop
    list.scrollTop = first.offsetTop - Math.max(0, (list.clientHeight - span) / 2)
    if (buttonRef.current?.matches(':focus-visible')) list.focus({ preventScroll: true })
  }, [buttonRef, ru])

  useEffect(() => {
    const inside = (target: EventTarget | null) =>
      target instanceof Node &&
      (panelRef.current?.contains(target) || buttonRef.current?.contains(target))
    const dismissOutside = (event: Event) => !inside(event.target) && onDismiss()
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (panelRef.current?.contains(document.activeElement)) buttonRef.current?.focus({ preventScroll: true })
      onDismiss()
    }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('focusin', dismissOutside)
    document.addEventListener('scroll', dismissOutside, true)
    document.addEventListener('keydown', escape)
    window.addEventListener('resize', onDismiss)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('focusin', dismissOutside)
      document.removeEventListener('scroll', dismissOutside, true)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('resize', onDismiss)
    }
  }, [buttonRef, onDismiss])

  return (
    <div
      id={id} role="dialog" aria-labelledby={titleId} ref={panelRef}
      className="quest-panel glass-panel" data-line={line} style={placePanel(anchor)}
      onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}
    >
      <header>
        <div className="card-caption">
          {lineTitle}
          <span>{numberOf(from)}{from !== to && ` ${questWindow.either ? t('ui.quest-or') : '→'} ${numberOf(to)}`}</span>
        </div>
        <button type="button" className="glass-button" aria-label={t('map.close')} onClick={onDismiss}>
          <svg width="15" height="15" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 3l10 10M13 3 3 13" />
          </svg>
        </button>
        <h3 id={titleId}>{t(`weapons.${weaponId}`)}</h3>
        <p>{t(`obtain.${weaponId}`)}</p>
      </header>
      <ol ref={listRef} tabIndex={0} aria-label={lineTitle}>
        {sections[line].map(q => {
          // A branch between two matching quest numbers is not a pickup opportunity.
          const active = q === from || q === to
          const condition = ru ? q.condition : q.conditionEn
          const side = line === 'dlc' && q.region
          return (
            <li
              key={q.id}
              ref={q === from ? firstRef : q === to ? lastRef : undefined}
              className={active ? 'is-available' : undefined}
            >
              <span>{numberOf(q)}</span>
              <div>
                {ru ? q.title : q.en}
                {(side || condition) && <small>{[side && t('ui.quest-side'), condition].filter(Boolean).join(' · ')}</small>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
