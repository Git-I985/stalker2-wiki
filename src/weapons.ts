import data from '../data.json'

export type Weapon = {
  type: string
  name: string
  image: string
  link: string
  damage: number | null
  handiness: number | null
  rateOfFire: number | null
  accuracy: number | null
  weight: number
  caliber: string
  markers: string[]
  variantOf: string | null
  mapLocationId: string | null
}

const HIDDEN_TYPES = new Set(['Grenade'])

export const weapons: Weapon[] = data.filter((weapon) => !HIDDEN_TYPES.has(weapon.type))

export const STAT_KEYS = ['damage', 'handiness', 'rateOfFire', 'accuracy'] as const

export type StatKey = (typeof STAT_KEYS)[number]

export const STAT_MAX = 5

export const STAT_SHORT: Record<StatKey, string> = {
  damage: 'DMG',
  handiness: 'HND',
  rateOfFire: 'ROF',
  accuracy: 'ACC',
}

export const COLUMN_LABELS: Record<StatKey | 'weight' | 'name', string> = {
  damage: 'Damage',
  handiness: 'Handiness',
  rateOfFire: 'Rate of fire',
  accuracy: 'Accuracy',
  weight: 'Weight',
  name: 'Name',
}

export type MarkerStyle = { card: string; badge: string }

export const MARKER_STYLES: Record<string, MarkerStyle> = {
  'Cost of Hope': { card: 'border-mark-dlc/70 bg-mark-dlc/8 hover:border-mark-dlc', badge: 'bg-mark-dlc/15 text-mark-dlc' },
  'Ultimate Ed.': {
    card: 'border-mark-ultimate/70 bg-mark-ultimate/8 hover:border-mark-ultimate',
    badge: 'bg-mark-ultimate/15 text-mark-ultimate',
  },
  'Deluxe Ed.': {
    card: 'border-mark-deluxe/70 bg-mark-deluxe/8 hover:border-mark-deluxe',
    badge: 'bg-mark-deluxe/15 text-mark-deluxe',
  },
  'Pre-Order': {
    card: 'border-mark-preorder/70 bg-mark-preorder/8 hover:border-mark-preorder',
    badge: 'bg-mark-preorder/15 text-mark-preorder',
  },
  'Update 2.0': {
    card: 'border-mark-update/70 bg-mark-update/8 hover:border-mark-update',
    badge: 'bg-mark-update/15 text-mark-update',
  },
}

export const DEFAULT_MARKER_STYLE: MarkerStyle = {
  card: 'border-zone-dim/70 bg-zone-dim/8 hover:border-zone-dim',
  badge: 'bg-zone-dim/15 text-zone-dim',
}

export const VARIANTS_BY_BASE = new Map<string, Weapon[]>()
for (const weapon of weapons) {
  if (weapon.variantOf) {
    const siblings = VARIANTS_BY_BASE.get(weapon.variantOf) ?? []
    siblings.push(weapon)
    VARIANTS_BY_BASE.set(weapon.variantOf, siblings)
  }
}

export const BASE_WEAPONS = weapons.filter((weapon) => !weapon.variantOf)

export function familySize(weapon: Weapon) {
  return 1 + (VARIANTS_BY_BASE.get(weapon.name)?.length ?? 0)
}

export function differingStats(variant: Weapon, base: Weapon) {
  const stats = STAT_KEYS.filter((key) => variant[key] !== base[key]).map((key) => ({
    label: STAT_SHORT[key],
    value: String(variant[key] ?? '—'),
  }))
  if (variant.weight !== base.weight) stats.push({ label: 'KG', value: String(variant.weight) })
  if (variant.caliber !== base.caliber) stats.push({ label: 'AMMO', value: variant.caliber })
  return stats
}

const countByType = new Map<string, number>()
for (const weapon of BASE_WEAPONS) {
  countByType.set(weapon.type, (countByType.get(weapon.type) ?? 0) + familySize(weapon))
}

export const WEAPON_TYPES = [...countByType.keys()].sort(
  (a, b) => countByType.get(b)! - countByType.get(a)!,
)

export const WEAPONS_PER_TYPE = countByType

export const MAP_LOCATION_URL =
  "https://mapgenie.io/stalker-2-heart-of-chornobyl/maps/the-zone?locationIds=";

const TRANSPARENT_IMAGE_HOST = "stalker2.wiki.fextralife.com";

export function hasTransparentImage(weapon: Weapon) {
  return weapon.image.includes(TRANSPARENT_IMAGE_HOST);
}

export const CARD_COLUMN_WIDTH_REM = 14

export function columnsFor(cardCount: number) {
  return Math.min(3, Math.max(1, Math.ceil(cardCount / 4)))
}
