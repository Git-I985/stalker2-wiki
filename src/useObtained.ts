import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'stalker2-obtained'

function readStored(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(raw) ? raw.filter((item) => typeof item === 'string') : []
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
