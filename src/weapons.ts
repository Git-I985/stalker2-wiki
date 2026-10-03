import data from '../data.json'

export type VariantOf = {
  base: string
  confidence: 'confirmed' | 'inferred'
  source: string
}

export type QuestWindow = {
  from: string
  to: string
}

export type Weapon = {
  id: string
  type: string
  image: string
  link: string
  damage: number | null
  handiness: number | null
  rateOfFire: number | null
  accuracy: number | null
  weight: number
  caliber: string
  markers: string[]
  variantOf: VariantOf | null
  mapLocationId: string | null
  questWindow: QuestWindow | null
}

// JSON widens `confidence` to `string`; the alias keeps the other fields structurally checked.
type RawWeapon = Omit<Weapon, 'variantOf'> & {
  variantOf: (Omit<VariantOf, 'confidence'> & { confidence: string }) | null
}

const HIDDEN_TYPES = new Set(['grenade'])

export const weapons: Weapon[] = (data satisfies RawWeapon[] as Weapon[]).filter(
  (weapon) => !HIDDEN_TYPES.has(weapon.type),
)

export const STAT_KEYS = ['damage', 'handiness', 'rateOfFire', 'accuracy'] as const

export type StatKey = (typeof STAT_KEYS)[number]

export const STAT_MAX = 5

export function kebab(key: string) {
  return key.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
}

const EDITION_BADGES: Record<string, string> = {
  'cost-of-hope': 'bg-mark-dlc/15 text-mark-dlc',
  ultimate: 'bg-mark-ultimate/15 text-mark-ultimate',
  deluxe: 'bg-mark-deluxe/15 text-mark-deluxe',
  'pre-order': 'bg-mark-preorder/15 text-mark-preorder',
  'update-2-0': 'bg-mark-update/15 text-mark-update',
}

export const RARITY_ORDER = ['missable', 'branch', 'endgame', 'questline', 'free-pickup'] as const

export type Rarity = (typeof RARITY_ORDER)[number]

export type ButtonGroupStyle = { group: string; idle: string; active: string }

export const RARITY_STYLES: Record<
  Rarity,
  { card: string; row: string; badge: string; text: string; buttons: ButtonGroupStyle }
> = {
  missable: {
    card: 'border-rare-missable/70 bg-rare-missable/8 hover:border-rare-missable',
    row: 'border-rare-missable/70 bg-rare-missable/8',
    badge: 'bg-rare-missable/15 text-rare-missable',
    text: 'text-rare-missable',
    buttons: {
      group: 'border-rare-missable/50 divide-rare-missable/50 bg-rare-missable/10',
      idle: 'text-rare-missable/60 hover:bg-rare-missable/20 hover:text-rare-missable',
      active: 'bg-rare-missable text-zone-bg',
    },
  },
  branch: {
    card: 'border-rare-branch/70 bg-rare-branch/8 hover:border-rare-branch',
    row: 'border-rare-branch/70 bg-rare-branch/8',
    badge: 'bg-rare-branch/15 text-rare-branch',
    text: 'text-rare-branch',
    buttons: {
      group: 'border-rare-branch/50 divide-rare-branch/50 bg-rare-branch/10',
      idle: 'text-rare-branch/60 hover:bg-rare-branch/20 hover:text-rare-branch',
      active: 'bg-rare-branch text-zone-bg',
    },
  },
  endgame: {
    card: 'border-rare-endgame/70 bg-rare-endgame/8 hover:border-rare-endgame',
    row: 'border-rare-endgame/70 bg-rare-endgame/8',
    badge: 'bg-rare-endgame/15 text-rare-endgame',
    text: 'text-rare-endgame',
    buttons: {
      group: 'border-rare-endgame/50 divide-rare-endgame/50 bg-rare-endgame/10',
      idle: 'text-rare-endgame/60 hover:bg-rare-endgame/20 hover:text-rare-endgame',
      active: 'bg-rare-endgame text-zone-bg',
    },
  },
  questline: {
    card: 'border-rare-questline/70 bg-rare-questline/8 hover:border-rare-questline',
    row: 'border-rare-questline/70 bg-rare-questline/8',
    badge: 'bg-rare-questline/15 text-rare-questline',
    text: 'text-rare-questline',
    buttons: {
      group: 'border-rare-questline/50 divide-rare-questline/50 bg-rare-questline/10',
      idle: 'text-rare-questline/60 hover:bg-rare-questline/20 hover:text-rare-questline',
      active: 'bg-rare-questline text-zone-bg',
    },
  },
  'free-pickup': {
    card: 'border-rare-free/70 bg-rare-free/8 hover:border-rare-free',
    row: 'border-rare-free/70 bg-rare-free/8',
    badge: 'bg-rare-free/15 text-rare-free',
    text: 'text-rare-free',
    buttons: {
      group: 'border-rare-free/50 divide-rare-free/50 bg-rare-free/10',
      idle: 'text-rare-free/60 hover:bg-rare-free/20 hover:text-rare-free',
      active: 'bg-rare-free text-zone-bg',
    },
  },
}

export const NEUTRAL_NOTE = 'text-zone-dim'

export const NEUTRAL_CARD = 'border-zone-line bg-zone-panel hover:border-zone-line-hi'

export const VARIANTS_BY_BASE = new Map<string, Weapon[]>()
for (const weapon of weapons) {
  if (weapon.variantOf) {
    const siblings = VARIANTS_BY_BASE.get(weapon.variantOf.base) ?? []
    siblings.push(weapon)
    VARIANTS_BY_BASE.set(weapon.variantOf.base, siblings)
  }
}

export const BASE_WEAPONS = weapons.filter((weapon) => !weapon.variantOf)

export function familySize(weapon: Weapon) {
  return 1 + (VARIANTS_BY_BASE.get(weapon.id)?.length ?? 0)
}

export type StatChange = {
  field: StatKey | 'weight' | 'caliber'
  value: string
}

export function differingStats(variant: Weapon, base: Weapon): StatChange[] {
  const changes: StatChange[] = STAT_KEYS.filter((key) => variant[key] !== base[key]).map((key) => ({
    field: key,
    value: String(variant[key] ?? '—'),
  }))
  if (variant.weight !== base.weight) changes.push({ field: 'weight', value: String(variant.weight) })
  if (variant.caliber !== base.caliber) changes.push({ field: 'caliber', value: variant.caliber })
  return changes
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

export function strongestRarity(markers: readonly string[]): Rarity | null {
  return RARITY_ORDER.find((tag) => markers.includes(tag)) ?? null
}

export function isRarity(marker: string): marker is Rarity {
  return (RARITY_ORDER as readonly string[]).includes(marker)
}

export function badgeStyle(marker: string) {
  if (isRarity(marker)) return RARITY_STYLES[marker].badge
  return EDITION_BADGES[marker] ?? 'bg-zone-dim/15 text-zone-dim'
}
