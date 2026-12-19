import { useTranslation } from 'react-i18next'
import { QuestWindowButton } from './QuestWindow'
import { isDone, type Progress, type Status } from './useObtained'
import {
  NEUTRAL_CARD,
  RARITY_STYLES,
  badgeStyle,
  isRarity,
  strongestRarity,
  STAT_KEYS,
  STAT_MAX,
  differingStats,
  MAP_LOCATION_URL,
  kebab,
  type Rarity,
  type StatKey,
  type Weapon,
} from './weapons'

const localImages = import.meta.glob<string>('./weapon-images/*.png', {
  import: 'default',
  query: '?url',
  eager: true,
})

// Fit each mask to its framed inventory render with the same sizing as the image.
const weaponMasks = import.meta.glob<string>('./weapon-masks/*.svg', {
  import: 'default',
  query: '?url&no-inline',
  eager: true,
})

type Toggle = (id: string, status: Status) => void

type Props = {
  weapon: Weapon
  showBase: boolean
  variants: readonly Weapon[]
  progress: Progress
  highlighted: ReadonlySet<string>
  onToggle: Toggle
}

export function WeaponCard({ weapon, showBase, variants, progress, highlighted, onToggle }: Props) {
  const { t } = useTranslation()
  const done = showBase && isDone(progress, weapon.id)
  const rarity = showBase ? strongestRarity(weapon.markers) : null
  const ammoLabel = weapon.caliber === 'batteries' || weapon.caliber === 'pg-7v' ? 'ui.ammo' : 'ui.caliber'
  const mask = weaponMasks[`./weapon-masks/${weapon.id}.svg`]
  const cardStyle = rarity ? RARITY_STYLES[rarity].card : NEUTRAL_CARD

  return (
    <article
      className={`glass-panel glass-card mb-3 break-inside-avoid p-4 ${cardStyle}`}
    >
      <div className={`relative transition-opacity ${done ? 'opacity-40' : ''}`}>
        {showBase && <StatusDots id={weapon.id} progress={progress} onToggle={onToggle} rarity={rarity} />}
        <div className="weapon-image mb-2">
          <img
            src={localImages[weapon.image] ?? weapon.image}
            alt=""
            loading="lazy"
            style={mask ? { mask: `url("${mask}") center / contain no-repeat` } : undefined}
            className={`aspect-5/2 w-full object-contain ${weapon.type === "pistol" ? "scale-125" : ""}`}
          />
        </div>
        <div className="flex items-center gap-1">
          <a
            href={weapon.link}
            target="_blank"
            rel="noreferrer"
            className={`min-w-0 flex-1 card-heading wrap-anywhere hover:text-zone-acid ${
              showBase && progress.missed.has(weapon.id) ? 'line-through' : ''
            }`}
            title={t(`weapons.${weapon.id}`)}
          >
            {t(`weapons.${weapon.id}`)}
          </a>
          {showBase && <QuestWindowButton weapon={weapon} />}
        </div>
        {showBase && (
          <>
            <Badges weapon={weapon} />
            <BaseSection title={t('ui.standard-version')}>
              <Location weapon={weapon} />
              <HowToObtain weapon={weapon} className="mt-1.5" />
            </BaseSection>
          </>
        )}

        <BaseSection title={t('ui.base-stats')}>
          <dl className="space-y-1 card-data">
            {STAT_KEYS.map((key) => (
              <StatRow key={key} statKey={key} value={weapon[key]} active={highlighted.has(key)} />
            ))}
          </dl>

          <footer className="mt-2 flex justify-between gap-2 card-data text-zone-muted">
            <span>{t(ammoLabel, { value: t(`calibers.${weapon.caliber}`) })}</span>
            <span className={highlighted.has('weight') ? 'text-zone-acid' : ''}>
              {weapon.weight} {t('ui.weight-unit')}
            </span>
          </footer>
        </BaseSection>
      </div>

      {variants.length > 0 && (
        <>
          <h3 className="mt-4 mb-2 card-caption text-zone-muted">
            {t('ui.variations')}
          </h3>
          <ul className="space-y-2">
            {variants.map((variant) => (
              <VariantRow
                key={variant.id}
                variant={variant}
                base={weapon}
                progress={progress}
                onToggle={onToggle}
              />
            ))}
          </ul>
        </>
      )}
    </article>
  )
}

function BaseSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h3 className="mb-2 card-caption text-zone-muted">{title}</h3>
      <div className="-mx-1.5 rounded-md bg-white/5 p-2">{children}</div>
    </section>
  )
}

function VariantRow({
  variant,
  base,
  progress,
  onToggle,
}: {
  variant: Weapon
  base: Weapon
  progress: Progress
  onToggle: Toggle
}) {
  const { t } = useTranslation()
  const changes = differingStats(variant, base)
  const rarity = strongestRarity(variant.markers)

  return (
    <li
      className={`flex gap-2 transition-opacity ${isDone(progress, variant.id) ? 'opacity-40' : ''} ${
        rarity ? `-mx-1.5 rounded-md border-l-2 p-1.5 ${RARITY_STYLES[rarity].row}` : ''
      }`}
    >
      <StatusDots id={variant.id} progress={progress} onToggle={onToggle} rarity={rarity} inline />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <a
            href={variant.link}
            target="_blank"
            rel="noreferrer"
            className={`min-w-0 flex-1 text-sm leading-snug font-semibold tracking-tight text-zone-title wrap-anywhere hover:text-zone-acid ${
              progress.missed.has(variant.id) ? 'line-through' : ''
            }`}
            title={t(`weapons.${variant.id}`)}
          >
            {t(`weapons.${variant.id}`)}
          </a>
          <QuestWindowButton weapon={variant} />
        </div>
        <Badges weapon={variant} />
        {changes.length > 0 && (
          <p className="mt-1.5 card-data text-zone-muted">
            {changes
              .map(
                (change) =>
                  `${t(`ui.stat.${kebab(change.field)}`)} ${
                    change.field === 'caliber' ? t(`calibers.${change.value}`) : change.value
                  }`,
              )
              .join(' · ')}
          </p>
        )}
        <Location weapon={variant} className="mt-1.5" />
        <HowToObtain
          weapon={variant}
          className="mt-1"
        />
      </div>
    </li>
  )
}

const STATUS_DOTS: Record<Status, { glyph: string; label: string; on: string; off: string }> = {
  obtained: {
    glyph: '✓',
    label: 'ui.mark-obtained',
    on: 'bg-zone-acid text-zone-bg',
    off: 'text-zone-dim hover:text-zone-acid',
  },
  missed: {
    glyph: '✕',
    label: 'ui.mark-missed',
    on: 'bg-rare-missable text-zone-bg',
    off: 'text-zone-dim hover:text-rare-missable',
  },
}

const NEUTRAL_GROUP = 'border-zone-dim/60 divide-zone-dim/50 bg-zone-surface/90'

function StatusDots({
  id,
  progress,
  onToggle,
  rarity,
  inline,
}: {
  id: string
  progress: Progress
  onToggle: Toggle
  rarity: Rarity | null
  inline?: boolean
}) {
  const { t } = useTranslation()
  const scheme = rarity ? RARITY_STYLES[rarity].buttons : null

  return (
    <div
      role="group"
      className={`flex shrink-0 flex-col divide-y self-start overflow-hidden rounded-full shadow-[var(--glass-button)] border ${
        scheme ? scheme.group : NEUTRAL_GROUP
      } ${inline ? 'mt-0.5' : 'absolute top-0 left-0 z-10'}`}
    >
      {(Object.keys(STATUS_DOTS) as Status[]).map((status) => {
        const dot = STATUS_DOTS[status]
        const active = progress[status].has(id)
        return (
          <button
            key={status}
            type="button"
            aria-pressed={active}
            aria-label={t(dot.label, { name: t(`weapons.${id}`) })}
            title={t(dot.label, { name: t(`weapons.${id}`) })}
            onClick={() => onToggle(id, status)}
            className={`grid shrink-0 cursor-pointer place-items-center leading-none transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zone-acid ${
              inline ? 'size-4.5 text-[10px]' : 'size-5.5 text-xs'
            } ${scheme ? (active ? scheme.active : scheme.idle) : active ? dot.on : dot.off}`}
          >
            {dot.glyph}
          </button>
        )
      })}
    </div>
  )
}

function Location({ weapon, className = '' }: { weapon: Weapon; className?: string }) {
  const { t, i18n } = useTranslation()
  const key = `location.${weapon.id}`
  const place = i18n.exists(key) ? t(key) : t('ui.location-unknown')
  const content = (
    <>
      <PinIcon />
      <span>{place}</span>
    </>
  )

  if (!weapon.mapLocationId) {
    return (
      <p className={`flex items-start gap-1 card-detail ${className}`}>{content}</p>
    )
  }

  return (
    <a
      href={`${MAP_LOCATION_URL}${weapon.mapLocationId}`}
      target="_blank"
      rel="noreferrer"
      title={t('ui.show-on-map', { name: t(`weapons.${weapon.id}`) })}
      className={`flex w-fit items-start gap-1 card-detail transition-colors hover:text-zone-acid ${className}`}
    >
      {content}
    </a>
  )
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 size-3 shrink-0"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function Badges({ weapon }: { weapon: Weapon }) {
  const { t } = useTranslation()

  if (!weapon.markers.length) return null

  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {weapon.markers.map((marker) => (
        <span
          key={marker}
          title={isRarity(marker) ? t(`markers.${marker}.hint`) : undefined}
          className={`rounded-full px-2 py-0.5 card-tag ${badgeStyle(marker)}`}
        >
          {t(`markers.${marker}`)}
        </span>
      ))}
    </div>
  )
}

function HowToObtain({ weapon, className }: { weapon: Weapon; className: string }) {
  const { t, i18n } = useTranslation()
  const key = `obtain.${weapon.id}`

  if (!i18n.exists(key)) return null

  return <p className={`card-description ${className}`}>{t(key)}</p>
}

function StatRow({
  statKey,
  value,
  active,
}: {
  statKey: StatKey
  value: number | null
  active: boolean
}) {
  const { t } = useTranslation()

  return (
    <div className="flex items-center gap-1.5">
      <dt className="w-8 shrink-0 text-zone-muted" title={t(`ui.column.${kebab(statKey)}`)}>
        {t(`ui.stat.${kebab(statKey)}`)}
      </dt>
      <dd className="flex flex-1 items-center gap-1.5">
        <span className="h-1.5 flex-1 rounded-full bg-black/50 shadow-[inset_0_1px_2px_#0008,0_1px_#fff3]">
          <span
            className={`block h-full rounded-full ${active ? 'bg-zone-acid shadow-[0_0_6px_#fdc91338]' : 'bg-zone-dim'}`}
            style={{ width: `${((value ?? 0) / STAT_MAX) * 100}%` }}
          />
        </span>
        <span className={`w-[4ch] shrink-0 text-right ${active ? 'text-zone-acid' : ''}`}>{value ?? '—'}</span>
      </dd>
    </div>
  )
}
