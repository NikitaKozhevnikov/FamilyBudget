import { Link } from 'react-router-dom'
import Icon from './Icon'
import catHelper from '../assets/cat-helper.png'

export default function AuthLayout({ title, subtitle, children }) {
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
            <h2>Семейный бюджет без таблиц и лишних забот</h2>
            <p>Общие доходы и расходы, цели и простая аналитика в одном месте.</p>
          </div>
          <img src={catHelper} alt="Кот-помощник" />
        </aside>
        <section className="auth-form-side">
          <Link to="/" className="auth-back">
            ← На главную
          </Link>
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
        </section>
      </div>
    </div>
  )
}
