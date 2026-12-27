import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import Icon from '../components/Icon'
import catHelper from '../assets/cat-helper.png'

export default function Landing() {
  const { session } = useAuth()
  const { t } = useLocale()
  const [menuOpen, setMenuOpen] = useState(false)

  const features = [
    { icon: 'users', title: t('landing.f1_title'), text: t('landing.f1_text') },
    { icon: 'list', title: t('landing.f2_title'), text: t('landing.f2_text') },
    { icon: 'target', title: t('landing.f3_title'), text: t('landing.f3_text') },
    { icon: 'chart', title: t('landing.f4_title'), text: t('landing.f4_text') }
  ]

  const steps = [
    { title: t('landing.s1_title'), text: t('landing.s1_text') },
    { title: t('landing.s2_title'), text: t('landing.s2_text') },
    { title: t('landing.s3_title'), text: t('landing.s3_text') }
  ]

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="landing" id="top">
      <header className="landing-header">
        <div className="container header-inner">
          <a href="#top" className="brand brand-light" onClick={closeMenu}>
            <span className="brand-mark brand-mark-light">
              <Icon name="paw" size={20} />
            </span>
            FamilyBudget
          </a>

          <nav className={`landing-nav ${menuOpen ? 'open' : ''}`}>
            <a href="#features" onClick={closeMenu}>
              {t('landing.nav_features')}
            </a>
            <a href="#how" onClick={closeMenu}>
              {t('landing.nav_how')}
            </a>
            {session ? (
              <Link to="/app" className="btn btn-light btn-sm" onClick={closeMenu}>
                {t('landing.open_app')}
              </Link>
            ) : (
              <div className="nav-auth">
                <Link to="/login" className="nav-login" onClick={closeMenu}>
                  {t('landing.login')}
                </Link>
                <Link to="/register" className="btn btn-light btn-sm" onClick={closeMenu}>
                  {t('landing.register')}
                </Link>
              </div>
            )}
          </nav>

          <button
            type="button"
            className="header-burger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={t('common.menu')}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <span className="eyebrow">
              <Icon name="paw" size={14} />
              {t('landing.eyebrow')}
            </span>
            <h1>
              {t('landing.title')} <span>{t('landing.title_accent')}</span>
            </h1>
            <p className="hero-lead">{t('landing.lead')}</p>
            <div className="hero-actions">
              <Link to={session ? '/app' : '/register'} className="btn btn-primary btn-lg">
                {session ? t('landing.open_app') : t('landing.cta_start')}
                <Icon name="arrowRight" size={18} />
              </Link>
              {!session && (
                <Link to="/login" className="btn btn-outline btn-lg">
                  {t('landing.login')}
                </Link>
              )}
            </div>
            <ul className="hero-points">
              <li>
                <Icon name="check" size={16} />
                {t('landing.point_free')}
              </li>
              <li>
                <Icon name="check" size={16} />
                {t('landing.point_family')}
              </li>
              <li>
                <Icon name="check" size={16} />
                {t('landing.point_browser')}
              </li>
            </ul>
          </div>

          <div className="hero-visual">
            <div className="hero-blob" />
            <img className="hero-cat" src={catHelper} alt={t('landing.cat_alt')} />
            <div className="float-card float-balance">
              <span>{t('landing.float_free')}</span>
              <strong>106 000 ₽</strong>
              <small>
                <Icon name="arrowUp" size={13} />
                {t('landing.float_free_sub')}
              </small>
            </div>
            <div className="float-card float-goal">
              <div className="float-goal-head">
                <span>{t('landing.float_goal')}</span>
                <b>28%</b>
              </div>
              <div className="mini-progress">
                <i style={{ width: '28%' }} />
              </div>
              <small>
                {t('landing.float_saved', { saved: '34 000', total: '120 000 ₽' })}
              </small>
            </div>
            <div className="float-badge">
              <Icon name="paw" size={16} />
              {t('landing.meow')}
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="section section-soft">
        <div className="container">
          <div className="section-head">
            <span className="section-label">{t('landing.features_label')}</span>
            <h2>{t('landing.features_title')}</h2>
            <p>{t('landing.features_sub')}</p>
          </div>
          <div className="features-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <span className="feature-icon">
                  <Icon name={feature.icon} size={24} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="section">
        <div className="container">
          <div className="section-head">
            <span className="section-label">{t('landing.how_label')}</span>
            <h2>{t('landing.how_title')}</h2>
          </div>
          <div className="steps-grid">
            {steps.map((step, index) => (
              <article className="step-card" key={step.title}>
                <span className="step-number">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-wrap">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>{t('landing.cta_title')}</h2>
              <p>{t('landing.cta_text')}</p>
            </div>
            <Link to={session ? '/app' : '/register'} className="btn btn-light btn-lg">
              {session ? t('landing.cta_go') : t('landing.cta_create')}
              <Icon name="arrowRight" size={18} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="container footer-inner">
          <div className="brand brand-light">
            <span className="brand-mark brand-mark-light">
              <Icon name="paw" size={18} />
            </span>
            FamilyBudget
          </div>
          <span>{t('landing.footer')}</span>
        </div>
      </footer>
    </div>
  )
}
