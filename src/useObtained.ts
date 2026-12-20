import { useCallback, useEffect, useState } from 'react'
import en from './i18n/en.json'

const OBTAINED_KEY = 'stalker2-obtained'
const MISSED_KEY = 'stalker2-missed'
const HIDE_OBTAINED_KEY = 'stalker2-hide-obtained'
const HIDE_MISSED_KEY = 'stalker2-hide-missed'

export type Status = 'obtained' | 'missed'
export type HiddenStatuses = Record<Status, boolean>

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

function readFlag(key: string, fallback = false) {
  try {
    const value = localStorage.getItem(key)
    return value === null ? fallback : value === 'true'
  } catch {
    return fallback
  }
}

export function isDone(progress: Progress, id: string) {
  return progress.obtained.has(id) || progress.missed.has(id)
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

export function useHiddenStatuses() {
  const [hidden, setHidden] = useState<HiddenStatuses>(() => {
    const legacy = readFlag('stalker2-hide-done')
    return {
      obtained: readFlag(HIDE_OBTAINED_KEY, legacy),
      missed: readFlag(HIDE_MISSED_KEY, legacy),
    }
  })

  useEffect(() => {
    writeStored(HIDE_OBTAINED_KEY, hidden.obtained)
    writeStored(HIDE_MISSED_KEY, hidden.missed)
  }, [hidden])

  return [hidden, setHidden] as const
}
