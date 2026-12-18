import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from './LanguageSwitcher'

export function SiteHeader({ onMap }: { onMap: boolean }) {
  const { t } = useTranslation()
  // Pages serves /quests/ while Vite also accepts /quests. Keep any host subpath.
  const base = location.pathname.endsWith('/') || location.pathname.endsWith('/index.html') ? '../' : './'
  return (
    <header className="site-header">
      <div className="site-brand">
        <svg width="31" height="31" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" strokeWidth="1.5"/>
          <circle cx="16" cy="16" r="2.6"/>
          {[0, 120, 240].map(angle => <path key={angle} transform={`rotate(${angle} 16 16)`} d="M4 16a12 12 0 0 1 6-10.4l4 6.93A4 4 0 0 0 12 16Z"/>)}
        </svg>
        <strong>S.T.A.L.K.E.R. 2</strong>
      </div>
      <nav aria-label={t('ui.navigation')}>
        <a className="glass-button" href={base + 'weapons'} aria-current={onMap ? undefined : 'page'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <circle cx="12" cy="12" r="8"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/><circle cx="12" cy="12" r="1" />
          </svg>
          {t('ui.weapons')}
        </a>
        <a className="glass-button" href={base + 'quests'} aria-current={onMap ? 'page' : undefined}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/>
          </svg>
          {t('ui.quest-map')}
        </a>
      </nav>
      <LanguageSwitcher />
    </header>
  )
}
