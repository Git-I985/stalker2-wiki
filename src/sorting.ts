import {
  createSortedRowModel,
  rowSortingFeature,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  type Row,
  type SortingState,
} from '@tanstack/react-table'
import { STAT_KEYS, type Weapon } from './weapons'

export const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { basic: sortFn_basic, text: sortFn_text },
})

type WeaponRow = Row<typeof features, Weapon>

export function createColumns(translateName: (id: string) => string, locale: string) {
  const collator = new Intl.Collator(locale, { sensitivity: 'base', ignorePunctuation: true })

  return [
    {
      id: 'name',
      accessorFn: (weapon: Weapon) => translateName(weapon.id),
      sortFn: (rowA: WeaponRow, rowB: WeaponRow, columnId: string) =>
        collator.compare(String(rowA.getValue(columnId)), String(rowB.getValue(columnId))),
    },
    ...STAT_KEYS.map((key) => ({
      id: key,
      accessorFn: (weapon: Weapon) => weapon[key] ?? undefined,
      sortFn: 'basic' as const,
      sortUndefined: 'last' as const,
      sortDescFirst: true,
    })),
    {
      id: 'weight',
      accessorFn: (weapon: Weapon) => weapon.weight,
      sortFn: 'basic' as const,
      sortDescFirst: false,
    },
  ]
}

export const SORT_IDS = ['damage', 'handiness', 'rateOfFire', 'accuracy', 'weight', 'name']

export const DEFAULT_SORTING: SortingState = [{ id: 'damage', desc: true }]
