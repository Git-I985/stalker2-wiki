import { MarkerType, type BuiltInEdge, type Edge, type Node } from '@xyflow/react'
import { quests, type Line, type Quest } from './data'

export const WIDTH = 432
export const GAP = 380
const STEP = WIDTH + 52
export const colors = { main: '#b7db68', side: '#70c7d9', dlc: '#ffac62' }
export const byId = new Map(quests.map(q => [q.id, q]))
export const sections = {
  main: quests.filter(q => q.line === 'main'),
  dlc: quests.filter(q => q.line === 'dlc'),
  side: quests.filter(q => q.line === 'side'),
}
function groups<K>(items: Quest[], key: (q: Quest) => K) {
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
export type Card = Node<{ quest: Quest }, 'quest'>
export type Sign = Node<{ region: string }, 'sign'>
export type MapNode = Card | Sign

// These are landmarks for visiting a region, not requirements for every local job.
const landmarks: Record<string, string> = {
  'Малая Зона': 'e02-mq01', 'Свалка': 'e03-mq05', 'Дикий остров': 'e04-mq01',
  'Затон': 'e05-mq01', 'Цементный завод': 'e03-mq06', 'Росток': 'e05-mq02',
  'Химзавод': 'e07-mq02', 'Кордон': 'e11-mq01', 'Малахит': 'e08-mq01',
  'Дуга': 'e07-mq03', 'Рыжий лес': 'e10-mq01', 'Янов': 'e12-mq01',
  'Stories Untold': 'e02-mq03-c01',
}

const cards: Card[] = []
const signs: Sign[] = []
const edges: (BuiltInEdge | Edge<Record<string, never>, 'rail'>)[] = []
const placed = new Map<string, Card>()
const addCard = (quest: Quest, column: number, row: number) => {
  const card: Card = {
    id: quest.id, type: 'quest', data: { quest },
    position: { x: column * STEP - WIDTH / 2, y: row * GAP },
    ariaLabel: quest.title,
  }
  cards.push(card)
  placed.set(quest.id, card)
}
function connect(source: string, target: string, line: Line, side = false, hint = false) {
  const color = colors[line]
  // A second independent job in a row needs the horizontal gutter above it.
  const rail = side && (placed.get(target)?.position.x ?? 0) < -3 * STEP
  edges.push({
    source, target, id: source + ':' + target,
    sourceHandle: side ? 'left' : 'out', targetHandle: side && !rail ? 'right' : 'in',
    ...(rail ? { type: 'rail' as const } : {
      type: 'smoothstep' as const,
      pathOptions: side ? { borderRadius: 9 } : { stepPosition: 1, offset: 19, borderRadius: 8 },
    }),
    style: { stroke: color, strokeWidth: 1.8, strokeDasharray: hint ? '5 6' : undefined },
    markerEnd: { type: MarkerType.ArrowClosed, color, width: 15, height: 15 },
  })
}

// Longest path puts alternative missions on the same row. Keep bypasses clear.
for (const line of ['main', 'dlc'] as const) {
  const ranks = new Map<string, number>()
  for (const q of sections[line]) {
    const row = Math.max(-1, ...q.after.map(id =>
      ranks.get(id) ?? placed.get(id)!.position.y / GAP)) + 1
    ranks.set(q.id, row)
  }
  for (const [row, group] of groups(sections[line], q => ranks.get(q.id)!)) {
    const origin = line === 'main' ? 0 : 2.25
    group.forEach((q, i) => {
      let col = i - (group.length - 1) / 2
      if (group.length === 1 && sections[line].some(next =>
        next.after.includes(q.id) && next.after.some(id => q.after.includes(id)))) col = .65
      if (q.id === 'e07-mq06') col = -.5
      if (q.id === 'coh-dangerous-way') col = .5
      addCard(q, origin + col, row)
      for (const id of q.after) connect(id, q.id, line)
    })
  }
}

// Each location is a separate expandable branch. Only one is open at a time.
for (const [region, local] of regions) {
  const anchor = placed.get(landmarks[region]) ?? placed.get(local[0].after[0]) ?? cards[0]
  const id = 'region-' + region
  const x = anchor.position.x - 285
  const y = anchor.position.y + 104
  signs.push({ id, type: 'sign', position: { x, y }, data: { region } })
  connect(anchor.id, id, 'side', true, true)
  let row = anchor.position.y / GAP
  for (const q of local) {
    const parents = q.after.filter(p => local.some(other => other.id === p))
    const parallel = q.id === 'supack-sq96-c02' || q.id === 'sq18'
    addCard(q, parallel ? -3.55 : -2.55, row)
    for (const parent of parents) connect(parent, q.id, 'side')
    if (!parents.length) connect(id, q.id, 'side', true, true)
    if (!parallel) row++
  }
}

export const positions = placed
export function graph(region: string, en = false) {
  const nodes: MapNode[] = [...signs, ...cards.filter(({ data: { quest } }) =>
    quest.line !== 'side' || groupOf(quest) === region).map(card => en ? { ...card, ariaLabel: card.data.quest.en } : card)]
  const ids = new Set(nodes.map(n => n.id))
  return { nodes, edges: edges.filter(e => ids.has(e.source) && ids.has(e.target)) }
}
