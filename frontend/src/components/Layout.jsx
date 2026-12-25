import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBudget } from '../context/BudgetContext'
import { initials } from '../utils/helpers'
import Icon from './Icon'
import catSmall from '../assets/cat-small.png'

const links = [
  { to: '/app', label: 'Обзор', icon: 'home', end: true },
  { to: '/app/transactions', label: 'Операции', icon: 'list' },
  { to: '/app/accounts', label: 'Счета', icon: 'wallet' },
  { to: '/app/goals', label: 'Цели', icon: 'target' },
  { to: '/app/family', label: 'Семья', icon: 'users' },
  { to: '/app/analytics', label: 'Аналитика', icon: 'chart' }
]

export default function Layout() {
  const { session, signOut } = useAuth()
  const { data, toast } = useBudget()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  if (!data) {
    return <div className="loading">Загрузка...</div>
  }

  function handleLogout() {
    signOut()
    navigate('/')
  }

  const today = new Date().toLocaleDateString('ru-RU', {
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
          aria-label="Закрыть меню"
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
            <p>Мяу! Данные семьи пока хранятся в этом браузере.</p>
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
              title="Выйти"
              aria-label="Выйти"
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
              aria-label="Открыть меню"
            >
              <Icon name="menu" />
            </button>
            <span className="topbar-date">{today}</span>
          </div>
          <div className="topbar-right">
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
