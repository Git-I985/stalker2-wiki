import { useTranslation } from 'react-i18next'
import {
  NEUTRAL_CARD,
  RARITY_STYLES,
  badgeStyle,
  isRarity,
  strongestRarity,
  STAT_KEYS,
  STAT_MAX,
  VARIANTS_BY_BASE,
  differingStats,
  MAP_LOCATION_URL,
  hasTransparentImage,
  kebab,
  type StatKey,
  type Weapon,
} from './weapons'

type Props = {
  weapon: Weapon
  obtained: ReadonlySet<string>
  highlighted: ReadonlySet<string>
  onToggle: (name: string) => void
}

export function WeaponCard({ weapon, obtained, highlighted, onToggle }: Props) {
  const { t } = useTranslation()
  const variants = VARIANTS_BY_BASE.get(weapon.id) ?? []
  const isObtained = obtained.has(weapon.id)
  const rarity = strongestRarity(weapon.markers)
  const cardStyle = rarity ? RARITY_STYLES[rarity].card : NEUTRAL_CARD

  return (
    <article
      className={`mb-2 break-inside-avoid rounded-sm border p-2 transition-colors ${cardStyle}`}
    >
      <div className={`relative transition-opacity ${isObtained ? 'opacity-40' : ''}`}>
        <ObtainedDot name={weapon.id} obtained={isObtained} onToggle={onToggle} />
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
            className="min-w-0 flex-1 truncate text-[13px] font-semibold text-zone-text hover:text-zone-acid hover:underline"
            title={t(`weapons.${weapon.id}`)}
          >
            {t(`weapons.${weapon.id}`)}
          </a>
          <MapLink weapon={weapon} />
        </div>
        <Badges weapon={weapon} />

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
                obtained={obtained.has(variant.id)}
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
  obtained,
  onToggle,
}: {
  variant: Weapon
  base: Weapon
  obtained: boolean
  onToggle: (name: string) => void
}) {
  const { t } = useTranslation()
  const changes = differingStats(variant, base)
  const rarity = strongestRarity(variant.markers)

  return (
    <li
      className={`flex gap-1.5 transition-opacity ${obtained ? 'opacity-40' : ''} ${
        rarity ? `-ml-1 rounded-xs border-l-2 py-0.5 pr-1 pl-1 ${RARITY_STYLES[rarity].row}` : ''
      }`}
    >
      <ObtainedDot name={variant.id} obtained={obtained} onToggle={onToggle} inline />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <a
            href={variant.link}
            target="_blank"
            rel="noreferrer"
            className="min-w-0 flex-1 truncate text-[11px] text-zone-text hover:text-zone-acid hover:underline"
            title={t(`weapons.${variant.id}`)}
          >
            {t(`weapons.${variant.id}`)}
          </a>
          <MapLink weapon={variant} />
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
      </div>
    </li>
  )
}

function ObtainedDot({
  name,
  obtained,
  onToggle,
  inline,
}: {
  name: string
  obtained: boolean
  onToggle: (name: string) => void
  inline?: boolean
}) {
  const { t } = useTranslation()

  return (
    <button
      type="button"
      aria-pressed={obtained}
      aria-label={t('ui.mark-obtained', { name: t(`weapons.${name}`) })}
      onClick={() => onToggle(name)}
      className={`grid size-4 shrink-0 cursor-pointer place-items-center rounded-full border text-[9px] leading-none ${
        inline ? 'mt-0.5' : 'absolute top-0 left-0 z-10 size-5 text-[11px]'
      } ${
        obtained
          ? 'border-zone-acid bg-zone-acid text-zone-bg'
          : 'border-zone-dim/60 bg-zone-bg/70 text-transparent hover:border-zone-acid'
      }`}
    >
      ✓
    </button>
  )
}

function MapLink({ weapon }: { weapon: Weapon }) {
  const { t } = useTranslation()

  if (!weapon.mapLocationId) return null

  const label = t('ui.show-on-map', { name: t(`weapons.${weapon.id}`) })

  return (
    <a
      href={`${MAP_LOCATION_URL}${weapon.mapLocationId}`}
      target="_blank"
      rel="noreferrer"
      title={label}
      aria-label={label}
      className="shrink-0 text-zone-dim transition-colors hover:text-zone-acid"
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
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    </a>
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
