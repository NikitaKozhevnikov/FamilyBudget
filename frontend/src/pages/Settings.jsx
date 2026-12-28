import { useLocale } from '../context/LocaleContext'
import { useTheme } from '../context/ThemeContext'
import { useBudget } from '../context/BudgetContext'
import Icon from '../components/Icon'

export default function Settings() {
  const { t, locale, setLocale } = useLocale()
  const { theme, setTheme } = useTheme()
  const { notify } = useBudget()

  function changeTheme(next) {
    if (next === theme) {
      return
    }
    setTheme(next)
    notify(t('set.theme_changed'))
  }

  function changeLocale(next) {
    if (next === locale) {
      return
    }
    setLocale(next)
    notify(t('set.lang_changed'))
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('set.title')}</h1>
          <p>{t('set.subtitle')}</p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="card setting-card">
          <div className="setting-head">
            <span className="setting-icon">
              <Icon name="sun" size={20} />
            </span>
            <div>
              <h2>{t('set.theme')}</h2>
              <p>{t('set.theme_hint')}</p>
            </div>
          </div>
          <div className="seg">
            <button
              type="button"
              className={theme === 'light' ? 'active' : ''}
              onClick={() => changeTheme('light')}
            >
              <Icon name="sun" size={16} />
              {t('set.theme_light')}
            </button>
            <button
              type="button"
              className={theme === 'dark' ? 'active' : ''}
              onClick={() => changeTheme('dark')}
            >
              <Icon name="moon" size={16} />
              {t('set.theme_dark')}
            </button>
          </div>
        </section>

        <section className="card setting-card">
          <div className="setting-head">
            <span className="setting-icon blue">
              <Icon name="globe" size={20} />
            </span>
            <div>
              <h2>{t('set.language')}</h2>
              <p>{t('set.language_hint')}</p>
            </div>
          </div>
          <div className="seg">
            <button
              type="button"
              className={locale === 'ru' ? 'active' : ''}
              onClick={() => changeLocale('ru')}
            >
              RU · {t('set.lang_ru')}
            </button>
            <button
              type="button"
              className={locale === 'en' ? 'active' : ''}
              onClick={() => changeLocale('en')}
            >
              EN · {t('set.lang_en')}
            </button>
          </div>
        </section>

        <section className="card setting-card">
          <div className="setting-head">
            <span className="setting-icon">
              <Icon name="paw" size={20} />
            </span>
            <div>
              <h2>{t('set.about')}</h2>
              <p>FamilyBudget</p>
            </div>
          </div>
          <p className="setting-note">{t('set.about_text')}</p>
        </section>
      </div>
    </>
  )
}
