import { useCallback, useEffect, useState } from 'react'
import en from './i18n/en.json'

const OBTAINED_KEY = 'stalker2-obtained'
const MISSED_KEY = 'stalker2-missed'
const STATUS_FILTER_KEY = 'stalker2-status-filter'

export type Status = 'obtained' | 'missed'
export const FILTER_STATUSES = ['obtained', 'missed', 'pending'] as const
export type FilterStatus = (typeof FILTER_STATUSES)[number]

export type Progress = Record<Status, ReadonlySet<string>>

// Entries used to be weapon names; map any leftovers onto ids so saved progress survives.
const ID_BY_NAME = new Map(
  Object.entries(en)
    .filter(([key]) => key.startsWith('weapons.'))
    .map(([key, name]) => [name, key.slice('weapons.'.length)]),
)

function readStored(key: string): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter((item) => typeof item === 'string').map((item) => ID_BY_NAME.get(item) ?? item)
  } catch {
    return []
  }
}

function writeStored(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    return
  }
}

function readStatusFilter(): FilterStatus | null {
  try {
    const saved = localStorage.getItem(STATUS_FILTER_KEY)
    if (saved !== null) {
      const value = JSON.parse(saved)
      return FILTER_STATUSES.find((status) => value === status) ?? null
    }

    // Only hiding both statuses has an equivalent single selection.
    const legacy = localStorage.getItem('stalker2-hide-done')
    const hideObtained = (localStorage.getItem('stalker2-hide-obtained') ?? legacy) === 'true'
    const hideMissed = (localStorage.getItem('stalker2-hide-missed') ?? legacy) === 'true'
    return hideObtained && hideMissed ? 'pending' : null
  } catch {
    return null
  }
}

export function weaponStatus(progress: Progress, id: string): FilterStatus {
  if (progress.obtained.has(id)) return 'obtained'
  if (progress.missed.has(id)) return 'missed'
  return 'pending'
}

export function isDone(progress: Progress, id: string) {
  return weaponStatus(progress, id) !== 'pending'
}

export function useObtained() {
  const [progress, setProgress] = useState<Progress>(() => {
    const obtained = new Set(readStored(OBTAINED_KEY))
    const missed = new Set(readStored(MISSED_KEY).filter((id) => !obtained.has(id)))
    return { obtained, missed }
  })

  useEffect(() => {
    writeStored(OBTAINED_KEY, [...progress.obtained])
  }, [progress.obtained])

  useEffect(() => {
    writeStored(MISSED_KEY, [...progress.missed])
  }, [progress.missed])

  const toggle = useCallback((id: string, status: Status) => {
    setProgress((current) => {
      const obtained = new Set(current.obtained)
      const missed = new Set(current.missed)
      const [target, other] = status === 'obtained' ? [obtained, missed] : [missed, obtained]
      if (!target.delete(id)) target.add(id)
      other.delete(id)
      return { obtained, missed }
    })
  }, [])

  return { progress, toggle }
}

export function useStatusFilter() {
  const [status, setStatus] = useState(readStatusFilter)

  useEffect(() => {
    writeStored(STATUS_FILTER_KEY, status)
  }, [status])

  return [status, setStatus] as const
}
