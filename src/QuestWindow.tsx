import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { QUEST_LINES, questPosition } from './quests'
import type { QuestWindow, Weapon } from './weapons'

const PANEL_WIDTH_PX = 256
const VIEWPORT_MARGIN_PX = 8
const PANEL_GAP_PX = 4
const CLOSE_DELAY_MS = 150

export function QuestWindowButton({ weapon }: { weapon: Weapon }) {
  const { t } = useTranslation()
  const [anchor, setAnchor] = useState<DOMRect | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const pinned = useRef(false)
  const closeTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const questWindow = weapon.questWindow
  if (!questWindow) return null

  const sameSlot =
    questPosition(questWindow.from).index === questPosition(questWindow.to).index
  const labelKey =
    questWindow.from === questWindow.to
      ? 'ui.quest-window-single'
      : sameSlot
        ? 'ui.quest-window-either'
        : 'ui.quest-window'
  const label = t(labelKey, {
    name: t(`weapons.${weapon.id}`),
    from: t(`quests.${questWindow.from}`),
    to: t(`quests.${questWindow.to}`),
  })

  const show = () => {
    window.clearTimeout(closeTimer.current)
    const button = buttonRef.current
    if (button) setAnchor((current) => current ?? button.getBoundingClientRect())
  }
  const hide = () => {
    window.clearTimeout(closeTimer.current)
    pinned.current = false
    setAnchor(null)
  }
  const keepOpen = () => window.clearTimeout(closeTimer.current)
  const hideSoon = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || pinned.current) return
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setAnchor(null), CLOSE_DELAY_MS)
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={anchor !== null}
        onPointerEnter={(event) => event.pointerType === 'mouse' && show()}
        onPointerLeave={hideSoon}
        onClick={() => {
          if (pinned.current) return hide()
          pinned.current = true
          show()
        }}
        className={`shrink-0 cursor-pointer transition-colors hover:text-zone-acid ${
          anchor ? 'text-zone-acid' : 'text-zone-dim'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-3.5"
        >
          <path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2" />
        </svg>
      </button>
      {anchor &&
        createPortal(
          <QuestPanel
            anchor={anchor}
            buttonRef={buttonRef}
            questWindow={questWindow}
            title={label}
            onPointerEnter={keepOpen}
            onPointerLeave={hideSoon}
            onDismiss={hide}
          />,
          document.body,
        )}
    </>
  )
}

type PanelPosition = { top: number; left: number; maxHeight: number }

function placePanel(anchor: DOMRect, contentHeight: number): PanelPosition {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const leftSide = anchor.left - PANEL_GAP_PX - PANEL_WIDTH_PX
  const rightSide = anchor.right + PANEL_GAP_PX
  const fitsLeft = leftSide >= VIEWPORT_MARGIN_PX
  const fitsRight = rightSide + PANEL_WIDTH_PX <= viewportWidth - VIEWPORT_MARGIN_PX

  if (fitsLeft || fitsRight) {
    const maxHeight = viewportHeight - 2 * VIEWPORT_MARGIN_PX
    const height = Math.min(contentHeight, maxHeight)
    const top = Math.min(
      Math.max(anchor.top + anchor.height / 2 - height / 2, VIEWPORT_MARGIN_PX),
      viewportHeight - VIEWPORT_MARGIN_PX - height,
    )
    return { top, left: fitsLeft ? leftSide : rightSide, maxHeight }
  }

  const left = Math.max(
    VIEWPORT_MARGIN_PX,
    Math.min(anchor.right - PANEL_WIDTH_PX, viewportWidth - PANEL_WIDTH_PX - VIEWPORT_MARGIN_PX),
  )
  const spaceBelow = viewportHeight - VIEWPORT_MARGIN_PX - anchor.bottom - PANEL_GAP_PX
  const spaceAbove = anchor.top - PANEL_GAP_PX - VIEWPORT_MARGIN_PX
  if (contentHeight <= spaceBelow || spaceBelow >= spaceAbove) {
    return { top: anchor.bottom + PANEL_GAP_PX, left, maxHeight: spaceBelow }
  }
  const height = Math.min(contentHeight, spaceAbove)
  return { top: anchor.top - PANEL_GAP_PX - height, left, maxHeight: spaceAbove }
}

function activeQuests(slot: readonly string[], index: number, from: number, to: number, questWindow: QuestWindow) {
  if (index < from || index > to) return new Set<string>()
  const edges = [index === from && questWindow.from, index === to && questWindow.to].filter(Boolean)
  return new Set(edges.length > 0 ? slot.filter((id) => edges.includes(id)) : slot)
}

function QuestPanel({
  anchor,
  buttonRef,
  questWindow,
  title,
  onPointerEnter,
  onPointerLeave,
  onDismiss,
}: {
  anchor: DOMRect
  buttonRef: RefObject<HTMLButtonElement | null>
  questWindow: QuestWindow
  title: string
  onPointerEnter: () => void
  onPointerLeave: (event: PointerEvent) => void
  onDismiss: () => void
}) {
  const { t } = useTranslation()
  const panelRef = useRef<HTMLDivElement>(null)
  const firstActiveRef = useRef<HTMLLIElement>(null)
  const dismissRef = useRef(onDismiss)
  const [position, setPosition] = useState<PanelPosition | null>(null)

  const { line, index: from } = questPosition(questWindow.from)
  const to = questPosition(questWindow.to).index

  useLayoutEffect(() => {
    dismissRef.current = onDismiss
  })

  useLayoutEffect(() => {
    if (panelRef.current) setPosition(placePanel(anchor, panelRef.current.scrollHeight))
  }, [anchor])

  useLayoutEffect(() => {
    const panel = panelRef.current
    const row = firstActiveRef.current
    if (panel && row) panel.scrollTop = row.offsetTop - panel.clientHeight / 2 + row.offsetHeight / 2
  }, [position])

  useEffect(() => {
    const inside = (target: EventTarget | null) =>
      target instanceof Node &&
      (panelRef.current?.contains(target) || buttonRef.current?.contains(target))
    const dismiss = () => dismissRef.current()
    const onPointerDown = (event: globalThis.PointerEvent) => !inside(event.target) && dismiss()
    const onScroll = (event: Event) => !inside(event.target) && dismiss()
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && dismiss()
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('scroll', onScroll, true)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', dismiss)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('scroll', onScroll, true)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', dismiss)
    }
  }, [buttonRef])

  return (
    <div
      ref={panelRef}
      role="tooltip"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      style={{
        ...(position ?? { top: 0, left: 0, maxHeight: window.innerHeight }),
        width: PANEL_WIDTH_PX,
        visibility: position ? 'visible' : 'hidden',
      }}
      className="fixed z-50 overflow-y-auto overscroll-contain rounded-sm border border-zone-line-hi bg-zone-panel p-2 shadow-lg shadow-black/60"
    >
      <p className="mb-1.5 text-[10px] leading-snug text-zone-text">{title}</p>
      <p className="mb-1 font-mono text-[9px] tracking-widest text-zone-dim uppercase">
        {t(`ui.quest-line.${line}`)}
      </p>
      <ol className="space-y-px font-mono text-[10px] leading-snug">
        {QUEST_LINES[line].map((slot, index) => {
          const active = activeQuests(slot, index, from, to, questWindow)
          const names = new Map<string, boolean>()
          for (const id of slot) {
            const name = t(`quests.${id}`)
            names.set(name, (names.get(name) ?? false) || active.has(id))
          }
          return (
            <li
              key={slot.join('|')}
              ref={index === from ? firstActiveRef : undefined}
              className={`flex gap-1.5 rounded-xs px-1 text-zone-dim ${active.size > 0 ? 'bg-zone-acid/15' : ''}`}
            >
              <span className="w-4 shrink-0 text-right opacity-60">{index + 1}</span>
              <span>
                {[...names].map(([name, isActive], position) => (
                  <span key={name}>
                    {position > 0 && ' / '}
                    <span className={isActive ? 'text-zone-acid' : ''}>{name}</span>
                  </span>
                ))}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
