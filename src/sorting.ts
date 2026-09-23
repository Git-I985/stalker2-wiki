import {
  createSortedRowModel,
  rowSortingFeature,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  type SortingState,
} from '@tanstack/react-table'
import { STAT_KEYS, type Weapon } from './weapons'

export const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { basic: sortFn_basic, text: sortFn_text },
})

export const columns = [
  { id: 'name', accessorFn: (weapon: Weapon) => weapon.name, sortFn: 'text' as const },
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

export const SORT_IDS = ['damage', 'handiness', 'rateOfFire', 'accuracy', 'weight', 'name']

export const DEFAULT_SORTING: SortingState = [{ id: 'damage', desc: true }]
