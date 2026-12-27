import { Link } from 'react-router-dom'
import { useLocale } from '../context/LocaleContext'
import Icon from './Icon'
import catHelper from '../assets/cat-helper.png'

export default function AuthLayout({ title, subtitle, children }) {
  const { t } = useLocale()

  return (
    <div className="auth-page">
      <div className="auth-card">
        <aside className="auth-side">
          <Link to="/" className="brand brand-light">
            <span className="brand-mark">
              <Icon name="paw" size={20} />
            </span>
            FamilyBudget
          </Link>
          <div className="auth-side-text">
            <h2>{t('auth.side_title')}</h2>
            <p>{t('auth.side_text')}</p>
          </div>
          <img src={catHelper} alt={t('auth.cat_alt')} />
        </aside>
        <section className="auth-form-side">
          <Link to="/" className="auth-back">
            {t('auth.back')}
          </Link>
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
        </section>
      </div>
    </div>
  )
}
