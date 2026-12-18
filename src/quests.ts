import { quests, type Quest } from './quests/data'

export const byId = new Map(quests.map(q => [q.id, q]))
export const sections = {
  main: quests.filter(q => q.line === 'main'),
  dlc: quests.filter(q => q.line === 'dlc'),
  side: quests.filter(q => q.line === 'side'),
}
export function groups<K>(items: Quest[], key: (q: Quest) => K) {
  const result = new Map<K, Quest[]>()
  for (const q of items) {
    const k = key(q)
    if (!result.has(k)) result.set(k, [])
    result.get(k)!.push(q)
  }
  return result
}
export const groupOf = (q: Quest) => q.id.startsWith('supack-') ? 'Stories Untold' : q.region!
export const regions = groups(sections.side, groupOf)
export const sideIndex = [...regions.values()].flat()
export const numberOf = (q: Quest) => String((q.line === 'side' ? sideIndex : sections[q.line]).indexOf(q) + 1).padStart(2, '0')
