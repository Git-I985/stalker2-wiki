import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Background, BaseEdge, type EdgeProps, Handle, Position, ReactFlow, ReactFlowProvider, useReactFlow, useViewport, type NodeProps } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import './map.css'
import { quests, references, type Line, type Quest } from './data'
import { byId, numberOf, regions, groupOf, sections, sideIndex } from '../quests'
import { graph, positions, WIDTH, type Card, type MapNode, type Sign } from './layout'

import { useTranslation } from 'react-i18next'
import { englishName, inEnglish } from './english'

const english = new Map(quests.map(q => [q.id, inEnglish(q)]))
function useMapText() {
  const { t, i18n } = useTranslation()
  const en = i18n.resolvedLanguage !== 'ru'
  const local = (q: Quest) => en ? english.get(q.id)! : q
  const regionName = (region: string) => en ? englishName(region) : region
  return { t, local, regionName, en }
}

const paths = {
  main: 'M12 2 22 12 12 22 2 12Z M12 8 16 12 12 16 8 12Z',
  side: 'M4 5h16v14H4z M8 12h8 M12 8v8',
  dlc: 'm12 2 9 5v10l-9 5-9-5V7Z M3 7l9 5 9-5 M12 12v10',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  link: 'M7 17 18 6 M7 6h11v11',
  check: 'm4 12 5 5L20 6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  plus: 'M5 12h14M12 5v14', minus: 'M5 12h14',
  home: 'm4 11 8-8 8 8M12 4v17',
  close: 'M5 5l14 14M19 5 5 19',
  fit: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  menu: 'M3 5h18M3 12h18M3 19h18',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6M12 7v.5',
  route: 'M7 21v-5a4 4 0 0 1 4-4h2a4 4 0 0 0 4-4V3m-4 4 4-4 4 4M7 16V3M3 7l4-4 4 4',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  shield: 'M4 5l8-3 8 3v6q0 7-8 11-8-4-8-11ZM8 10h8',
}
function Icon({ name, size = 17 }: { name: keyof typeof paths, size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

const hosts: Record<string, string> = {
  'game8.co': 'Game8', 'gamesisart.ru': 'GamesIsArt', 'stalker.fandom.com': 'Fandom',
  'showgamer.com': 'ShowGamer', 'stopgame.ru': 'StopGame', 'pcgamesn.com': 'PCGamesN',
  'gamepressure.com': 'Gamepressure', 'steamcommunity.com': 'Steam', 'playru.net': 'PlayRU',
  'youtube.com': 'YouTube', 'videogamer.com': 'VideoGamer',
}
function Source({ url, label }: { url: string, label?: string }) {
  const host = new URL(url).hostname.replace(/^www\./, '')
  const { t } = useTranslation()
  return <a className="card-data nodrag nopan" href={url} target="_blank" rel="noopener noreferrer" title={url}>
    {label ?? (url === references.journal ? t('map.journal') : hosts[host] ?? host)}<Icon name="link" size={12} />
  </a>
}

const Actions = createContext<{
  focus: (q: Quest) => void
  toggle: (id: string) => void
  done: Set<string>
  current: string
}>(null!)

const QuestNode = memo(function QuestNode({ data: { quest } }: NodeProps<Card>) {
  const { t, local } = useMapText()
  const q = local(quest)
  const { current, toggle, done, focus } = useContext(Actions)
  const checked = done.has(q.id)
  const guide = sections.dlc.find(next => next.after.includes(q.id) && (q.line === 'main' || next.after.some(id => byId.get(id)!.line === 'main')))
  const requirements = q.line === 'main' ? [] : q.after.map(id => byId.get(id)!).filter(p => p.line === 'main')
  return <article className={`qm-card glass-panel glass-card ${q.line} ${current === q.id ? 'current' : ''}`} style={{ width: WIDTH }}>
    <Handle type="target" position={Position.Top} id="in" />
    <Handle type="target" position={Position.Right} id="right" />
    <Handle type="source" position={Position.Left} id="left" />
    <Handle type="source" position={Position.Bottom} id="out" />
    <div className="qm-meta card-caption"><Icon name={q.line} />{q.line === 'side' ? q.region : q.line === 'main' ? t('map.story') : q.region ? t('map.dlcSide') : t('map.dlcTitle')}
      <span>/ {numberOf(quest)}</span>
      <button className="qm-done nopan nodrag" aria-label={`${t('map.done')} — ${q.title}`} title={checked ? t('map.undo') : t('map.mark')}
        aria-pressed={checked} onClick={() => toggle(q.id)}>{checked && <Icon name="check" size={16} />}</button>
    </div>
    <h2 className="card-heading">{q.title}</h2>
    {q.condition && <div className="qm-condition"><Icon name="route" size={14} />{q.condition}</div>}
    <p className="card-description">{q.description}</p>
    <div className="qm-tags">{q.factions.map((f, index) =>
      <span className="card-tag" key={f} title={index ? t('map.involved') : t('map.primary')}><Icon name="shield" size={13} />{f}</span>)}</div>
    <div className="qm-people card-detail"><Icon name="person" size={15} /><strong title={t('map.giver')}>{q.giver}</strong>
      {q.characters.length > 0 && <span>·&nbsp; {q.characters.join(', ')}</span>}</div>
    <div className="qm-sources">{q.sources.map(url => <Source key={url} url={url} label={url.endsWith("/615761") ? t('map.start') : undefined} />)}</div>
    {guide && <button className="qm-related nodrag nopan" onClick={e => {e.stopPropagation(); focus(guide)}}>
      DLC · {local(guide).title}<Icon name="link" size={15} /></button>}
    {requirements.map(p => <button key={p.id} className="qm-related nodrag nopan" onClick={e => {e.stopPropagation(); focus(p)}}>{t('map.toStory')} · {local(p).title}<Icon name="link" size={14}/></button>)}
  </article>
})
function SignNode({ data: { region } }: NodeProps<Sign>) {
  const { focus } = useContext(Actions)
  const { t, regionName } = useMapText()
  const local = regions.get(region)!
  return <div className="glass-panel qm-sign side">
    <Handle type="target" position={Position.Right} id="right" />
    <Handle type="source" position={Position.Left} id="left" />
    <button className="nodrag nopan" onClick={() => focus(local[0])}>
      <Icon name="pin" size={21}/><span><b>{regionName(region)}</b>{t('map.side')} · {local.length}</span><Icon name="link" />
    </button>
  </div>
}
function Rail({ sourceX, sourceY, targetX, targetY, markerEnd, style }: EdgeProps) {
  const x = -900
  const y = targetY - 30
  const path = `M${sourceX} ${sourceY} H${x + 8} q-8 0 -8 8 V${y - 8} q0 8 -8 8 H${targetX + 8} q-8 0 -8 8 V${targetY}`
  return <BaseEdge path={path} markerEnd={markerEnd} style={style} />
}
const edgeTypes = { rail: Rail }
const nodeTypes = { quest: QuestNode, sign: SignNode }
const normalize = (s: string) => s.toLowerCase().replaceAll('ё', 'е').replaceAll('проишествие', 'происшествие').replace(/[^а-яa-z0-9]/g, '')
const searchable = (q: Quest) => [
  q.title, q.region, q.giver, ...q.characters, ...q.factions, q.condition, q.description,
].join(' ')
const index = quests.map(q => [q, normalize(searchable(q) + ' ' + searchable(english.get(q.id)!))] as const)
const key = 's2.quest-map.done'
const loadProgress = (): Set<string> => {
  try { return new Set<string>(JSON.parse(localStorage.getItem(key) ?? '[]').filter((id: string) => byId.has(id))) }
  catch { return new Set() }
}
function Tools({ home }: { home: () => void }) {
  const { t } = useTranslation()
  const { zoomIn, zoomOut, fitView, zoomTo } = useReactFlow()
  const { zoom } = useViewport()
  return <div className="qm-tools glass-panel">
    <button title={t('map.zoomIn')} onClick={() => zoomIn({duration: 160})}><Icon name="plus" /></button>
    <button title={t('map.reset')} onClick={() => zoomTo(1, {duration: 200})}>{Math.round(zoom * 100)}%</button>
    <button title={t('map.zoomOut')} onClick={() => zoomOut({duration: 160})}><Icon name="minus" /></button>
    <button title={t('map.fit')} onClick={() => fitView({duration: 350, padding: .08})}><Icon name="fit" /></button>
    <button title={t('map.top')} onClick={home}><Icon name="home" /></button>
    <Help/>
  </div>
}

function Help() {
  const { t } = useTranslation()
  const modal = useRef<HTMLDialogElement>(null)
  return <>
    <button className="qm-help" title={t('map.helpTitle')} onClick={() => modal.current?.showModal()}><Icon name="info" size={20} /></button>
    <dialog ref={modal} className="glass-panel qm-dialog">
      <button onClick={() => modal.current?.close()} aria-label={t('map.close')}><Icon name="close"/></button>
      <h2 className="card-heading">{t('map.help')}</h2>
      <p className="card-description">{t('map.help1')}</p>
      <p className="card-description">{t('map.help2')}</p>
      <p className="card-description">{t('map.help3')}</p>
      <p className="card-description">{t('map.help4')}</p>
      <div className="qm-sources">{Object.entries(references).map(([label,url]) => <Source key={url} url={url} label={label === 'journal' ? t('map.journal') : label}/>)}</div>
    </dialog>
  </>
}

function Board() {
  const { t, local, regionName, en } = useMapText()
  const [current, setCurrent] = useState(quests[0].id)
  const [section, setSection] = useState<Line>('main')
  const [region, setRegion] = useState('')
  const [query, setQuery] = useState('')
  const [done, setDone] = useState(loadProgress)
  const [open, setOpen] = useState(false)
  const { setViewport, getZoom } = useReactFlow<MapNode>()
  const board = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const { nodes, edges } = useMemo(() => graph(region, en), [region, en])
  const term = normalize(query)
  const matches = query.trim() ? index.filter(([, text]) => text.includes(term)).map(([q]) => q) : section === "side" ? sideIndex : sections[section]
  function toggle(id: string) {
    const next = new Set(done)
    if (!next.delete(id)) next.add(id)
    setDone(next)
    try { localStorage.setItem(key, JSON.stringify([...next])) } catch { /* Storage can be disabled. */ }
  }
  const focus = useCallback((q: Quest, duration = 360) => {
    if (!board.current) return
    const { clientWidth: w, clientHeight: h } = board.current
    const { x, y } = positions.get(q.id)!.position
    const zoom = Math.min(1, (w - 30) / WIDTH, Math.max(.58, (h - 94) / 315))
    setViewport({ x: w / 2 - (x + WIDTH / 2) * zoom, y: (q === quests[0] ? 46 : Math.max(50, h * .28 - 55)) - y * zoom, zoom }, { duration })
    setSection(q.line)
    setCurrent(q.id)
    if (q.line === 'side') setRegion(groupOf(q))
    setOpen(false)
  }, [setViewport])
  useEffect(() => {
    const active = list.current?.querySelector('[aria-current=true]')
    active?.scrollIntoView({block: 'nearest'})
  }, [current, section, query])
  useEffect(() => {
    function resize() { focus(byId.get(current)!, 0) }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [current, focus])
  function choose(line: Line) {
    setQuery('')
    focus(sections[line][0])
    if (list.current) list.current.scrollTop = 0
  }
  return <Actions.Provider value={{focus, toggle, done, current}}>
    <main className="qm">
      <div className="qm-body">
        <button className="glass-panel qm-menu" aria-label={t('map.list')} onClick={() => setOpen(true)}><Icon name="menu" size={21}/></button>
        {open && <button className="qm-scrim" aria-label={t('map.closeList')} onClick={() => setOpen(false)}/>}
        <aside className={open ? 'open' : ''}>
          <div className="qm-search"><Icon name="search"/><input value={query} aria-label={t('map.search')} placeholder={t('map.placeholder')}
            onChange={e => setQuery(e.target.value)} onKeyDown={e => {
              if (e.key === 'Enter' && matches.length) focus(matches[0])
              if (e.key === 'Escape') setQuery('')
            }}/>
            {query && <button onClick={() => setQuery('')} aria-label={t('map.clear')}><Icon name="close" size={16}/></button>}
          </div>
          <nav>{(['main', 'dlc', 'side'] as const).map(line =>
            <button key={line} className={line} aria-pressed={section === line && !query.trim()} onClick={() => choose(line)}>
              <Icon name={line} size={19}/>{t(`map.${line}`)}<small>{sections[line].length}</small>
            </button>)}</nav>
          <div className="qm-caption">{query.trim() ? `${t('map.found')} · ${matches.length}` : t(section === 'main' ? 'map.story' : section === 'dlc' ? 'map.dlcTitle' : 'map.locations')}</div>
          <div ref={list} className="qm-list">
            {!matches.length && <p>{t('map.empty')}</p>}
            {matches.map((quest, i) => {
              const q = local(quest)
              return <div key={q.id}>
              {!query && q.line === 'side' && (!i || groupOf(matches[i-1]) !== groupOf(quest)) && <h3>{regionName(groupOf(quest))}</h3>}
              <button className={q.line} aria-current={current === q.id} onClick={() => focus(quest)}>
                <span>{done.has(q.id) ? <Icon name="check"/> : numberOf(quest)}</span>
                <div>{q.title}{(q.condition || query.trim()) && <small>{q.condition ?? q.region ?? t(`map.${q.line}`)}</small>}</div>
              </button></div>
            })}
          </div>
          <div className="qm-summary"><span>{t('map.done')}</span><b>{done.size} / {quests.length}</b><progress value={done.size} max={quests.length}/></div>
        </aside>
        <div className="qm-board zone-terrain" ref={board}>
          <ReactFlow<MapNode> nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} nodesDraggable={false} nodesConnectable={false}
            elementsSelectable={false} deleteKeyCode={null} panOnScroll panOnScrollSpeed={.96} zoomOnScroll={false}
            zoomActivationKeyCode={['Meta', 'Control']} minZoom={.018} maxZoom={1.8}
            onInit={() => focus(quests[0], 0)} onNodeClick={(_, node) => {if (node.type === 'quest') {
              if (getZoom() < .65) focus(node.data.quest)
              else { setCurrent(node.id); setSection(node.data.quest.line) }
            }}}
            attributionPosition="bottom-right">
            <Background gap={24} size={1.15} color="var(--color-zone-line-hi)"/>
          </ReactFlow>
          <Tools home={() => {setQuery(''); focus(quests[0])}}/>
          <div className="qm-hint"><span>{t('map.scroll')}</span> · {t('map.pan')} <span>{t('map.wheel')}</span> · {t('map.zoom')}</div>
        </div>
      </div>
    </main>
  </Actions.Provider>
}
export default function QuestMap() { return <ReactFlowProvider><Board/></ReactFlowProvider> }
