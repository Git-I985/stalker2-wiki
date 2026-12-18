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
