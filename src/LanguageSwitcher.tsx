import { useTranslation } from 'react-i18next'
import { LANGUAGES, rememberLanguage } from './i18n'

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()

  return (
    <div role="group" aria-label={t('ui.language')} className="language-switcher">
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
          >
            {language}
          </button>
        )
      })}
    </div>
  )
}
