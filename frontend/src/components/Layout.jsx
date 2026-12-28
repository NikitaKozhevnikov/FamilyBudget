import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBudget } from '../context/BudgetContext'
import { useLocale } from '../context/LocaleContext'
import { useTheme } from '../context/ThemeContext'
import { initials } from '../utils/helpers'
import Icon from './Icon'
import catSmall from '../assets/cat-small.png'

export default function Layout() {
  const { session, signOut } = useAuth()
  const { data, toast } = useBudget()
  const { t, locale } = useLocale()
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  if (!data) {
    return <div className="loading">{t('common.loading')}</div>
  }

  const links = [
    { to: '/app', label: t('nav.dashboard'), icon: 'home', end: true },
    { to: '/app/transactions', label: t('nav.transactions'), icon: 'list' },
    { to: '/app/accounts', label: t('nav.accounts'), icon: 'wallet' },
    { to: '/app/goals', label: t('nav.goals'), icon: 'target' },
    { to: '/app/family', label: t('nav.family'), icon: 'users' },
    { to: '/app/analytics', label: t('nav.analytics'), icon: 'chart' },
    { to: '/app/settings', label: t('nav.settings'), icon: 'settings' }
  ]

  function handleLogout() {
    signOut()
    navigate('/')
  }

  const today = new Date().toLocaleDateString(locale === 'en' ? 'en-US' : 'ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  return (
    <div className="app-shell">
      {menuOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label={t('common.close_menu')}
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <Link to="/app" className="brand sidebar-brand">
          <span className="brand-mark">
            <Icon name="paw" size={20} />
          </span>
          FamilyBudget
        </Link>

        <nav className="side-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon name={link.icon} />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="side-tip">
            <img src={catSmall} alt="" />
            <p>{t('layout.tip')}</p>
          </div>
          <div className="side-user">
            <span className="avatar">{initials(session.user.user_name)}</span>
            <div className="side-user-info">
              <strong>{session.user.user_name}</strong>
              <small>{data.group.group_name}</small>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              title={t('layout.logout')}
              aria-label={t('layout.logout')}
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn burger"
              onClick={() => setMenuOpen(true)}
              aria-label={t('common.open_menu')}
            >
              <Icon name="menu" />
            </button>
            <span className="topbar-date">{today}</span>
          </div>
          <div className="topbar-right">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? t('layout.theme_to_light') : t('layout.theme_to_dark')}
              aria-label={theme === 'dark' ? t('layout.theme_to_light') : t('layout.theme_to_dark')}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
            </button>
            <span className="group-pill">
              <Icon name="users" size={15} />
              {data.group.group_name}
            </span>
            <Link to="/app/family" className="topbar-user">
              <span className="avatar">{initials(session.user.user_name)}</span>
              <span className="topbar-name">{session.user.user_name}</span>
            </Link>
          </div>
        </header>

        <main className="page">
          <Outlet />
        </main>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
