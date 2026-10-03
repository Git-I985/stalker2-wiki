import { useTranslation } from 'react-i18next'
import { QuestWindowButton } from './QuestWindow'
import { isDone, type Progress, type Status } from './useObtained'
import {
  NEUTRAL_CARD,
  NEUTRAL_NOTE,
  RARITY_STYLES,
  badgeStyle,
  isRarity,
  strongestRarity,
  STAT_KEYS,
  STAT_MAX,
  differingStats,
  MAP_LOCATION_URL,
  hasTransparentImage,
  kebab,
  type Rarity,
  type StatKey,
  type Weapon,
} from './weapons'

type Toggle = (id: string, status: Status) => void

type Props = {
  weapon: Weapon
  variants: readonly Weapon[]
  progress: Progress
  highlighted: ReadonlySet<string>
  onToggle: Toggle
}

export function WeaponCard({ weapon, variants, progress, highlighted, onToggle }: Props) {
  const { t } = useTranslation()
  const done = isDone(progress, weapon.id)
  const rarity = strongestRarity(weapon.markers)
  const cardStyle = rarity ? RARITY_STYLES[rarity].card : NEUTRAL_CARD

  return (
    <article
      className={`mb-2 break-inside-avoid rounded-sm border p-2 transition-colors ${cardStyle}`}
    >
      <div className={`relative transition-opacity ${done ? 'opacity-40' : ''}`}>
        <StatusDots id={weapon.id} progress={progress} onToggle={onToggle} rarity={rarity} />
        <img
          src={weapon.image}
          alt=""
          loading="lazy"
          className={`mx-auto h-20 w-full ${hasTransparentImage(weapon) ? "object-cover" : "object-contain"}`}
        />
        <div className="flex items-center gap-1">
          <a
            href={weapon.link}
            target="_blank"
            rel="noreferrer"
            className={`min-w-0 flex-1 truncate text-[13px] font-semibold text-zone-text hover:text-zone-acid hover:underline ${
              progress.missed.has(weapon.id) ? 'line-through' : ''
            }`}
            title={t(`weapons.${weapon.id}`)}
          >
            {t(`weapons.${weapon.id}`)}
          </a>
          <QuestWindowButton weapon={weapon} />
        </div>
        <Badges weapon={weapon} />
        <Location weapon={weapon} className="mt-1 text-[10px]" />
        <HowToObtain
          weapon={weapon}
          className="mt-1 text-[10px] text-zone-dim"
        />

        <dl className="mt-1.5 space-y-0.5 font-mono text-[10px]">
          {STAT_KEYS.map((key) => (
            <StatRow key={key} statKey={key} value={weapon[key]} active={highlighted.has(key)} />
          ))}
        </dl>

        <footer className="mt-1.5 flex justify-between font-mono text-[10px] text-zone-dim">
          <span className="truncate" title={t(`calibers.${weapon.caliber}`)}>
            {t(`calibers.${weapon.caliber}`)}
          </span>
          <span className={highlighted.has('weight') ? 'text-zone-acid' : ''}>
            {weapon.weight} {t('ui.weight-unit')}
          </span>
        </footer>
      </div>

      {variants.length > 0 && (
        <>
          <p className="mt-2 mb-1 font-mono text-[9px] tracking-widest text-zone-dim uppercase">
            {t('ui.variations')}
          </p>
          <ul className="space-y-1">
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
      className={`flex gap-1.5 transition-opacity ${isDone(progress, variant.id) ? 'opacity-40' : ''} ${
        rarity ? `-ml-1 rounded-xs border-l-2 py-0.5 pr-1 pl-1 ${RARITY_STYLES[rarity].row}` : ''
      }`}
    >
      <StatusDots id={variant.id} progress={progress} onToggle={onToggle} rarity={rarity} inline />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <a
            href={variant.link}
            target="_blank"
            rel="noreferrer"
            className={`min-w-0 flex-1 truncate text-[11px] text-zone-text hover:text-zone-acid hover:underline ${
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
          <p className="mt-0.5 font-mono text-[9px] text-zone-dim">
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
        <Location weapon={variant} className="mt-0.5 text-[9px]" />
        <HowToObtain
          weapon={variant}
          className={`mt-0.5 text-[9px] ${rarity ? RARITY_STYLES[rarity].text : NEUTRAL_NOTE}`}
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

const NEUTRAL_GROUP = 'border-zone-dim/60 divide-zone-dim/60 bg-transparent'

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
      className={`flex shrink-0 flex-col divide-y self-start overflow-hidden rounded-sm border ${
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
              inline ? 'size-4 text-[9px]' : 'size-5 text-[11px]'
            } ${scheme ? (active ? scheme.active : scheme.idle) : active ? dot.on : dot.off}`}
          >
            {dot.glyph}
          </button>
        )
      })}
    </div>
  )
}

function Location({ weapon, className }: { weapon: Weapon; className: string }) {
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
      <p className={`flex items-start gap-1 leading-snug text-zone-dim ${className}`}>{content}</p>
    )
  }

  return (
    <a
      href={`${MAP_LOCATION_URL}${weapon.mapLocationId}`}
      target="_blank"
      rel="noreferrer"
      title={t('ui.show-on-map', { name: t(`weapons.${weapon.id}`) })}
      className={`flex w-fit items-start gap-1 leading-snug text-zone-dim transition-colors hover:text-zone-acid ${className}`}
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
      className="mt-px size-3 shrink-0"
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
    <div className="mt-1 flex flex-wrap gap-1">
      {weapon.markers.map((marker) => (
        <span
          key={marker}
          title={isRarity(marker) ? t(`markers.${marker}.hint`) : undefined}
          className={`rounded-xs px-1 py-px text-[9px] font-medium ${badgeStyle(marker)}`}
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

  return <p className={`leading-snug ${className}`}>{t(key)}</p>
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
      <dt className="w-7 shrink-0 text-zone-dim" title={t(`ui.column.${kebab(statKey)}`)}>
        {t(`ui.stat.${kebab(statKey)}`)}
      </dt>
      <dd className="flex flex-1 items-center gap-1.5">
        <span className="h-1 flex-1 rounded-full bg-zone-line">
          <span
            className={`block h-full rounded-full ${active ? 'bg-zone-acid' : 'bg-zone-dim'}`}
            style={{ width: `${((value ?? 0) / STAT_MAX) * 100}%` }}
          />
        </span>
        <span className={`w-6 text-right ${active ? 'text-zone-acid' : ''}`}>{value ?? '—'}</span>
      </dd>
    </div>
  )
}
