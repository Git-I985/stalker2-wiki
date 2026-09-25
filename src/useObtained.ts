import { useCallback, useEffect, useState } from 'react'
import en from './i18n/en.json'

const STORAGE_KEY = 'stalker2-obtained'

// Entries used to be weapon names; map any leftovers onto ids so saved progress survives.
const ID_BY_NAME = new Map(
  Object.entries(en)
    .filter(([key]) => key.startsWith('weapons.'))
    .map(([key, name]) => [name, key.slice('weapons.'.length)]),
)

function readStored(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter((item) => typeof item === 'string').map((item) => ID_BY_NAME.get(item) ?? item)
  } catch {
    return []
  }
}

function writeStored(names: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(names))
  } catch {
    return
  }
}

export function useObtained() {
  const [obtained, setObtained] = useState(() => new Set(readStored()))

  useEffect(() => {
    writeStored([...obtained])
  }, [obtained])

  const toggle = useCallback((name: string) => {
    setObtained((current) => {
      const next = new Set(current)
      if (!next.delete(name)) next.add(name)
      return next
    })
  }, [])

  return { obtained, toggle }
}
