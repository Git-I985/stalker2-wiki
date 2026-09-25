import { useTranslation } from 'react-i18next'
import { LANGUAGES, rememberLanguage } from './i18n'

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()

  return (
    <div role="group" aria-label={t('ui.language')} className="flex items-center gap-1">
      {LANGUAGES.map((language) => {
        const active = i18n.resolvedLanguage === language
        return (
          <button
            key={language}
            type="button"
            lang={language}
            aria-pressed={active}
            onClick={() => {
              rememberLanguage(language)
              void i18n.changeLanguage(language)
            }}
            className={`cursor-pointer rounded-sm border px-1.5 py-0.5 font-mono text-[10px] tracking-widest uppercase transition-colors ${
              active
                ? 'border-zone-acid bg-zone-acid/10 text-zone-acid'
                : 'border-zone-line bg-zone-panel text-zone-dim hover:border-zone-dim hover:text-zone-text'
            }`}
          >
            {language}
          </button>
        )
      })}
    </div>
  )
}
