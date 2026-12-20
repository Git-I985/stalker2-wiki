import { lazy, Suspense, useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import type { Weapon } from './weapons'

const QuestPanel = lazy(() => import('./QuestPanel'))
const CLOSE_DELAY_MS = 200

export function QuestWindowButton({ weapon }: { weapon: Weapon }) {
  const { t } = useTranslation()
  const [anchor, setAnchor] = useState<DOMRect | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const pinned = useRef(false)
  const closeTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const questWindow = weapon.questWindow
  if (!questWindow) return null

  const label = t('ui.quest-availability', { name: t(`weapons.${weapon.id}`) })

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
        aria-haspopup="dialog"
        aria-controls={anchor ? panelId : undefined}
        aria-expanded={anchor !== null}
        onPointerEnter={(event) => event.pointerType === 'mouse' && show()}
        onPointerLeave={hideSoon}
        onClick={() => {
          if (pinned.current) return hide()
          pinned.current = true
          show()
        }}
        className="shrink-0 cursor-pointer text-zone-acid"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
          <path d="M10.25 3.8a2 2 0 0 1 3.5 0l9 15.2A2 2 0 0 1 21 22H3a2 2 0 0 1-1.75-3Z" />
          <path d="M12 9v5m0 3.5v.1" stroke="var(--color-zone-bg)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
      {anchor &&
        createPortal(
          <Suspense fallback={null}>
            <QuestPanel
              id={panelId}
              anchor={anchor}
              buttonRef={buttonRef}
              questWindow={questWindow}
              weaponId={weapon.id}
              onPointerEnter={keepOpen}
              onPointerLeave={hideSoon}
              onDismiss={hide}
            />
          </Suspense>,
          document.body,
        )}
    </>
  )
}
